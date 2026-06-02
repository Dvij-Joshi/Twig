"use strict";

const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "twig_secret_key_12345";
const ADMIN_EMAIL = "dvijpjoshi@gmail.com";
const ADMIN_PASSWORD = "Dvijpjoshi5@google.com";

// ─── POST /api/admin/login ───────────────────────────────────────────────────
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ role: "admin", email }, JWT_SECRET, {
      expiresIn: "24h",
    });
    return res.json({ token });
  }

  return res.status(401).json({ error: "Invalid credentials" });
});

// ─── Middleware: Verify Admin JWT ──────────────────────────────────────────────
const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// ─── GET /api/admin/stats ──────────────────────────────────────────────────────
router.get("/stats", verifyAdmin, async (req, res) => {
  try {
    const Waitlist = mongoose.model("Waitlist");
    const Survey = mongoose.model("SurveyResponse");
    const Bugs = mongoose.model("BugReport");
    const Downloads = mongoose.model("Downloads");
    const Analytics = mongoose.model("Analytics");

    const waitlistCount = await Waitlist.countDocuments();
    const surveysCount = await Survey.countDocuments();
    const bugsCount = await Bugs.countDocuments();

    const dlDoc = await Downloads.findById("singleton");
    const downloadsCount = dlDoc ? dlDoc.count : 0;

    const anDoc = await Analytics.findById("singleton");
    const visitsCount = anDoc ? anDoc.visits : 0;

    return res.json({
      visits: visitsCount,
      downloads: downloadsCount,
      waitlist: waitlistCount,
      surveys: surveysCount,
      bugs: bugsCount
    });
  } catch (err) {
    console.error("[admin] GET /stats error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
