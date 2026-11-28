const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getDashboard } = require("../controllers/dashboardController");

// Dashboard is protected — userId derived from JWT, not URL param
router.get("/", protect, getDashboard);

// Keep legacy /:userId route protected and ownership-enforced
router.get("/:userId", protect, getDashboard);

module.exports = router;
