const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  addMood,
  getUserMoods,
  deleteMood,
} = require("../controllers/moodController");

router.post("/", protect, addMood);
router.get("/", protect, getUserMoods);
router.delete("/:id", protect, deleteMood);

module.exports = router;
