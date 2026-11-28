const mongoose = require("mongoose");

const moodSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mood: {
      type: String,
      required: true,
      enum: ["Happy", "Calm", "Sad", "Tired", "Angry", "Energetic"],
    },
    intensity: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      default: 7,
    },
    triggers: [
      {
        type: String,
      },
    ],
    note: {
      type: String,
      default: "",
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Mood", moodSchema);
