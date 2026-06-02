"use strict";

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// ─── Schema ────────────────────────────────────────────────────────────────────
// Single-document counter for analytics
const analyticsSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: "singleton",
  },
  visits: {
    type: Number,
    default: 0,
    min: 0,
  },
});

const Analytics = mongoose.model("Analytics", analyticsSchema);

// ─── POST /api/analytics/visit ────────────────────────────────────────────────
router.post("/visit", async (_req, res) => {
  try {
    const doc = await Analytics.findByIdAndUpdate(
      "singleton",
      { $inc: { visits: 1 } },
      { upsert: true, new: true }
    );
    return res.json({ visits: doc.visits });
  } catch (err) {
    console.error("[analytics] POST /visit error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = { router, Analytics };
