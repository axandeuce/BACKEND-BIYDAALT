const prisma = require("../db");
const { createError } = require("../middleware/validate");

const ALLOWED_SORT_FIELDS = new Set(["id", "title", "year", "durationMin", "createdAt"]);

async function ensureVenueAndOrganizerExist(venueId, organizerId) {
  if (venueId !== undefined) {
    const venue = await prisma.venue.findUnique({ where: { id: venueId } });
    if (!venue) {
      throw createError(404, `Venue ${venueId} not found`, "venueId");
    }
  }

  if (organizerId !== undefined && organizerId !== null) {
    const organizer = await prisma.organizer.findUnique({ where: { id: organizerId } });
    if (!organizer) {
      throw createError(404, `Organizer ${organizerId} not found`, "organizerId");
    }
  }
}

async function getAllEvents(req, res, next) {
  try {
    const {
      year,
      isShowing,
      venueId,
      organizerId,
      search,
      sortBy = "id",
      order = "asc",
      page = "1",
      limit = "10"
    } = req.query;

    const where = {};

    if (year !== undefined && year !== "") {
      const yearNum = Number(year);
      if (!Number.isInteger(yearNum)) {
        throw createError(400, "year query parameter must be an integer", "year");
      }
      where.year = yearNum;
    }

    if (isShowing !== undefined && isShowing !== "") {
      if (isShowing !== "true" && isShowing !== "false") {
        throw createError(400, "isShowing query parameter must be true or false", "isShowing");
      }
      where.isShowing = isShowing === "true";
    }

    if (venueId !== undefined && venueId !== "") {
      const vId = Number(venueId);
      if (!Number.isInteger(vId) || vId <= 0) {
        throw createError(400, "venueId query parameter must be a positive integer", "venueId");
      }
      where.venueId = vId;
    }

    if (organizerId !== undefined && organizerId !== "") {
      if (organizerId === "null") {
        where.organizerId = null;
      } else {
        const oId = Number(organizerId);
        if (!Number.isInteger(oId) || oId <= 0) {
          throw createError(400, "organizerId query parameter must be a positive integer or null", "organizerId");
        }
        where.organizerId = oId;
      }
    }

    if (search && String(search).trim()) {
      where.title = { contains: String(search).trim(), mode: "insensitive" };
    }

    const sortField = ALLOWED_SORT_FIELDS.has(String(sortBy)) ? String(sortBy) : "id";
    const sortOrder = String(order).toLowerCase() === "desc" ? "desc" : "asc";

    const pageNum = Math.max(1, Number.parseInt(String(page), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, Number.parseInt(String(limit), 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [total, items] = await Promise.all([
      prisma.event.count({ where }),
      prisma.event.findMany({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: limitNum,
        include: {
          venue: true,
          organizer: true,
          _count: { select: { tickets: true } }
        }
      })
    ]);

    res.status(200).json({
      items,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (err) {
    next(err);
  }
}

async function createEvent(req, res, next) {
  try {
    const { title, year, durationMin, description, isShowing, venueId, organizerId = null } = req.body;
    await ensureVenueAndOrganizerExist(venueId, organizerId);

    const created = await prisma.event.create({
      data: {
        title,
        year,
        durationMin,
        description: description ?? null,
        isShowing,
        venueId,
        organizerId
      },
      include: { venue: true, organizer: true }
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function getEventById(req, res, next) {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      include: {
        venue: true,
        organizer: true,
        tickets: { orderBy: { id: "asc" } }
      }
    });

    if (!event) {
      throw createError(404, `Event ${req.params.id} not found`);
    }

    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

async function updateEvent(req, res, next) {
  try {
    const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Event ${req.params.id} not found`);
    }

    await ensureVenueAndOrganizerExist(req.body.venueId, req.body.organizerId);

    const data = {};
    if (req.body.title !== undefined) data.title = req.body.title;
    if (req.body.year !== undefined) data.year = req.body.year;
    if (req.body.durationMin !== undefined) data.durationMin = req.body.durationMin;
    if (req.body.description !== undefined) data.description = req.body.description;
    if (req.body.isShowing !== undefined) data.isShowing = req.body.isShowing;
    if (req.body.venueId !== undefined) data.venueId = req.body.venueId;
    if (req.body.organizerId !== undefined) data.organizerId = req.body.organizerId;

    const updated = await prisma.event.update({
      where: { id: req.params.id },
      data,
      include: { venue: true, organizer: true }
    });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function deleteEvent(req, res, next) {
  try {
    const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Event ${req.params.id} not found`);
    }

    await prisma.event.delete({ where: { id: req.params.id } });
    res.status(200).json({ message: "Event deleted (cascaded tickets)", id: req.params.id });
  } catch (err) {
    next(err);
  }
}

async function getEventStats(req, res, next) {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!event) {
      throw createError(404, `Event ${req.params.id} not found`);
    }

    const tickets = await prisma.ticket.findMany({
      where: { eventId: req.params.id },
      select: { rating: true }
    });

    const totalTickets = tickets.length;
    const sumRating = tickets.reduce((acc, t) => acc + t.rating, 0);
    const averageRating = totalTickets > 0 ? Number((sumRating / totalTickets).toFixed(2)) : null;

    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const t of tickets) {
      breakdown[t.rating] = (breakdown[t.rating] || 0) + 1;
    }

    res.status(200).json({
      eventId: event.id,
      title: event.title,
      totalTickets,
      averageRating,
      ratingBreakdown: breakdown
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllEvents,
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventStats
};