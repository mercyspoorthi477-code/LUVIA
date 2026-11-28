const Mood = require("../models/Mood");

// Add Mood Entry
const addMood = async (req, res) => {
  try {
    const userId = req.user?._id || req.body.userId;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required to log mood" });
    }

    const { mood, intensity, note, triggers, date } = req.body;

    if (!mood) {
      return res.status(400).json({ message: "Mood selection is required" });
    }

    const validMoods = ["Happy", "Calm", "Sad", "Tired", "Angry", "Energetic"];
    if (!validMoods.includes(mood)) {
      return res.status(400).json({ message: `Invalid mood. Must be one of: ${validMoods.join(", ")}` });
    }

    const intensityNum = Number(intensity) || 7;
    if (intensityNum < 1 || intensityNum > 10) {
      return res.status(400).json({ message: "Intensity must be between 1 and 10" });
    }

    const newMood = await Mood.create({
      user: userId,
      mood,
      intensity: intensityNum,
      note: note ? note.trim() : "",
      triggers: Array.isArray(triggers) ? triggers : [],
      date: date ? new Date(date) : new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Mood entry recorded successfully",
      mood: newMood,
    });
  } catch (error) {
    console.error("Add Mood Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get Mood Entries for Authenticated User (Strict User Isolation)
const getUserMoods = async (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const moods = await Mood.find({ user: userId }).sort({ date: -1, createdAt: -1 });

    res.status(200).json(moods);
  } catch (error) {
    console.error("Get Moods Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Delete a Mood Entry (User can only delete their own)
const deleteMood = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const deleted = await Mood.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Mood entry not found or unauthorized" });
    }

    res.status(200).json({ success: true, message: "Mood entry deleted successfully" });
  } catch (error) {
    console.error("Delete Mood Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

module.exports = {
  addMood,
  getUserMoods,
  deleteMood,
};
