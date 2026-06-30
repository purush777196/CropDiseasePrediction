const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const connectDB = require("./config/db");
const predictRoutes = require("./routes/predictRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

connectDB();

const authRoutes = require("./routes/authRoutes");
const historyRoutes = require("./routes/historyRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const marketRoutes = require("./routes/marketRoutes");

// Expose auth routes directly at /api to match requirements for /api/login and /api/register
app.use("/api", authRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/predict", predictRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("🌿 CropGuard AI Backend is Running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});