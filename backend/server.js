require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const periodRoutes = require("./routes/periodRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const dietRoutes = require("./routes/dietRoutes");
const articleRoutes = require("./routes/articleRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const caregiverRoutes = require("./routes/caregiverRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const moodRoutes = require("./routes/moodRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const locationRoutes = require("./routes/locationRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/period", periodRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/diet", dietRoutes);
app.use("/api/article", articleRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/caregiver", caregiverRoutes);
app.use("/api/notification", notificationRoutes);
app.use("/api/mood", moodRoutes);
app.use("/api/chat", chatbotRoutes);
app.use("/api/location", locationRoutes);

// MongoDB Connection
connectDB();

// Test Route
app.get("/", (req, res) => {
  res.send("🌙 LUVIA Backend is Running...");
});

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
