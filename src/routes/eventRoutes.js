const express = require("express");
const router = express.Router();
const controller = require("../controllers/eventController");
const { validateIdParam, validateEventBody } = require("../middleware/validate");

router.get("/", controller.getAllEvents);
router.post("/", validateEventBody("create"), controller.createEvent);
router.get("/:id/stats", validateIdParam("id"), controller.getEventStats);
router.get("/:id", validateIdParam("id"), controller.getEventById);
router.patch("/:id", validateIdParam("id"), validateEventBody("update"), controller.updateEvent);
router.delete("/:id", validateIdParam("id"), controller.deleteEvent);

module.exports = router;
