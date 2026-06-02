"use strict";

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// ─── Schema ────────────────────────────────────────────────────────────────────
const bugReportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Bug title is required."],
    trim: true,
    maxlength: [200, "Title must not exceed 200 characters."],
  },
  screen: {
    type: String,
    trim: true,
    default: null,
  },
  steps: {
    type: String,
    trim: true,
    default: null,
  },
  severity: {
    type: String,
    enum: ["low", "medium", "high", "critical"],
    default: "medium",
  },
  ip: {
    type: String,
    required: true,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
});

const BugReport = mongoose.model("BugReport", bugReportSchema);

// ─── Utility ───────────────────────────────────────────────────────────────────
const stripHtml = (str) => {
  if (!str) return str;
  return str.replace(/<[^>]*>?/gm, '');
};

// ─── POST /api/bugs ────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;

    // Check rate limit: max 15 per IP per day
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const count = await BugReport.countDocuments({ ip, submittedAt: { $gte: oneDayAgo } });
    if (count >= 15) {
      return res.status(429).json({ error: "Daily bug report limit reached for this IP." });
    }

    let { title, screen, steps, severity } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Bug title is required and cannot be empty." });
    }

    title = stripHtml(title).substring(0, 100);
    screen = screen ? stripHtml(screen) : null;
    steps = steps ? stripHtml(steps).substring(0, 1000) : null;

    const report = new BugReport({ title, screen, steps, severity, ip });
    await report.save();

    return res.status(201).json({ message: "Bug report submitted successfully.", id: report._id });
  } catch (err) {
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors).map((e) => e.message).join(" ");
      return res.status(400).json({ error: message });
    }
    console.error("[bugs] POST error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
