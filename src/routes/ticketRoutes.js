const express = require("express");
const router = express.Router();
const controller = require("../controllers/ticketController");
const { validateIdParam, validateTicketBody } = require("../middleware/validate");

router.get("/", controller.getAllTickets);
router.post("/", validateTicketBody("create"), controller.createTicket);
router.get("/:id", validateIdParam("id"), controller.getTicketById);
router.patch("/:id", validateIdParam("id"), validateTicketBody("update"), controller.updateTicket);
router.delete("/:id", validateIdParam("id"), controller.deleteTicket);

module.exports = router;
