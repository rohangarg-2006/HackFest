const Users = require("../models/user");
const { ensureUserArrays } = require("../services/userService");

function buildMailboxEmail(name) {
  const base = String(name || "user").replace(/\s+/g, "").toLowerCase();
  const suffix = Math.floor(Math.random() * 9000 + 1000);
  return `${base}${suffix}@cucie.com`;
}

async function signup(req, res) {
  try {
    const { name, phone, password } = req.body || {};
    if (!name || !phone || !password) {
      return res.status(400).json({ error: "name, phone and password are required" });
    }

    const user = new Users({
      name,
      phone,
      password,
      email: buildMailboxEmail(name),
    });

    ensureUserArrays(user);
    const saved = await user.save();
    return res.json(saved);
  } catch (error) {
    console.error("Signup failed:", error);
    return res.status(500).json({ error: "Signup failed" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    const user = await Users.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    ensureUserArrays(user);
    return res.json(user);
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ error: "Login failed" });
  }
}

module.exports = {
  signup,
  login,
};
