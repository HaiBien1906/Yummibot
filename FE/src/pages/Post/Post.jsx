import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Post.css";
import toast from "react-hot-toast";
import PostPopup from "../../components/PostPopup/PostPopup";
import CreatePostPopup from "../../components/CreatePostPopup/CreatePostPopup";
import { assets } from "../../assets/assets";
import {
  Lock,
  Heart,
  MessageCircle,
  Send,
  Filter,
  X,
  Check,
} from "lucide-react";

const Post = ({ category, setCategory, setShowLogin, user }) => {
  const [internalCategory, setInternalCategory] = useState(category || "All");
  const [menuList, setMenuList] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [likedPosts, setLikedPosts] = useState([]);
  const [selectedTimeFilter, setSelectedTimeFilter] = useState("Mới nhất");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  const [showPostPopup, setShowPostPopup] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const [showCreatePost, setShowCreatePost] = useState(false);

  const urlBackend = import.meta.env.VITE_URL_BACKEND;
  const username = localStorage.getItem("username");
  const token = localStorage.getItem("accessToken");
  const isLoggedIn = Boolean(username && token);

  const timeFilters = ["Mới nhất", "Hôm nay", "Tuần này", "Tháng này"];

  // 🔹 API endpoints theo filter
  const getPostsApiUrl = () => {
    switch (selectedTimeFilter) {
      case "Hôm nay":
        return `${urlBackend}api/post/posts_get_all_with_post_today_api/`;
      case "Tuần này":
        return `${urlBackend}api/post/posts_get_all_this_week_api/`;
      case "Tháng này":
        return `${urlBackend}api/post/posts_get_all_this_month_api/`;
      case "Mới nhất":
        return `${urlBackend}api/post/posts_get_all_with_post_new_api/`;
      default:
        // API gốc - khi chưa chọn filter
        return `${urlBackend}api/post/posts_get_all_with_user_api/`;
    }
  };

  // 🔹 Lấy danh sách tags
  useEffect(() => {
    if (!isLoggedIn) return;
    axios
      .get(`${urlBackend}api/post/tags_get_all_api/`)
      .then((res) => setMenuList(res.data))
      .catch((err) => console.error("Lỗi tải tags:", err));
  }, [urlBackend, isLoggedIn]);

  // 🔹 Lấy danh sách posts theo filter được chọn
  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const apiUrl = getPostsApiUrl();

    axios
      .get(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setPosts(res.data);
        const likedIds = res.data.filter((p) => p.is_liked).map((p) => p.id);
        setLikedPosts(likedIds);
      })
      .catch((err) => console.error("Lỗi tải posts:", err))
      .finally(() => setLoading(false));
  }, [urlBackend, isLoggedIn, token, selectedTimeFilter]);

  // 🔹 Xử lý like / unlike
  const handleLike = async (postId) => {
    try {
      if (!token) {
        toast.error("Bạn cần đăng nhập để thích bài viết này!");
        return;
      }

      const res = await axios.post(
        `${urlBackend}api/post/like/`,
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

  // 🔹 Xử lý mở post popup
  const handleCommentClick = (post) => {
    setSelectedPost({
      id: post.id,
      image:
        post.images_data?.length > 0
          ? `${urlBackend}${post.images_data[0].image}`
          : "https://via.placeholder.com/600x800",
      username: post.author.username,
      userAvatar: post.author.profile.avatar
        ? `${urlBackend}${post.author.profile.avatar}`
        : `https://ui-avatars.com/api/?name=${post.author.username}&background=random`,
      title: post.title,
      content: post.content,
      likes_count: post.likes_count,
      created_at: post.created_at,
      comments: post.comments,
    });
    setShowPostPopup(true);
  };

  // 🔹 Xử lý tạo bài viết mới
  const handleCreatePostClick = () => {
    if (!isLoggedIn) {
      toast.error("Vui lòng đăng nhập để tạo bài viết");
      setShowLogin(true);
      return;
    }
    setShowCreatePost(true);
  };

  // 🔹 Xử lý sau khi tạo bài viết thành công
  const handlePostCreated = () => {
    toast.success("Bài viết đã được tạo thành công!");
    // Reload posts
    setLoading(true);
    const apiUrl = getPostsApiUrl();
    axios
      .get(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setPosts(res.data);
        const likedIds = res.data.filter((p) => p.is_liked).map((p) => p.id);
        setLikedPosts(likedIds);
      })
      .catch((err) => console.error("Lỗi tải posts:", err))
      .finally(() => setLoading(false));
  };

  // 🔹 Lọc bài viết theo tag
  const filteredPosts =
    internalCategory === "All"
      ? posts
      : posts.filter((post) => post.tag && post.tag.id === internalCategory);

  // 🔹 Tính thống kê
  const totalPosts = posts.length;

  if (!isLoggedIn) {
    return (
      <div className="post-login-required">
        <div className="login-required-card">
          <Lock size={80} strokeWidth={1.5} />
          <h2>Vui lòng đăng nhập</h2>
          <p>Bạn cần đăng nhập để xem và tương tác với các bài viết</p>
          <button
            className="login-required-btn"
            onClick={() => setShowLogin && setShowLogin(true)}
          >
            Đăng nhập ngay
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <p className="loading-text">Đang tải dữ liệu...</p>;

  return (
    <>

      <div className="container">
        <div className="wrapper">
          {/* Sidebar */}
          <aside className="sidebar">
            {/* Categories */}
            <div className="sidebar-card">
              <h2 className="sidebar-title">Danh Mục</h2>
              <div className="category-list">
                <button
                  className={`category-item ${internalCategory === "All" ? "active" : ""
                    }`}
                  onClick={() => {
                    setInternalCategory("All");
                    if (setCategory) setCategory("All");
                  }}
                >
                  <div className="category-left">
                    <span className="category-name">Tất Cả</span>
                  </div>
                  <span className="category-count">{totalPosts}</span>
                </button>

                {menuList.map((item) => {
                  const categoryPosts = posts.filter(
                    (p) => p.tag && p.tag.id === item.id
                  ).length;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        const newCategory =
                          internalCategory === item.id ? "All" : item.id;
                        setInternalCategory(newCategory);
                        if (setCategory) setCategory(newCategory);
                      }}
                      className={`category-item ${internalCategory === item.id ? "active" : ""
                        }`}
                    >
                      <div className="category-left">
                        <img
                          src={`${urlBackend}${item.image_cate}`}
                          alt={item.name}
                          className="category-icon-img"
                        />
                        <span className="category-name">{item.name}</span>
                      </div>
                      <span className="category-count">{categoryPosts}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Feed */}
          <main className="main-content">
            <div className="feed-header">
              <div className="feed-header-left">
                <h1 className="feed-title">Bảng Tin</h1>
                <p className="feed-subtitle">
                  {internalCategory === "All"
                    ? "Khám phá những món ngon từ cộng đồng"
                    : menuList.find((t) => t.id === internalCategory)?.name ||
                    ""}
                </p>
              </div>

              {/* Create Post Button */}
              <div className="create-post-container">
                <button
                  className="create-post-button"
                  onClick={handleCreatePostClick}
                  title="Tạo bài viết mới"
                >
                  <img src={assets.add_icon} alt="create post" />
                  <span>Thêm bài viết</span>
                </button>
              </div>

              {/* Filter Dropdown Button */}
              <div className="filter-dropdown-container">
                <button
                  className="filter-button"
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                >
                  <Filter size={20} />
                  <span>Lọc</span>
                </button>

                {showFilterDropdown && (
                  <div className="filter-dropdown">
                    <div className="filter-dropdown-header">
                      <h3>Lọc theo thời gian</h3>
                      <button
                        className="filter-close-btn"
                        onClick={() => setShowFilterDropdown(false)}
                      >
                        <X size={20} />
                      </button>
                    </div>
                    {timeFilters.map((filter, index) => (
                      <button
                        key={index}
                        className={`filter-dropdown-item ${selectedTimeFilter === filter ? "active" : ""
                          }`}
                        onClick={() => {
                          setSelectedTimeFilter(filter);
                          setShowFilterDropdown(false);
                        }}
                      >
                        {filter}
                        {selectedTimeFilter === filter && (
                          <Check size={16} strokeWidth={3} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {filteredPosts.map((post) => (
              <article key={post.id} className="post-card">
                {/* Post Header */}
                <div className="post-header">
                  <div className="author-info">
                    <img
                      src={
                        post.author.profile.avatar
                          ? `${urlBackend}${post.author.profile.avatar}`
                          : `https://ui-avatars.com/api/?name=${post.author.username}&background=random`
                      }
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
                            <span className="category-tag">
                              {post.tag.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Post Image */}
                {post.images_data?.length > 0 && (
                  <img
                    src={`${urlBackend}${post.images_data[0].image}`}
                    alt={post.title}
                    className="post-image"
                  />
                )}

                {/* Post Actions */}
                <div className="post-actions">
                  <div className="action-left">
                    <button
                      className="action-button"
                      onClick={() => handleLike(post.id)}
                    >
                      <Heart
                        size={24}
                        fill={likedPosts.includes(post.id) ? "#ff6347" : "none"}
                        stroke="#ff6347"
                        strokeWidth={2}
                        className="heart-icon"
                      />
                    </button>

                    <button
                      className="action-button"
                      onClick={() => handleCommentClick(post)}
                    >
                      <MessageCircle
                        size={24}
                        strokeWidth={2}
                        className="comment-icon"
                      />
                    </button>

                    <button className="action-button">
                      <Send
                        size={24}
                        strokeWidth={2}
                        className="comment-icon"
                      />
                    </button>
                  </div>
                </div>

                {/* Post Stats */}
                <div className="post-stats">
                  <div className="likes-count">
                    {post.likes_count} lượt thích
                  </div>
                </div>

                {/* Post Caption */}
                <div className="post-caption">
                  <span className="caption-author">{post.author.username}</span>{" "}
                  {post.title}: {post.content}
                </div>

                {/* Comments Preview */}
                {post.comments?.length > 0 && (
                  <button
                    className="view-comments"
                    onClick={() => handleCommentClick(post)}
                  >
                    Xem tất cả {post.comments.length} bình luận
                  </button>
                )}
              </article>
            ))}

            {filteredPosts.length === 0 && (
              <div className="no-posts">
                <p>Không có bài viết nào trong danh mục này</p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Create Post Popup */}
      <CreatePostPopup
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        user={user}
        onPostCreated={handlePostCreated}
      />

      {/* Post Popup */}
      <PostPopup
        show={showPostPopup}
        onClose={() => setShowPostPopup(false)}
        post={selectedPost}
      />
    </>
  );
};

export default Post;
