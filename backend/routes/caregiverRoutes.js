const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  addCaregiver,
  getCaregivers,
  updateCaregiver,
  deleteCaregiver,
} = require("../controllers/caregiverController");

// Add Caregiver (protected)
router.post("/add", protect, addCaregiver);

// Get All Caregivers for logged-in user (protected)
router.get("/", protect, getCaregivers);

// Update Caregiver (protected)
router.put("/update/:id", protect, updateCaregiver);

// Delete Caregiver (protected)
router.delete("/delete/:id", protect, deleteCaregiver);

module.exports = router;
