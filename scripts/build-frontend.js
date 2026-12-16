const fs = require("fs");
const path = require("path");

const value = (process.env.STUDENT_API_URL || "").trim().replace(/\/+$/, "");
if (value) {
  const parsed = new URL(value);
  if (!["https:", "http:"].includes(parsed.protocol)) {
    throw new Error("STUDENT_API_URL must use HTTP or HTTPS.");
  }
}

const output = `window.STUDENT_API_BASE = ${JSON.stringify(value)};\n`;
fs.writeFileSync(path.join(__dirname, "..", "public", "config.js"), output, "utf8");
console.log(`Frontend configured for ${value || "same-origin API requests"}.`);
