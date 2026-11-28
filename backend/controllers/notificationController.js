const Notification = require("../models/Notification");

// CREATE NOTIFICATION
exports.addNotification = async (req, res) => {
  try {
    const userId = req.user?._id || req.body.userId;
    const { title, message, type, receiverType, caregiverId } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: "Title and message are required" });
    }

    const notification = await Notification.create({
      userId: receiverType === "caregiver" ? (userId || null) : (userId || req.body.userId),
      caregiverId: caregiverId || null,
      receiverType: receiverType || "user",
      title,
      message,
      type: type || "general",
      isRead: false,
    });

    res.status(201).json({
      message: "Notification created successfully",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};

// GET USER NOTIFICATIONS (User can only fetch their own)
exports.getUserNotifications = async (req, res) => {
  try {
    const authUserId = req.user?._id;
    const paramUserId = req.params.userId;

    // Verify ownership: if user is authenticated and param differs, reject
    if (authUserId && paramUserId && authUserId.toString() !== paramUserId.toString()) {
      return res.status(403).json({
        message: "Forbidden: Cannot access another user's notifications",
      });
    }

    const targetUserId = authUserId || paramUserId;
    if (!targetUserId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const notifications = await Notification.find({
      userId: targetUserId,
      receiverType: "user",
    }).sort({
      createdAt: -1,
    });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};

// GET CAREGIVER NOTIFICATIONS
exports.getCaregiverNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      caregiverId: req.params.caregiverId,
      receiverType: "caregiver",
    }).sort({
      createdAt: -1,
    });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};

// MARK AS READ (User can only mark their own notifications)
exports.markAsRead = async (req, res) => {
  try {
    const authUserId = req.user?._id;
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // Check ownership if authenticated
    if (
      authUserId &&
      notification.userId &&
      notification.userId.toString() !== authUserId.toString()
    ) {
      return res.status(403).json({
        message: "Forbidden: Cannot modify another user's notification",
      });
    }

    notification.isRead = true;
    await notification.save();

    res.json({
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};

// MARK ALL AS READ (User can only mark their own)
exports.markAllAsRead = async (req, res) => {
  try {
    const authUserId = req.user?._id;
    const paramUserId = req.params.userId;

    if (authUserId && paramUserId && authUserId.toString() !== paramUserId.toString()) {
      return res.status(403).json({
        message: "Forbidden: Cannot modify another user's notifications",
      });
    }

    const targetUserId = authUserId || paramUserId;
    if (!targetUserId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    await Notification.updateMany(
      { userId: targetUserId, receiverType: "user", isRead: false },
      { $set: { isRead: true } }
    );

    res.json({
      message: "All notifications marked as read",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};

// DELETE NOTIFICATION (User can only delete their own)
exports.deleteNotification = async (req, res) => {
  try {
    const authUserId = req.user?._id;
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // Check ownership if authenticated
    if (
      authUserId &&
      notification.userId &&
      notification.userId.toString() !== authUserId.toString()
    ) {
      return res.status(403).json({
        message: "Forbidden: Cannot delete another user's notification",
      });
    }

    await Notification.findByIdAndDelete(req.params.id);

    res.json({
      message: "Notification deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};
