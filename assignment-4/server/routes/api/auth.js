const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../../config");
const User = require("../../models/User");
const requireAuth = require("../../middlewares/apiAuth");
const { checkFields, clean } = require("../../validators");

const router = express.Router();

function signToken(user) {
  return jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

router.post("/register", async (req, res) => {
  const { values, errors } = checkFields(req.body, ["name", "email"]);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (password.length < 8 || password.length > 72) {
    errors.push({ field: "password", message: "Password must be 8 to 72 characters." });
  }
  if (errors.length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });

  const email = values.email.toLowerCase();
  if (await User.findOne({ email })) {
    return res.status(409).json({ error: "An account with this email already exists.", errors: [{ field: "email", message: "This email is already registered." }] });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name: values.name, email, passwordHash });

  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

router.post("/login", async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = await User.findOne({ email });
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  res.json({ token: signToken(user), user: user.toPublic() });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

module.exports = router;
