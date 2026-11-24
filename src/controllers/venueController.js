const prisma = require("../db");
const { createError } = require("../middleware/validate");

async function getAllVenues(req, res, next) {
  try {
    const { search, hasEvents } = req.query;
    const where = {};

    if (search && String(search).trim()) {
      where.name = { contains: String(search).trim(), mode: "insensitive" };
    }

    if (hasEvents === "true") {
      where.events = { some: {} };
    } else if (hasEvents === "false") {
      where.events = { none: {} };
    }

    const venues = await prisma.venue.findMany({
      where,
      orderBy: { id: "asc" },
      include: { _count: { select: { events: true } } }
    });

    res.status(200).json(venues);
  } catch (err) {
    next(err);
  }
}

async function createVenue(req, res, next) {
  try {
    const venue = await prisma.venue.create({
      data: { name: req.body.name }
    });
    res.status(201).json(venue);
  } catch (err) {
    next(err);
  }
}

async function getVenueById(req, res, next) {
  try {
    const venue = await prisma.venue.findUnique({
      where: { id: req.params.id },
      include: { events: { orderBy: { id: "asc" } } }
    });

    if (!venue) {
      throw createError(404, `Venue ${req.params.id} not found`);
    }

    res.status(200).json(venue);
  } catch (err) {
    next(err);
  }
}

async function updateVenue(req, res, next) {
  try {
    const existing = await prisma.venue.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Venue ${req.params.id} not found`);
    }

    const updated = await prisma.venue.update({
      where: { id: req.params.id },
      data: { name: req.body.name }
    });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function deleteVenue(req, res, next) {
  try {
    const existing = await prisma.venue.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Venue ${req.params.id} not found`);
    }

    const linkedEventsCount = await prisma.event.count({
      where: { venueId: req.params.id }
    });

    if (linkedEventsCount > 0) {
      throw createError(409, "Cannot delete venue while events reference it (Restrict rule)");
    }

    await prisma.venue.delete({ where: { id: req.params.id } });
    res.status(200).json({ message: "Venue deleted", id: req.params.id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllVenues,
  createVenue,
  getVenueById,
  updateVenue,
  deleteVenue
};