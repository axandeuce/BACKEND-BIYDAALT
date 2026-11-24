const express = require("express");
const router = express.Router();
const controller = require("../controllers/venueController");
const { validateIdParam, validateVenueBody } = require("../middleware/validate");

router.get("/", controller.getAllVenues);
router.post("/", validateVenueBody("create"), controller.createVenue);
router.get("/:id", validateIdParam("id"), controller.getVenueById);
router.patch("/:id", validateIdParam("id"), validateVenueBody("update"), controller.updateVenue);
router.delete("/:id", validateIdParam("id"), controller.deleteVenue);

module.exports = router;
