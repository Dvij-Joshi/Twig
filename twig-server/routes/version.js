const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    version: "1.0.0",
    downloadUrl: "https://twig-tau.vercel.app/download"
  });
});

module.exports = router;
