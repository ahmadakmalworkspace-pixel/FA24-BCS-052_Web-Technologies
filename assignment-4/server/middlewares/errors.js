function apiNotFound(req, res, next) {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ error: `No such API route: ${req.method} ${req.originalUrl}` });
  }
  next();
}

function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "That value is already in use." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  console.error(err);
  const wantsJson = req.path.startsWith("/api");
  if (wantsJson) return res.status(500).json({ error: "Something went wrong on the server." });
  res.status(500).send("Something went wrong on the server.");
}

module.exports = { apiNotFound, errorHandler };
