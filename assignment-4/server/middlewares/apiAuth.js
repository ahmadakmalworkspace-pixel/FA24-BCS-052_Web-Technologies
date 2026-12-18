const jwt = require("jsonwebtoken");
const config = require("../config");
const User = require("../models/User");

module.exports = async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Authentication required. Please log in." });
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch (err) {
    const message = err.name === "TokenExpiredError" ? "Your session has expired. Please log in again." : "Invalid token. Please log in again.";
    return res.status(401).json({ error: message });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ error: "This account no longer exists." });
  }

  req.user = user;
  next();
};
