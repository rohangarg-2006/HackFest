const mongoose = require("mongoose");

const defaultMongoUri = "mongodb://127.0.0.1:27017/hackfest";
const rawMongoUri = (process.env.MONGODB_URI || "").trim();
const hasValidMongoScheme = /^mongodb(\+srv)?:\/\//.test(rawMongoUri);

const mongoUri = hasValidMongoScheme ? rawMongoUri : defaultMongoUri;

if (!rawMongoUri || !hasValidMongoScheme) {
  console.warn(
    "Invalid or missing MONGODB_URI. Falling back to mongodb://127.0.0.1:27017/hackfest"
  );
}

const db = mongoose.createConnection(mongoUri);

db.on("error", (err) => {
  console.error("MongoDB connection error:", err.message);
});

const userlist = new mongoose.Schema({
  name: String,
  phone: Number,
  email: String,
  password: String,
  sent: { type: Array, default: [] },
  received: { type: Array, default: [] },
  all: { type: Array, default: [] },
  professional: { type: Array, default: [] },
  spam: { type: Array, default: [] },
  personal: { type: Array, default: [] },
  draft: { type: Array, default: [] },
  starred: { type: Array, default: [] },
});

module.exports = db.model("users", userlist);
