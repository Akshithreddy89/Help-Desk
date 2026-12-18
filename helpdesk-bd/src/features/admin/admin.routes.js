const express = require("express");

const router = express.Router();

const adminController = require("./admin.controller");

const authMiddleware = require("../../middleware/authmiddleware");
const authorizeRoles = require("../../middleware/authorizeRoles");

// Enforce authentication and ADMIN role across all admin endpoints
router.use(authMiddleware, authorizeRoles("ADMIN"));

// Admin Dashboard Analytics
router.get("/dashboard", adminController.getDashboardData);

// Create Agent
router.post("/agents", adminController.createAgent);

// Lightweight Agent Options (for dropdowns & ticket assignment)
router.get("/agents/options", adminController.getAgentOptions);

// Get All Agents (with workload stats & pagination)
router.get("/agents", adminController.getAllAgents);

// Get All Tickets (Admin only)
router.get("/tickets", adminController.getAllTickets);

// Assign a Ticket to an Agent (Admin only)
router.patch("/tickets/:id/assign", adminController.assignTicket);

// Get Ticket by ID (Admin only)
router.get("/tickets/:id", adminController.getTicketById);

module.exports = router;
