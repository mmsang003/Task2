import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function UploadPage() {
  const [music, setMusic] = useState(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleUpload = async () => {
    if (!music || !title || !artist) return alert("Điền đầy đủ thông tin!");

    const formData = new FormData();
    formData.append("music", music);
    formData.append("title", title);
    formData.append("artist", artist);

    try {
      setUploadProgress(0);
      const res = await axios.post("http://localhost:5000/api/upload", formData, {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });

      setSuccessMsg("✅ Upload thành công! Hãy trở về trang chủ để xem.");
      setTitle(""); 
      setArtist(""); 
      setMusic(null);
      setUploadProgress(0);
    } catch (err) {
      console.error(err);
      alert("⚠️ Upload lỗi!");
      setUploadProgress(0);
    }
  };

  return (
    <div style={containerStyle}>
      <Link to="/" style={backLinkStyle}>⬅ Trở về Trang Chủ</Link>
      <div style={cardStyle}>
        <h1 style={titleStyle}>🎵 Upload Music</h1>

        <label style={labelStyle}>Tên bài nhạc</label>
        <input 
          type="text" 
          placeholder="Nhập tên bài hát" 
          value={title} 
          onChange={(e)=>setTitle(e.target.value)} 
          style={inputStyle}
        />

        <label style={labelStyle}>Tên ca sĩ</label>
        <input 
          type="text" 
          placeholder="Nhập tên ca sĩ" 
          value={artist} 
          onChange={(e)=>setArtist(e.target.value)} 
          style={inputStyle}
        />

        <label style={labelStyle}>Chọn file nhạc</label>
        <input 
          type="file" 
          onChange={(e)=>setMusic(e.target.files[0])} 
          style={inputStyle}
        />
        {music && <p style={{ fontSize: 14, color: "#555" }}>Đã chọn: {music.name}</p>}

        {uploadProgress > 0 && (
          <div style={{ marginTop: 10, width: "100%", backgroundColor: "#eee", borderRadius: 8 }}>
            <div style={{
              width: `${uploadProgress}%`,
              height: 10,
              backgroundColor: "#1DB954",
              borderRadius: 8,
              transition: "width 0.2s"
            }} />
            <p style={{ fontSize: 12, color: "#333", textAlign: "right", margin: "5px 0 0 0" }}>
              {uploadProgress}%
            </p>
          </div>
        )}

        <button onClick={handleUpload} style={buttonStyle}>Upload</button>

        {successMsg && <p style={{ color: "green", marginTop: 15 }}>{successMsg}</p>}
      </div>
    </div>
  );
}

// Styles
const containerStyle = {
  padding: 30,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  fontFamily: "Arial, sans-serif",
  backgroundColor: "#f5f7fa",
  minHeight: "100vh",
};

const backLinkStyle = {
  alignSelf: "flex-start",
  marginBottom: 20,
  textDecoration: "none",
  color: "#2196F3",
  fontWeight: "bold",
};

const cardStyle = {
  backgroundColor: "#fff",
  padding: 30,
  borderRadius: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  width: "100%",
  maxWidth: 500,
  display: "flex",
  flexDirection: "column",
};

const titleStyle = {
  textAlign: "center",
  marginBottom: 20,
  color: "#333",
};

const labelStyle = {
  marginTop: 15,
  marginBottom: 5,
  fontWeight: "bold",
  color: "#555",
};

const inputStyle = {
  padding: "10px 15px",
  borderRadius: 8,
  border: "1px solid #ccc",
  fontSize: 16,
  outline: "none",
};

const buttonStyle = {
  marginTop: 20,
  padding: "12px 20px",
  borderRadius: 8,
  border: "none",
  backgroundColor: "#1DB954",
  color: "#fff",
  fontSize: 16,
  fontWeight: "bold",
  cursor: "pointer",
  transition: "0.3s",
};
