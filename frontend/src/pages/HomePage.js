import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function HomePage() {
  const [musicList, setMusicList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editIndex, setEditIndex] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editArtist, setEditArtist] = useState("");

  const FRONTEND_URL = process.env.REACT_APP_FRONTEND_URL || "http://localhost:3000";

  useEffect(() => {
    fetchMusic();
  }, []);

  const fetchMusic = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/all");
      setMusicList(res.data);
    } catch (err) {
      console.error("Fetch music error:", err);
      toast.error("Lỗi khi tải danh sách nhạc.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa bài hát này?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/music/${id}`);
      setMusicList(prev => prev.filter(m => m._id !== id));
      toast.success("Xóa nhạc thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Xóa bài hát thất bại.");
    }
  };

  const handleEdit = (index) => {
    const music = musicList[index];
    setEditIndex(index);
    setEditTitle(music.title);
    setEditArtist(music.artist);
  };

  const handleSave = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/music/${id}`, {
        title: editTitle,
        artist: editArtist
      });
      setEditIndex(null);
      fetchMusic();
      toast.success("Cập nhật nhạc thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Cập nhật thất bại");
    }
  };

  // Copy link chia sẻ
  const handleShare = async (id, title) => {
    try {
      const shareLink = `${FRONTEND_URL}/download?id=${id}`;
      navigator.clipboard.writeText(shareLink);
      toast.info(`Link chia sẻ đã được sao chép:\n${shareLink}`);
    } catch (err) {
      console.error(err);
      toast.error("Chia sẻ thất bại.");
    }
  };

  // Chia sẻ qua mạng xã hội
  const handleShareSocial = (platform, id) => {
    const shareLink = `${FRONTEND_URL}/download?id=${id}`;
    const encodedLink = encodeURIComponent(shareLink);
    let url = "";

    switch (platform) {
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodedLink}`;
        break;
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodedLink}&text=${encodeURIComponent("Nghe bài nhạc này!")}`;
        break;
      default:
        return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div style={{ maxWidth: 1000, margin: "40px auto", padding: "0 20px", fontFamily: "Arial, sans-serif" }}>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      <h1 style={{ fontSize: 48, fontWeight: "bold", color: "#222", textAlign: "center" }}>🎵 Music Sharing App</h1>

      <div style={{ marginTop: 30, display: "flex", justifyContent: "center", gap: 20 }}>
        <Link to="/upload" style={linkStyle("#1DB954", "#17a44c")}>Upload Music</Link>
        <Link to="/download" style={linkStyle("#2196F3", "#1976D2")}>Download Music</Link>
      </div>

      <h2 style={{ marginTop: 50, color: "#333" }}>📃 Danh sách nhạc đã upload</h2>

      {loading ? (
        <p style={{ color: "#666", textAlign: "center" }}>Đang tải nhạc...</p>
      ) : (
        <div
          style={{
            marginTop: 20,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))",
            gap: 20
          }}
        >
          {musicList.length === 0 && <p style={{ color: "#666", textAlign: "center" }}>Chưa có bài nhạc nào.</p>}

          {musicList.map((item, index) => (
            <div
              key={item._id}
              style={cardStyle}
              onMouseOver={(e) => e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)"}
              onMouseOut={(e) => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"}
            >
              {editIndex === index ? (
                <>
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    style={{ width: "100%", marginBottom: 5, padding: 5 }}
                  />
                  <input
                    value={editArtist}
                    onChange={(e) => setEditArtist(e.target.value)}
                    style={{ width: "100%", marginBottom: 10, padding: 5 }}
                  />
                  <button onClick={() => handleSave(item._id)} style={saveButtonStyle}>Lưu</button>
                  <button onClick={() => setEditIndex(null)} style={cancelButtonStyle}>Hủy</button>
                </>
              ) : (
                <>
                  <h3 style={{ margin: "0 0 8px 0", color: "#333" }}>{item.title}</h3>
                  <p style={{ margin: "0 0 10px 0", color: "#666" }}>Ca sĩ: {item.artist}</p>
                  <audio controls src={item.url} style={{ width: "100%", borderRadius: 8 }} />
                  <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button onClick={() => handleEdit(index)} style={editButtonStyle}>Sửa</button>
                    <button onClick={() => handleDelete(item._id)} style={deleteButtonStyle}>Xóa</button>
                    <button onClick={() => handleShare(item._id, item.title)} style={shareButtonStyle}>Sao chép Link</button>
                    <button onClick={() => handleShareSocial("facebook", item._id)} style={socialButtonStyle("#3b5998")}>Facebook</button>
                    <button onClick={() => handleShareSocial("twitter", item._id)} style={socialButtonStyle("#1DA1F2")}>Twitter</button>
    
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Styles helper
const linkStyle = (bg, hoverBg) => ({
  padding: "15px 35px",
  backgroundColor: bg,
  color: "#fff",
  textDecoration: "none",
  borderRadius: 10,
  fontSize: 18,
  fontWeight: "bold",
  transition: "0.3s",
  cursor: "pointer",
});

const cardStyle = {
  padding: 15,
  borderRadius: 12,
  border: "1px solid #eee",
  backgroundColor: "#fafafa",
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  transition: "0.3s",
  cursor: "default"
};

const editButtonStyle = {
  padding: "6px 12px",
  backgroundColor: "#FF9800",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.3s"
};

const deleteButtonStyle = {
  padding: "6px 12px",
  backgroundColor: "#FF4C4C",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.3s"
};

const shareButtonStyle = {
  padding: "6px 12px",
  backgroundColor: "#2196F3",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.3s"
};

const socialButtonStyle = (bg) => ({
  padding: "6px 12px",
  backgroundColor: bg,
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.3s"
});

const saveButtonStyle = {
  padding: "6px 12px",
  backgroundColor: "#4CAF50",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold",
  marginRight: 5
};

const cancelButtonStyle = {
  padding: "6px 12px",
  backgroundColor: "#9E9E9E",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold"
};
