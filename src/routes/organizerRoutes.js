const express = require("express");
const router = express.Router();
const controller = require("../controllers/organizerController");
const { validateIdParam, validateOrganizerBody } = require("../middleware/validate");

router.get("/", controller.getAllOrganizers);
router.post("/", validateOrganizerBody("create"), controller.createOrganizer);
router.get("/:id", validateIdParam("id"), controller.getOrganizerById);
router.patch("/:id", validateIdParam("id"), validateOrganizerBody("update"), controller.updateOrganizer);
router.delete("/:id", validateIdParam("id"), controller.deleteOrganizer);

module.exports = router;
