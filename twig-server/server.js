"use strict";

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const waitlistRouter = require("./routes/waitlist");
const bugsRouter = require("./routes/bugs");
const surveyRouter = require("./routes/survey");
const downloadsRouter = require("./routes/downloads");
const analyticsRouter = require("./routes/analytics").router;
const adminRouter = require("./routes/admin");

// ─── Validate required env vars ────────────────────────────────────────────────
const { MONGODB_URI, PORT = 5000 } = process.env;

if (!MONGODB_URI) {
  console.error("[twig-server] FATAL: MONGODB_URI is not defined in .env");
  process.exit(1);
}


// ─── Express Setup ─────────────────────────────────────────────────────────────
const app = express();
app.disable("x-powered-by");

// Security headers
app.use(helmet());

// CORS — allow all origins so the Desktop App (localhost, file://) and Website can both access it
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "x-twig-client"],
  })
);

// Body parsing
app.use(express.json({ limit: "10kb" }));

// Route-specific rate limiters
const bugsLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 15, message: { error: "Too many bug reports. Please try again later." } });
const waitlistLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 3, message: { error: "Too many waitlist requests. Please try again later." } });
const surveyLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 3, message: { error: "Too many survey submissions. Please try again later." } });
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: { error: "Too many contact submissions. Please try again later." } });
const miscLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 60, message: { error: "Too many requests. Please try again later." } });
const adminLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { error: "Too many login attempts. Please try again later." } });

// Secret Header Middleware
const secretHeaderAuth = (req, res, next) => {
  if (req.headers["x-twig-client"] !== "twig-desktop-v1") {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
};

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/waitlist", waitlistLimiter, waitlistRouter);
app.use("/api/bugs", bugsLimiter, bugsRouter);
app.use("/api/survey", surveyLimiter, surveyRouter);
app.use("/api/downloads", miscLimiter, downloadsRouter);
app.use("/api/version", miscLimiter, secretHeaderAuth, require("./routes/version"));
app.use("/api/policy", miscLimiter, secretHeaderAuth, require("./routes/policy"));
app.use("/api/contact", contactLimiter, require("./routes/contact"));
app.use("/api/analytics", miscLimiter, analyticsRouter);
app.use("/api/admin", adminLimiter, adminRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[twig-server] Unhandled error:", err);
  res.status(500).json({ error: "Internal server error." });
});

// ─── Database + Start ──────────────────────────────────────────────────────────
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("[twig-server] Connected to MongoDB Atlas");
    app.listen(PORT, () => {
      console.log(`[twig-server] Listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[twig-server] MongoDB connection failed:", err.message);
    process.exit(1);
  });
