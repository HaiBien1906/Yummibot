import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./PostPopup.css";

const PostPopup = ({ show, onClose, post }) => {
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const socketRef = useRef(null);

  const urlBackend = import.meta.env.VITE_URL_BACKEND;
  const token = localStorage.getItem("accessToken");
  const username = localStorage.getItem("username");

  // 🔹 Kết nối WebSocket khi show và post.id thay đổi
  useEffect(() => {
    if (!show || !post?.id) return;

    const wsUrl = `${urlBackend.replace("http", "ws")}ws/comments/${post.id}/`;
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => console.log("💬 WS connected:", wsUrl);

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("📩 Comment received:", data);

      setComments((prev) => {
        if (prev.some((c) => c.id === data.id)) return prev;
        return [...prev, data];
      });
    };

    socket.onclose = () => console.log("⚠️ Comment WS disconnected");

    return () => socket.close();
  }, [show, post?.id]);

  // 🔹 Lấy comment hiện có từ backend
  useEffect(() => {
    if (!show || !post?.id) return;

    axios
      .get(`${urlBackend}api/post/${post.id}/comments/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setComments(res.data))
      .catch((err) => console.error("❌ Lỗi tải comment:", err));
  }, [show, post?.id]);

  // 🔹 Gửi comment mới
  const handlePostComment = async () => {
    if (!comment.trim()) return;

    try {
      const res = await axios.post(
        `${urlBackend}api/post/comment/`,
        { post_id: post.id, content: comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // backend sẽ broadcast comment qua WebSocket, nên không cần push trực tiếp
      setComment("");
    } catch (err) {
      console.error("❌ Lỗi gửi comment:", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handlePostComment();
    }
  };

  if (!show) return null;

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-container" onClick={(e) => e.stopPropagation()}>
        <div className="popup-left">
          <img
            src={post?.image || "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&h=800&fit=crop"}
            alt="Post"
          />
        </div>

        <div className="popup-right">
          <div className="popup-header">
            <div className="popup-header-user">
              <img
                src={post?.userAvatar || "https://i.pravatar.cc/150?img=1"}
                alt={post?.username || "user"}
              />
              <span>{post?.username || "user"}</span>
            </div>
            <button className="close-button" onClick={onClose}>✕</button>
          </div>

          {/* 🔹 Danh sách comment */}
          <div className="comments-list">
            {comments.map((c) => (
              <div key={c.id} className="comment-item">
                <img src={c.avatar} alt={c.username} className="comment-avatar" />
                <div className="comment-content">
                  <div className="comment-text">
                    <span className="comment-username">{c.username}</span>
                    <span className="comment-message">{c.content || c.text}</span>
                  </div>
                  <div className="comment-actions">
                    <span className="comment-time">{c.time}</span>
                    <button className="comment-reply">Reply</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 🔹 Ô nhập comment */}
          <div className="comment-input-container">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Add a comment..."
              className="comment-input"
            />
            <button
              onClick={handlePostComment}
              disabled={!comment.trim()}
              className={`post-btn ${comment.trim() ? "active" : ""}`}
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostPopup;
