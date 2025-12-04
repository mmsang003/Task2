const mongoose = require("mongoose");

const musicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: String, default: "Unknown" },
  url: { type: String, required: true },
  cloudinary_public_id: String,
  size: Number,
  mime: String,
  createdAt: { type: Date, default: Date.now }
});

// Dùng lại nếu đã khai báo
module.exports = mongoose.models.Music || mongoose.model("Music", musicSchema);
