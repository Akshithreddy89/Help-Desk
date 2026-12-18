const express = require("express");

const router = express.Router();

const agentController = require("./agent.controller");

const authMiddleware = require("../../middleware/authmiddleware");
const authorizeRoles = require("../../middleware/authorizeRoles");

// Enforce authentication and AGENT role across all agent endpoints
router.use(authMiddleware, authorizeRoles("AGENT"));

// Agent Dashboard Analytics
router.get("/dashboard", agentController.getDashboardData);

// Get tickets assigned to the authenticated agent
router.get("/tickets", agentController.getAgentTickets);

// Get a single ticket by id
router.get("/tickets/:id", agentController.getAgentTicketById);

// Update status of an assigned ticket
router.patch("/tickets/:id/status", agentController.updateTicketStatus);

module.exports = router;
