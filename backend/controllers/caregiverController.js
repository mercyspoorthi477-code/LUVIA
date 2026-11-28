const Caregiver = require("../models/Caregiver");

// Add Caregiver
const addCaregiver = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.body.userId;
    const {
      caregiverName,
      relationship,
      email,
      phone,
      shareCycle,
      shareEmergency,
      shareMood,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated.",
      });
    }

    // Validate required fields
    if (
      !caregiverName ||
      !relationship ||
      !email ||
      !phone
    ) {
      return res.status(400).json({
        message: "All required fields (caregiverName, relationship, email, phone) must be provided.",
      });
    }

    const caregiver = await Caregiver.create({
      userId,
      caregiverName: caregiverName.trim(),
      relationship: relationship.trim(),
      email: email.trim(),
      phone: phone.trim(),
      shareCycle: Boolean(shareCycle),
      shareEmergency: Boolean(shareEmergency),
      shareMood: Boolean(shareMood),
    });

    res.status(201).json({
      message: "Caregiver added successfully.",
      caregiver,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Caregivers for the logged-in user
const getCaregivers = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.query.userId;
    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated.",
      });
    }

    const caregivers = await Caregiver.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json(caregivers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Caregiver
const updateCaregiver = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.body.userId;
    const caregiver = await Caregiver.findById(req.params.id);

    if (!caregiver) {
      return res.status(404).json({
        message: "Caregiver not found.",
      });
    }

    if (userId && caregiver.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Unauthorized: You can only update your own caregivers.",
      });
    }

    const updated = await Caregiver.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      message: "Caregiver updated successfully.",
      caregiver: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Caregiver
const deleteCaregiver = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.query.userId;
    const caregiver = await Caregiver.findById(req.params.id);

    if (!caregiver) {
      return res.status(404).json({
        message: "Caregiver not found.",
      });
    }

    if (userId && caregiver.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Unauthorized: You can only delete your own caregivers.",
      });
    }

    await Caregiver.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Caregiver deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addCaregiver,
  getCaregivers,
  updateCaregiver,
  deleteCaregiver,
};
