const express = require("express");
const router = express.Router();

const authMiddleware = require("../../../middleware/authmiddleware");
const authorizeRoles = require("../../../middleware/authorizeRoles");
const userController = require("./usercontroller");

// Protect all user routes
router.use(authMiddleware);

// Customer dashboard summary (KPIs + upcoming scheduled calls)
router.get("/dashboard-summary", authorizeRoles("CUSTOMER"), userController.getDashboardSummary);

// Profile routes
router.get("/profile", userController.getProfile);
router.put("/profile", userController.updateProfile);
router.post("/change-password", userController.changePassword);

module.exports = router;
