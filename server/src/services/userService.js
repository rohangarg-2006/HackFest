const Users = require("../models/user");

function ensureUserArrays(user) {
  const fields = [
    "sent",
    "received",
    "all",
    "professional",
    "spam",
    "personal",
    "draft",
    "starred",
  ];

  fields.forEach((field) => {
    if (!Array.isArray(user[field])) {
      user[field] = [];
    }
  });

  // Backward compatibility with old field name.
  if (Array.isArray(user.Starred) && user.Starred.length > 0 && user.starred.length === 0) {
    user.starred = [...user.Starred];
  }
}

async function findUserByName(name) {
  if (!name) return null;
  const user = await Users.findOne({ name });
  if (!user) return null;
  ensureUserArrays(user);
  return user;
}

async function findUserByEmail(email) {
  if (!email) return null;
  const user = await Users.findOne({ email });
  if (!user) return null;
  ensureUserArrays(user);
  return user;
}

module.exports = {
  ensureUserArrays,
  findUserByName,
  findUserByEmail,
};
