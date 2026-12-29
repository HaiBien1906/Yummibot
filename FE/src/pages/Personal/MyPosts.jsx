import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function MyPosts({ user }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [likedPosts, setLikedPosts] = useState([]);

  useEffect(() => {
    const fetchMyPosts = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("accessToken");
      if (!token) {
        setError("Bạn cần đăng nhập để xem bài viết");
        setLoading(false);
        return;
      }

      try {
        const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(
          /\/?$/,
          "/"
        );
        const response = await fetch(
          `${urlBackend}api/post/posts_get_all_api/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error("Không thể tải bài viết");
        const allPosts = await response.json();
        const myPosts = allPosts.filter((p) => p.author?.id === user.id);
        setPosts(myPosts);

        // Set liked posts
        const likedIds = myPosts.filter((p) => p.is_liked).map((p) => p.id);
        setLikedPosts(likedIds);
      } catch (err) {
        console.error("❌ Lỗi khi fetch posts:", err);
        setError("Không thể tải bài viết");
      } finally {
        setLoading(false);
      }
    };

    fetchMyPosts();
  }, [user]);

  // Xử lý like / unlike
  const handleLike = async (postId) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Bạn cần đăng nhập để thích bài viết này!");
      return;
    }

    try {
      const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(/\/$/, "");
      const res = await axios.post(
        `${urlBackend}/api/post/like/`,
        { post_id: postId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const action = res.data.action;

      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
              ...p,
              likes_count:
                action === "liked" ? p.likes_count + 1 : p.likes_count - 1,
            }
            : p
        )
      );

      setLikedPosts((prev) =>
        action === "liked"
          ? [...prev, postId]
          : prev.filter((id) => id !== postId)
      );

      toast(
        action === "liked"
          ? "❤️ Bạn đã thích bài viết!"
          : "💔 Bạn đã bỏ thích bài viết!"
      );
    } catch (err) {
      console.error("Lỗi khi like:", err);
      toast.error("Có lỗi xảy ra khi thích bài viết!");
    }
  };

  if (loading)
    return (
      <div className="posts-container">
        <div className="loading-state">
          <p>Đang tải bài viết...</p>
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

  if (posts.length === 0)
    return (
      <div className="posts-container">
        <div className="empty-state">
          <p>Bạn chưa có bài viết nào</p>
        </div>
      </div>
    );

  const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(/\/$/, "");

  return (
    <>

      <div className="posts-container">
        {posts.map((post) => {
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
                    onClick={() => handleLike(post.id)}
                  >
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill={likedPosts.includes(post.id) ? "#ff6347" : "none"}
                      stroke="#ff6347"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="heart-icon"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>

                  <button className="action-button">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="comment-icon"
                    >
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                  </button>

                  <button className="action-button">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="comment-icon"
                    >
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Post Stats */}
              <div className="post-stats">
                <div className="likes-count">
                  {post.likes_count || 0} lượt thích
                </div>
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
