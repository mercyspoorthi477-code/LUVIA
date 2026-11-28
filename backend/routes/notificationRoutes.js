const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  addNotification,
  getUserNotifications,
  getCaregiverNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

// Create notification
router.post("/add", protect, addNotification);

// User notifications
router.get("/user/:userId", protect, getUserNotifications);
router.get("/user", protect, getUserNotifications);

// Caregiver notifications
router.get("/caregiver/:caregiverId", protect, getCaregiverNotifications);

// Mark read
router.put("/read-all", protect, markAllAsRead);
router.put("/read-all/:userId", protect, markAllAsRead);
router.put("/read/:id", protect, markAsRead);

// Delete
router.delete("/delete/:id", protect, deleteNotification);

module.exports = router;
