const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getUserProfile,
  updateUserCycle,
  updateUserProfile,
} = require("../controllers/userController");

router.get("/profile", protect, getUserProfile);
router.get("/:id", getUserProfile);
router.put("/cycle", protect, updateUserCycle);
router.put("/cycle/:id", updateUserCycle);
router.put("/profile", protect, updateUserProfile);
router.put("/:id", updateUserProfile);

module.exports = router;
