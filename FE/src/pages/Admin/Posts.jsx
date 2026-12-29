import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  X,
  User,
  Calendar,
  Heart,
  MessageCircle,
  FileText,
} from "lucide-react";
import "../../components/Admin/AdminLayout.css";

const urlBackend = import.meta.env.VITE_URL_BACKEND;

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("accessToken");

      const response = await fetch(`${urlBackend}api/post/posts_get_all_api/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Không thể tải dữ liệu");

      const data = await response.json();
      setPosts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVisibility = async (postId) => {
    const post = posts.find((p) => p.id === postId);
    const newActive = !(post?.active !== false);

    try {
      const token = localStorage.getItem("accessToken");

      const response = await fetch(`${urlBackend}api/post/update_active_api/`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: postId, active: newActive }),
      });

      const result = await response.json();

      if (response.ok) {
        setPosts(
          posts.map((p) =>
            p.id === postId ? { ...p, active: result.active } : p
          )
        );
      } else {
        alert("Không thể cập nhật trạng thái.");
      }
    } catch {
      alert("Có lỗi xảy ra");
    }
  };

  const filteredPosts = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.author.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date) => new Date(date).toLocaleDateString("vi-VN");

  if (loading)
    return (
      <div className="page-header">
        <h2>Đang tải...</h2>
      </div>
    );

  if (error)
    return (
      <div className="page-header">
        <h2>Lỗi: {error}</h2>
        <button onClick={fetchPosts} className="btn btn-primary">
          Thử lại
        </button>
      </div>
    );

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <h2 className="page-title">Quản lý Bài viết</h2>
        <div className="page-info">
          Tổng: {posts.length} | Hiển thị:{" "}
          {posts.filter((p) => p.active !== false).length} | Ẩn:{" "}
          {posts.filter((p) => p.active === false).length}
        </div>
      </div>

      {/* Search */}
      <div className="card">
        <div className="card-header">
          <input
            type="text"
            placeholder="Tìm kiếm bài viết..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Table */}
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Bài viết</th>
                <th>Tác giả</th>
                <th>Danh mục</th>
                <th>Lượt thích</th>
                <th>Bình luận</th>
                <th>Trạng thái</th>
                <th>Ngày đăng</th>
                <th>Hành động</th>
              </tr>
            </thead>

            <tbody>
              {filteredPosts.map((post) => (
                <tr key={post.id}>
                  {/* Ảnh */}
                  <td>
                    {post.images_data?.[0] && (
                      <img
                        src={`${urlBackend}${post.images_data[0].image}`}
                        alt={post.title}
                        style={{
                          width: 60,
                          height: 60,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    )}
                  </td>

                  {/* Tiêu đề */}
                  <td style={{ maxWidth: 300 }}>{post.title}</td>

                  {/* Tác giả */}
                  <td>{post.author.username}</td>

                  {/* Tag */}
                  <td>
                    {post.tag ? (
                      <span className="badge success">{post.tag.name}</span>
                    ) : (
                      "—"
                    )}
                  </td>

                  {/* Like */}
                  <td>{post.likes_count}</td>

                  {/* Comment */}
                  <td>{post.comments?.length || 0}</td>

                  {/* Trạng thái */}
                  <td>
                    <span
                      className={`badge ${
                        post.active !== false ? "success" : "gray"
                      }`}
                    >
                      {post.active !== false ? (
                        <span className="flex items-center gap-1">
                          <Eye size={14} /> Hiển thị
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <EyeOff size={14} /> Ẩn
                        </span>
                      )}
                    </span>
                  </td>

                  {/* Ngày */}
                  <td>{formatDate(post.created_at)}</td>

                  {/* Hành động */}
                  <td>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedPost(post)}
                        className="btn btn-secondary btn-icon btn-sm"
                        title="Xem chi tiết"
                      >
                        <FileText size={16} />
                      </button>

                      <button
                        onClick={() => handleToggleVisibility(post.id)}
                        className={`btn btn-icon btn-sm ${
                          post.active !== false ? "btn-warning" : "btn-success"
                        }`}
                      >
                        {post.active !== false ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Chi tiết */}
      {selectedPost && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: "48rem" }}>
            <div className="modal-header">
              <h3 className="modal-title">Chi tiết Bài viết</h3>
              <button
                onClick={() => setSelectedPost(null)}
                className="modal-close"
              >
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              {selectedPost.images_data?.[0] && (
                <div className="text-center">
                  <img
                    src={`${urlBackend}${selectedPost.images_data[0].image}`}
                    alt={selectedPost.title}
                    style={{
                      maxWidth: "100%",
                      maxHeight: 400,
                      borderRadius: 8,
                      objectFit: "cover",
                    }}
                  />
                </div>
              )}

              <div className="flex items-center gap-4 text-sm text-gray-600 mt-3">
                <span className="flex items-center gap-1">
                  <User size={16} /> {selectedPost.author.username}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={16} /> {formatDate(selectedPost.created_at)}
                </span>
                <span className="flex items-center gap-1">
                  <Heart size={16} /> {selectedPost.likes_count} lượt thích
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle size={16} />{" "}
                  {selectedPost.comments?.length || 0} bình luận
                </span>
              </div>

              <h4 className="text-2xl font-bold mt-4">Tên bài viết:</h4>
              <div className="card p-4">{selectedPost.title}</div>

              {selectedPost.tag && (
                <div className="mt-2 mb-4">
                  <span className="badge success">{selectedPost.tag.name}</span>
                </div>
              )}

              <h4 className="text-2xl font-bold">Nội dung:</h4>
              <div className="card p-4">
                <p style={{ whiteSpace: "pre-wrap" }}>{selectedPost.content}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Posts;
