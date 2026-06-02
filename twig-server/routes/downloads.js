"use strict";

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// ─── Schema ────────────────────────────────────────────────────────────────────
// Single-document counter — we always upsert on the same singleton key.
const downloadsSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: "singleton",
  },
  count: {
    type: Number,
    default: 0,
    min: 0,
  },
});

const Downloads = mongoose.model("Downloads", downloadsSchema);

// ─── POST /api/downloads/increment ────────────────────────────────────────────
router.post("/increment", async (_req, res) => {
  try {
    const doc = await Downloads.findByIdAndUpdate(
      "singleton",
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    return res.json({ count: doc.count });
  } catch (err) {
    console.error("[downloads] POST /increment error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

// ─── GET /api/downloads ────────────────────────────────────────────────────────
router.get("/", async (_req, res) => {
  try {
    const doc = await Downloads.findById("singleton");
    return res.json({ count: doc ? doc.count : 0 });
  } catch (err) {
    console.error("[downloads] GET error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
