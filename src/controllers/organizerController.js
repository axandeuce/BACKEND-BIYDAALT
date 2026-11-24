const prisma = require("../db");
const { createError } = require("../middleware/validate");

async function getAllOrganizers(req, res, next) {
  try {
    const { search, birthYear } = req.query;
    const where = {};

    if (search && String(search).trim()) {
      where.name = { contains: String(search).trim(), mode: "insensitive" };
    }

    if (birthYear !== undefined && birthYear !== "") {
      const yearNum = Number(birthYear);
      if (!Number.isInteger(yearNum)) {
        throw createError(400, "birthYear query parameter must be an integer", "birthYear");
      }
      where.birthYear = yearNum;
    }

    const organizers = await prisma.organizer.findMany({
      where,
      orderBy: { id: "asc" },
      include: { _count: { select: { events: true } } }
    });

    res.status(200).json(organizers);
  } catch (err) {
    next(err);
  }
}

async function createOrganizer(req, res, next) {
  try {
    const data = { name: req.body.name };
    if (req.body.birthYear !== undefined) {
      data.birthYear = req.body.birthYear;
    }

    const organizer = await prisma.organizer.create({ data });
    res.status(201).json(organizer);
  } catch (err) {
    next(err);
  }
}

async function getOrganizerById(req, res, next) {
  try {
    const organizer = await prisma.organizer.findUnique({
      where: { id: req.params.id },
      include: { events: { orderBy: { id: "asc" } } }
    });

    if (!organizer) {
      throw createError(404, `Organizer ${req.params.id} not found`);
    }

    res.status(200).json(organizer);
  } catch (err) {
    next(err);
  }
}

async function updateOrganizer(req, res, next) {
  try {
    const existing = await prisma.organizer.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Organizer ${req.params.id} not found`);
    }

    const data = {};
    if (req.body.name !== undefined) data.name = req.body.name;
    if (req.body.birthYear !== undefined) data.birthYear = req.body.birthYear;

    const updated = await prisma.organizer.update({
      where: { id: req.params.id },
      data
    });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function deleteOrganizer(req, res, next) {
  try {
    const existing = await prisma.organizer.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw createError(404, `Organizer ${req.params.id} not found`);
    }

    await prisma.organizer.delete({ where: { id: req.params.id } });
    res.status(200).json({ message: "Organizer deleted (events set to null)", id: req.params.id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllOrganizers,
  createOrganizer,
  getOrganizerById,
  updateOrganizer,
  deleteOrganizer
};