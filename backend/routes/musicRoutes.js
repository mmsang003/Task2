const express = require("express");
const router = express.Router();
const Music = require("../models/Music");
const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const axios = require("axios");

// Multer memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("audio/")) cb(null, true);
    else cb(new Error("Chỉ được phép upload file audio"));
  },
});

// Upload nhạc
router.post("/upload", upload.single("music"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Chưa có file được chọn" });

    const title = req.body.title || "Untitled";
    const artist = req.body.artist || "Unknown";

    // Upload lên Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: "video", folder: "music-app" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    const music = await Music.create({
      title,
      artist,
      url: result.secure_url,
      cloudinary_public_id: result.public_id,
      size: req.file.size,
      mime: req.file.mimetype,
    });

    res.json({ success: true, music });
  } catch (err) {
    console.error("Upload failed:", err);
    res.status(500).json({ success: false, message: "Upload thất bại" });
  }
});

// Lấy tất cả nhạc
router.get("/all", async (req, res) => {
  try {
    const list = await Music.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách nhạc" });
  }
});

// Tìm nhạc gần đúng theo title hoặc artist
router.get("/search", async (req, res) => {
  try {
    const q = req.query.q || "";
    const list = await Music.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { artist: { $regex: q, $options: "i" } },
      ],
    }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error("Search failed:", err);
    res.status(500).json({ message: "Tìm kiếm thất bại" });
  }
});

// Xóa nhạc
router.delete("/music/:id", async (req, res) => {
  try {
    const music = await Music.findById(req.params.id);
    if (!music) return res.status(404).json({ message: "Not found" });

    if (music.cloudinary_public_id) {
      await cloudinary.uploader.destroy(music.cloudinary_public_id, { resource_type: "video" });
    }

    await music.deleteOne();
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
});

// Cập nhật nhạc
router.put("/music/:id", async (req, res) => {
  try {
    const { title, artist } = req.body;
    const music = await Music.findById(req.params.id);
    if (!music) return res.status(404).json({ message: "Not found" });

    music.title = title || music.title;
    music.artist = artist || music.artist;

    await music.save();
    res.json({ message: "Updated successfully", music });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
});

// Download nhạc theo id, trả về file theo tên bài hát
router.get("/music/:id/download", async (req, res) => {
  try {
    const music = await Music.findById(req.params.id);
    if (!music) return res.status(404).json({ message: "Not found" });

    const response = await axios.get(music.url, { responseType: "stream" });

    const filename = `${(music.title || "track").replace(/[^\w\-_. ]/g, "")}.mp3`;

    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Type", response.headers["content-type"] || music.mime || "audio/mpeg");

    response.data.pipe(res);
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ message: "Download failed" });
  }
});

// Tạo link chia sẻ riêng cho từng nhạc
router.get("/music/:id/share", async (req, res) => {
  try {
    const music = await Music.findById(req.params.id);
    if (!music) return res.status(404).json({ message: "Not found" });

    // Link chia sẻ có thể là frontend URL + id
    const shareLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/download?id=${music._id}`;
    res.json({ shareLink });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Share link creation failed" });
  }
});

module.exports = router;
