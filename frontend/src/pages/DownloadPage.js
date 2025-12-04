import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function DownloadPage() {
  const [query, setQuery] = useState("");
  const [musicList, setMusicList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) {
      setMusicList([]);
      setError("Vui lòng nhập tên bài hát hoặc ca sĩ.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await axios.get(
        `http://localhost:5000/api/search?q=${encodeURIComponent(query)}`
      );

      if (!res.data || res.data.length === 0) {
        setError("Không tìm thấy bài hát nào.");
        setMusicList([]);
      } else {
        setMusicList(res.data);
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi khi tìm bài hát. Vui lòng thử lại.");
      setMusicList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    alert("Link đã được sao chép!");
  };

  // Hàm tải về gọi backend
  const handleDownload = async (id, title) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/music/${id}/download`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${title}.mp3`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert("Tải xuống thất bại!");
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "40px auto", padding: "0 20px", fontFamily: "Arial, sans-serif" }}>
      <Link to="/" style={{ textDecoration: "none", color: "#555", fontWeight: "bold" }}>⬅ Trở về Trang Chủ</Link>
      <h1 style={{ textAlign: "center", margin: "20px 0", color: "#222" }}>
        🔍 Tìm nhạc theo tên bài hoặc ca sĩ
      </h1>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Nhập tên bài hát hoặc ca sĩ..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: 8,
            border: "1px solid #ccc",
            fontSize: 16
          }}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button
          onClick={handleSearch}
          style={{
            padding: "12px 20px",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#4CAF50",
            color: "#fff",
            fontWeight: "bold",
            cursor: "pointer",
            transition: "0.3s"
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#45a049"}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#4CAF50"}
        >
          Tìm
        </button>
      </div>

      {loading && <p style={{ textAlign: "center", color: "#888" }}>Đang tìm kiếm...</p>}
      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: 15, marginTop: 20 }}>
        {musicList.map((item) => (
          <div
            key={item._id}
            style={{
              padding: 15,
              border: "1px solid #eee",
              borderRadius: 12,
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              backgroundColor: "#fafafa"
            }}
          >
            <h3 style={{ margin: "0 0 8px 0", color: "#333" }}>{item.title}</h3>
            <p style={{ margin: "0 0 10px 0", color: "#666" }}>Ca sĩ: {item.artist}</p>

            <audio controls src={item.url} style={{ width: "100%", marginBottom: 10 }} />

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => handleDownload(item._id, item.title)}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#2196F3",
                  color: "#fff",
                  borderRadius: 6,
                  border: "none",
                  fontWeight: "bold",
                  cursor: "pointer",
                  transition: "0.3s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#1976D2"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#2196F3"}
              >
                ⬇ Tải về
              </button>

              <button
                onClick={() => handleCopy(item.url)}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#FF9800",
                  color: "#fff",
                  borderRadius: 6,
                  border: "none",
                  fontWeight: "bold",
                  cursor: "pointer",
                  transition: "0.3s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#FB8C00"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#FF9800"}
              >
                Sao chép link
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
