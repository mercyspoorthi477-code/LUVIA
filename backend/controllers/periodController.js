const Period = require("../models/Period");
const User = require("../models/User");

// Add Period Record
// User identity comes exclusively from req.user._id (set by JWT protect middleware)
const addPeriod = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      startDate,
      endDate,
      mood,
      symptoms,
      flow,
      notes,
    } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "Start date and end date are required",
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date",
      });
    }

    const newPeriod = await Period.create({
      user: userId,
      startDate,
      endDate,
      mood: mood || "Happy",
      symptoms: symptoms || [],
      flow: flow || "Medium",
      notes: notes || "",
    });

    // Sync User.lastPeriodDate in the User collection
    await User.findByIdAndUpdate(userId, {
      $set: { lastPeriodDate: startDate },
    });

    res.status(201).json({
      message: "Period record added successfully",
      period: newPeriod,
    });
  } catch (error) {
    console.error("Add Period Error:", error.name);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Period Records of the authenticated user
// Ownership enforced: only req.user._id records are returned
const getPeriods = async (req, res) => {
  try {
    const userId = req.user._id;

    const periods = await Period.find({
      user: userId,
    }).sort({ startDate: -1 });

    res.status(200).json(periods);
  } catch (error) {
    console.error("Get Periods Error:", error.name);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Delete a Period Record (owner only)
const deletePeriod = async (req, res) => {
  try {
    const userId = req.user._id;
    const period = await Period.findById(req.params.id);

    if (!period) {
      return res.status(404).json({ message: "Period record not found" });
    }

    // Ownership check — reject if the record belongs to another user
    if (period.user.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Forbidden: You can only delete your own period records",
      });
    }

    await Period.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Period record deleted successfully" });
  } catch (error) {
    console.error("Delete Period Error:", error.name);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update a Period Record (owner only)
const updatePeriod = async (req, res) => {
  try {
    const userId = req.user._id;
    const period = await Period.findById(req.params.id);

    if (!period) {
      return res.status(404).json({ message: "Period record not found" });
    }

    // Ownership check
    if (period.user.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Forbidden: You can only update your own period records",
      });
    }

    const { startDate, endDate, mood, symptoms, flow, notes } = req.body;

    if (endDate && startDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date",
      });
    }

    const updated = await Period.findByIdAndUpdate(
      req.params.id,
      {
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
        ...(mood && { mood }),
        ...(symptoms && { symptoms }),
        ...(flow && { flow }),
        ...(notes !== undefined && { notes }),
      },
      { new: true, runValidators: true }
    );

    // If startDate was updated, sync User.lastPeriodDate
    if (startDate) {
      // Only update lastPeriodDate if this is still the most recent period
      const latestPeriod = await Period.findOne({ user: userId }).sort({ startDate: -1 });
      if (latestPeriod && latestPeriod._id.toString() === req.params.id) {
        await User.findByIdAndUpdate(userId, {
          $set: { lastPeriodDate: startDate },
        });
      }
    }

    res.status(200).json({
      message: "Period record updated successfully",
      period: updated,
    });
  } catch (error) {
    console.error("Update Period Error:", error.name);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = {
  addPeriod,
  getPeriods,
  deletePeriod,
  updatePeriod,
};
