
const User = require("../models/User");
const Period = require("../models/Period");
const Notification = require("../models/Notification");
const Mood = require("../models/Mood");

const getDashboard = async (req, res) => {
  try {
    // Always use the authenticated user's identity from JWT
    const authUserId = req.user._id;

    // Check whether the requested userId belongs to the logged-in user
    if (
      req.params.userId &&
      req.params.userId.toString() !== authUserId.toString()
    ) {
      return res.status(403).json({
        message: "Forbidden: Cannot access another user's dashboard",
      });
    }

    const userId = authUserId;

    // Get user details
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Get latest period
    const latestPeriod = await Period.findOne({
      user: userId,
    }).sort({
      startDate: -1,
    });

    // Get latest mood
    const latestMood = await Mood.findOne({
      user: userId,
    }).sort({
      date: -1,
    });

    // Get latest period entry containing symptoms
    const latestSymptoms = await Period.findOne({
      user: userId,
      symptoms: { $exists: true, $ne: [] },
    }).sort({
      startDate: -1,
    });

    // Calculate period predictions
    let prediction = null;

    const effectiveLastPeriod =
      latestPeriod?.startDate || user.lastPeriodDate;

    if (effectiveLastPeriod) {
      const cycle = user.cycleLength || 28;

      const nextPeriod = new Date(effectiveLastPeriod);
      nextPeriod.setDate(nextPeriod.getDate() + cycle);

      const ovulation = new Date(nextPeriod);
      ovulation.setDate(ovulation.getDate() - 14);

      const fertileStart = new Date(ovulation);
      fertileStart.setDate(fertileStart.getDate() - 5);

      const fertileEnd = new Date(ovulation);
      fertileEnd.setDate(fertileEnd.getDate() + 1);

      prediction = {
        nextPeriod,
        ovulation,
        fertileWindow: {
          start: fertileStart,
          end: fertileEnd,
        },
      };
    }

    // Dashboard notifications
    const notifications = [
      "🌙 Track your health daily.",
      "💧 Drink enough water.",
      "🍎 Eat iron-rich foods.",
      "😴 Get enough sleep.",
    ];

    // Hospitals
    const hospitals = [
      {
        name: "Apollo Hospital",
        consultationFee: "₹600",
      },
      {
        name: "Aster Hospital",
        consultationFee: "₹500",
      },
      {
        name: "Rainbow Hospital",
        consultationFee: "₹700",
      },
    ];

    // Product reviews
    const padReviews = [
      {
        name: "Whisper Ultra",
        rating: 4.8,
        price: "₹399",
        link: "https://www.amazon.in",
      },
      {
        name: "Stayfree XL",
        rating: 4.6,
        price: "₹299",
        link: "https://www.flipkart.com",
      },
      {
        name: "Sofy AntiBacteria",
        rating: 4.7,
        price: "₹350",
        link: "https://www.amazon.in",
      },
    ];

    // Diet suggestions
    const diet = [
      "Spinach",
      "Banana",
      "Dark Chocolate",
      "Eggs",
      "Nuts",
      "Dates",
      "Orange Juice",
    ];

    // Health facts
    const facts = [
      "The average menstrual cycle is 28 days.",
      "Hydration helps reduce cramps.",
      "Iron-rich foods help recover blood loss.",
      "Exercise can reduce period pain.",
    ];

    // Update user object with latest period date
    const userObj = user.toObject
      ? user.toObject()
      : { ...user };

    if (!userObj.lastPeriodDate && latestPeriod) {
      userObj.lastPeriodDate = latestPeriod.startDate;
    }

    // Count unread notifications
    const unreadNotificationsCount =
      await Notification.countDocuments({
        userId,
        receiverType: "user",
        isRead: false,
      });

    // Send dashboard response
    res.json({
      user: userObj,
      latestPeriod,
      prediction,
      notifications,
      unreadNotificationsCount,
      hospitals,
      padReviews,
      diet,
      facts,
      latestMood,
      latestSymptoms,
    });
  } catch (error) {
    console.log("Dashboard Error:", error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getDashboard,
};
