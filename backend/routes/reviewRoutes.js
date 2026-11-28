const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  addReview,
  getAllReviews,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");

// GET ALL REVIEWS
router.get("/", getAllReviews);

// ADD REVIEW (Protected)
router.post("/", protect, addReview);

// UPDATE REVIEW (Protected)
router.put("/:id", protect, updateReview);

// DELETE REVIEW (Protected)
router.delete("/:id", protect, deleteReview);

module.exports = router;
