const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  addPeriod,
  getPeriods,
  deletePeriod,
  updatePeriod,
} = require("../controllers/periodController");

// All period routes are protected — user identity from JWT only
router.post("/", protect, addPeriod);
router.get("/", protect, getPeriods);
router.put("/:id", protect, updatePeriod);
router.delete("/:id", protect, deletePeriod);

module.exports = router;
