const prisma = require("../db");
const { createError } = require("../middleware/validate");

async function getAllTickets(req, res, next) {
  try {
    const { eventId, attendeeName, minRating, page = "1", limit = "10" } = req.query;
    const where = {};

    if (eventId !== undefined && eventId !== "") {
      const eId = Number(eventId);
      if (!Number.isInteger(eId) || eId <= 0) {
        throw createError(400, "eventId query parameter must be a positive integer", "eventId");
      }
      where.eventId = eId;
    }

    if (attendeeName && String(attendeeName).trim()) {
      where.attendeeName = { contains: String(attendeeName).trim(), mode: "insensitive" };
    }

    if (minRating !== undefined && minRating !== "") {
      const rNum = Number(minRating);
      if (!Number.isInteger(rNum) || rNum < 1 || rNum > 5) {
        throw createError(400, "minRating query parameter must be an integer between 1 and 5", "minRating");
      }
      where.rating = { gte: rNum };
    }

    const pageNum = Math.max(1, Number.parseInt(String(page), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, Number.parseInt(String(limit), 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [total, items] = await Promise.all([
      prisma.ticket.count({ where }),
      prisma.ticket.findMany({
        where,
        orderBy: { id: "asc" },
        skip,
        take: limitNum,
        include: {
          event: { select: { id: true, title: true, year: true } }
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

async function createTicket(req, res, next) {
  try {
    const { rating, comment, attendeeName, eventId } = req.body;

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw createError(404, `Event ${eventId} not found`, "eventId");
    }

    const ticket = await prisma.ticket.create({
      data: {
        rating,
        comment: comment ?? null,
        attendeeName,
        eventId
      }
    });

    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
}

async function getTicketById(req, res, next) {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: req.params.id },
      include: { event: true }
    });

    if (!ticket) {
      throw createError(404, `Ticket ${req.params.id} not found`);
    }

    res.status(200).json(ticket);
  } catch (err) {
    next(err);
  }
}

async function updateTicket(req, res, next) {
  try {
    const existing = await prisma.ticket.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Ticket ${req.params.id} not found`);
    }

    const nextEventId = req.body.eventId !== undefined ? req.body.eventId : existing.eventId;
    if (req.body.eventId !== undefined) {
      const event = await prisma.event.findUnique({ where: { id: req.body.eventId } });
      if (!event) {
        throw createError(404, `Event ${req.body.eventId} not found`, "eventId");
      }
    }

    const data = {};
    if (req.body.rating !== undefined) data.rating = req.body.rating;
    if (req.body.comment !== undefined) data.comment = req.body.comment;
    if (req.body.attendeeName !== undefined) data.attendeeName = req.body.attendeeName;
    if (req.body.eventId !== undefined) data.eventId = nextEventId;

    const updated = await prisma.ticket.update({
      where: { id: req.params.id },
      data
    });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function deleteTicket(req, res, next) {
  try {
    const existing = await prisma.ticket.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Ticket ${req.params.id} not found`);
    }

    await prisma.ticket.delete({ where: { id: req.params.id } });
    res.status(200).json({ message: "Ticket deleted", id: req.params.id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllTickets,
  createTicket,
  getTicketById,
  updateTicket,
  deleteTicket
};