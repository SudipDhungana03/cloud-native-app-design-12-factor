function write(level, message, extra = {}) {
  const line = JSON.stringify({ timestamp: new Date().toISOString(), level, message, ...extra });
  (level === "error" ? console.error : console.log)(line);
}
module.exports = {
  info: (message, extra) => write("info", message, extra),
  warn: (message, extra) => write("warn", message, extra),
  error: (message, extra) => write("error", message, extra)
};
