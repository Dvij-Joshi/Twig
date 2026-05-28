const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

fs.copyFileSync(
  path.join(root, "electron", "preload.cjs"),
  path.join(root, "dist-electron", "preload.cjs")
);
