const User = require("../models/User");

// Get User Profile
const getUserProfile = async (req, res) => {
  try {
    const userId = req.user?._id || req.params.id;

    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        lastPeriodDate: user.lastPeriodDate,
        cycleLength: user.cycleLength,
        periodLength: user.periodLength,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update User Cycle Data (e.g. after logging period or updating settings)
const updateUserCycle = async (req, res) => {
  try {
    const userId = req.user?._id || req.params.id || req.body.userId;

    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }

    const { lastPeriodDate, cycleLength, periodLength } = req.body;

    const updateFields = {};
    if (lastPeriodDate !== undefined) updateFields.lastPeriodDate = lastPeriodDate;
    if (cycleLength !== undefined) updateFields.cycleLength = Number(cycleLength);
    if (periodLength !== undefined) updateFields.periodLength = Number(periodLength);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Cycle data updated successfully",
      user: {
        id: updatedUser._id,
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        age: updatedUser.age,
        lastPeriodDate: updatedUser.lastPeriodDate,
        cycleLength: updatedUser.cycleLength,
        periodLength: updatedUser.periodLength,
        profileImage: updatedUser.profileImage,
      },
    });
  } catch (error) {
    console.error("Update user cycle error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update General Profile
const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user?._id || req.params.id;

    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }

    const { name, age, profileImage } = req.body;
    const updateFields = {};
    if (name) updateFields.name = name;
    if (age !== undefined) updateFields.age = Number(age);
    if (profileImage !== undefined) updateFields.profileImage = profileImage;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id,
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        age: updatedUser.age,
        lastPeriodDate: updatedUser.lastPeriodDate,
        cycleLength: updatedUser.cycleLength,
        periodLength: updatedUser.periodLength,
        profileImage: updatedUser.profileImage,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = {
  getUserProfile,
  updateUserCycle,
  updateUserProfile,
};
