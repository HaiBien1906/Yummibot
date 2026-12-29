import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Heart, MessageCircle, Send } from "lucide-react";

export default function MyFavorites({ user }) {
  const [favoritePosts, setFavoritePosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLikedPosts = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setError("Bạn cần đăng nhập để xem bài viết yêu thích");
        setLoading(false);
        return;
      }

      try {
        const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(
          /\/?$/,
          "/"
        );
        const response = await fetch(`${urlBackend}api/post/liked-posts/`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error("Không thể tải bài viết yêu thích");

        const data = await response.json();
        console.log("📦 Liked posts data:", data);

        const postsArray = Array.isArray(data)
          ? data
          : data.posts || data.results || [];
        setFavoritePosts(postsArray);
      } catch (err) {
        console.error("❌ Lỗi khi fetch liked posts:", err);
        setError("Không thể tải bài viết yêu thích");
      } finally {
        setLoading(false);
      }
    };

    fetchLikedPosts();
  }, [user]);

  // Xử lý unlike để xóa bài viết khỏi danh sách
  const handleUnlike = async (postId) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Bạn cần đăng nhập!");
      return;
    }

    try {
      await axios.post(
        `${import.meta.env.VITE_URL_BACKEND.replace(/\/$/, "")}/api/post/like/`,
        { post_id: postId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Xóa bài viết khỏi danh sách
      setFavoritePosts((prev) => prev.filter((p) => p.id !== postId));
      toast("💔 Đã xóa khỏi danh sách yêu thích!");
    } catch (err) {
      console.error("Lỗi khi unlike:", err);
      toast.error("Có lỗi xảy ra!");
    }
  };

  if (loading)
    return (
      <div className="posts-container">
        <div className="loading-state">
          <p>Đang tải bài viết yêu thích...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="posts-container">
        <div className="error-state">
          <p>{error}</p>
        </div>
      </div>
    );

  if (favoritePosts.length === 0)
    return (
      <div className="posts-container">
        <div className="empty-state">
          <p>Chưa có bài viết yêu thích nào</p>
        </div>
      </div>
    );

  const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(/\/$/, "");

  return (
    <>

      <div className="posts-container">
        {favoritePosts.map((post) => {
          const firstImage =
            post.images_data?.length > 0
              ? `${urlBackend}${post.images_data[0].image.startsWith("/")
                ? post.images_data[0].image
                : "/" + post.images_data[0].image
              }`
              : null;

          const avatarUrl = post.author.profile.avatar
            ? post.author.profile.avatar.startsWith("/")
              ? `${urlBackend}${post.author.profile.avatar}`
              : `${urlBackend}/${post.author.profile.avatar}`
            : `https://ui-avatars.com/api/?name=${post.author.username}&background=random`;

          return (
            <article key={post.id} className="post-card">
              {/* Post Header */}
              <div className="post-header">
                <div className="author-info">
                  <img
                    src={avatarUrl}
                    alt={post.author.username}
                    className="avatar"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${post.author.username}&background=random`;
                    }}
                  />
                  <div>
                    <div className="author-name">{post.author.username}</div>
                    <div className="post-time">
                      {new Date(post.created_at).toLocaleDateString("vi-VN")}
                      {post.tag && (
                        <>
                          {" • "}
                          <span className="category-tag">{post.tag.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Post Image */}
              {firstImage && (
                <img src={firstImage} alt={post.title} className="post-image" />
              )}

              {/* Post Actions */}
              <div className="post-actions">
                <div className="action-left">
                  <button
                    className="action-button"
                    onClick={() => handleUnlike(post.id)}
                  >
                    <Heart
                      size={24}
                      fill="#ff6347"
                      stroke="#ff6347"
                      className="heart-icon"
                    />
                  </button>

                  <button className="action-button">
                    <MessageCircle size={24} className="comment-icon" />
                  </button>

                  <button className="action-button">
                    <Send size={24} className="comment-icon" />
                  </button>
                </div>
              </div>

              {/* Post Stats */}
              <div className="post-stats">
                <div className="likes-count">{post.likes_count} lượt thích</div>
              </div>

              {/* Post Caption */}
              <div className="post-caption">
                <span className="caption-author">{post.author.username}</span>{" "}
                {post.title}: {post.content}
              </div>

              {/* Comments Preview */}
              {post.comments?.length > 0 && (
                <button className="view-comments">
                  Xem tất cả {post.comments.length} bình luận
                </button>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
