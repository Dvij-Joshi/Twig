"use strict";

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// ─── Schema ────────────────────────────────────────────────────────────────────
const waitlistSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, "Email is required."],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address."],
  },
  country: {
    type: String,
    trim: true,
    default: null,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
});

const Waitlist = mongoose.model("Waitlist", waitlistSchema);

// ─── Utility ───────────────────────────────────────────────────────────────────
const stripHtml = (str) => {
  if (!str) return str;
  return str.replace(/<[^>]*>?/gm, '');
};

// ─── POST /api/waitlist ────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    let { email, country } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ error: "A valid email address is required." });
    }

    country = country ? stripHtml(country).substring(0, 50) : null;

    const entry = new Waitlist({ email: email.trim(), country });
    await entry.save();

    return res.status(201).json({ message: "Successfully joined the waitlist.", email: entry.email });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(200).json({ message: "You're already on the waitlist! We'll be in touch." });
    }
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors).map((e) => e.message).join(" ");
      return res.status(400).json({ error: message });
    }
    console.error("[waitlist] POST error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

// ─── GET /api/waitlist/count ───────────────────────────────────────────────────
router.get("/count", async (_req, res) => {
  try {
    const count = await Waitlist.countDocuments();
    return res.json({ count });
  } catch (err) {
    console.error("[waitlist] GET /count error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
