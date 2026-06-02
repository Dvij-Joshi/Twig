const express = require("express");
const router = express.Router();

// GET /api/policy
// Returns the current policy version
router.get("/", (req, res) => {
  res.json({
    version: "1.0",
    url: "https://twig-tau.vercel.app/terms",
    message: "Terms of Service and Privacy Policy",
  });
});

module.exports = router;
