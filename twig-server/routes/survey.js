"use strict";

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// ─── Schema ────────────────────────────────────────────────────────────────────
const surveyResponseSchema = new mongoose.Schema({
  features: {
    type: [String],
    default: [],
  },
  pricingChoice: {
    type: String,
    trim: true,
    default: null,
  },
  role: {
    type: String,
    trim: true,
    default: null,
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

const SurveyResponse = mongoose.model("SurveyResponse", surveyResponseSchema);

// ─── Utility ───────────────────────────────────────────────────────────────────
const stripHtml = (str) => {
  if (!str) return str;
  return str.replace(/<[^>]*>?/gm, '');
};

// ─── POST /api/survey ──────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;

    // Check rate limit: 1 submission per IP per day
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const count = await SurveyResponse.countDocuments({ ip, submittedAt: { $gte: oneDayAgo } });
    if (count > 0) {
      return res.status(429).json({ error: "You have already submitted a survey in the last 24 hours." });
    }

    let { features, pricingChoice, role } = req.body;

    // Input Validation
    features = Array.isArray(features) ? features.map(f => stripHtml(f).substring(0, 50)) : [];
    pricingChoice = pricingChoice ? stripHtml(pricingChoice).substring(0, 100) : null;
    role = role ? stripHtml(role).substring(0, 100) : null;

    const response = new SurveyResponse({
      features,
      pricingChoice,
      role,
      ip,
    });
    await response.save();

    return res.status(201).json({ message: "Survey response recorded. Thank you." });
  } catch (err) {
    console.error("[survey] POST error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
