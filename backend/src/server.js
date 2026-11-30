const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const { db } = require("./config/firebaseAdmin");

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const userRoutes = require("./routes/userRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JobConnect Backend API!",
    healthCheck: "/api/health",
    jobsEndpoint: "/api/jobs",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "JobConnect Backend API is running smoothly!",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/stats", async (req, res) => {
  try {
    const [usersSnap, companiesSnap, jobsSnap, appsSnap] = await Promise.all([
      db.collection("users").get(),
      db.collection("companies").get(),
      db.collection("jobs").where("status", "==", "approved").get(),
      db.collection("applications").get(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers: usersSnap.size,
        totalCompanies: companiesSnap.size,
        activeJobs: jobsSnap.size,
        totalApplications: appsSnap.size,
      },
    });
  } catch (error) {
    console.error("Public stats error:", error);
    res.status(500).json({ success: false, message: "Failed to load stats" });
  }
});

// All API Routes (404 handler se pehle)
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/users", userRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/ai", aiRoutes);

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || "Bad Request",
    });
  }
  next();
});

// 404 Handler (Hamesha sabse last mein)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});