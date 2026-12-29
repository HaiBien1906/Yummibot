import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  User,
  LogOut,
  Menu,
  X,
  Heart,
  MessageCircle,
  Bell,
  KeyRound,
} from "lucide-react";
import { assets } from "../../assets/assets";
import { formatVietnamTime } from "../../utils/dateTime";
import CreatePostPopup from "../CreatePostPopup/CreatePostPopup";
import "./NavBar.css";

const NavBar = ({ setShowLogin, user, setUser }) => {
  const location = useLocation();
  const wsRef = useRef(null);

  const [menu, setMenu] = useState("home");
  const [openDropdown, setOpenDropdown] = useState(false);
  const [openNotification, setOpenNotification] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [hasUnread, setHasUnread] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const urlBackend = import.meta.env.VITE_URL_BACKEND.trim().replace(
    /\/?$/,
    "/"
  );

  // Auto update active menu based on URL
  useEffect(() => {
    const path = location.pathname;
    if (path === "/") setMenu("home");
    else if (path.startsWith("/recipes")) setMenu("recipes");
    else if (path.startsWith("/post")) setMenu("post");
    else if (path.startsWith("/search")) setMenu("search");
    else setMenu("");
  }, [location.pathname]);

  // Fetch user avatar
  useEffect(() => {
    const fetchAvatar = async () => {
      const username = localStorage.getItem("username");
      const token = localStorage.getItem("accessToken");
      if (!username || !token) return;

      try {
        const res = await axios.get(
          `${urlBackend}api/user/profile_user_get_username_api/${username}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data?.profile?.avatar) {
          const avatarPath = res.data.profile.avatar;
          const fullUrl = avatarPath.startsWith("http")
            ? avatarPath
            : `${urlBackend}${avatarPath}`;
          setAvatarUrl(fullUrl);

          setUser((prev) => ({
            ...prev,
            profile: res.data.profile,
            username: res.data.username || username,
            first_name: res.data.first_name || "",
            last_name: res.data.last_name || "",
          }));
        }
      } catch (error) {
        console.error("❌ Lỗi lấy avatar:", error);
        if (error.response?.status === 401) handleLogout();
      }
    };

    if (user?.username) fetchAvatar();
  }, [user?.username]);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setNotifications([]);
        setHasUnread(false);
        return;
      }

      try {
        const res = await axios.get(`${urlBackend}api/post/notifications/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = Array.isArray(res.data) ? res.data : [];

        const formatted = data.map((notif) => ({
          ...notif,
          time_display: formatVietnamTime(
            notif.time || notif.created_at || new Date().toISOString(),
            "full"
          ),
        }));

        setNotifications(formatted);
        setHasUnread(formatted.some((n) => !n.is_read));
      } catch (error) {
        console.error("❌ Lỗi lấy thông báo:", error);
        setNotifications([]);
        setHasUnread(false);
      }
    };

    if (user) fetchNotifications();
    else {
      setNotifications([]);
      setHasUnread(false);
    }
  }, [user]);

  // WebSocket for real-time notifications
  useEffect(() => {
    const username = localStorage.getItem("username");
    if (!username) return;

    const wsUrl = `${urlBackend.replace(
      "http",
      "ws"
    )}ws/notifications/${username}/`;
    const socket = new WebSocket(wsUrl);
    wsRef.current = socket;

    socket.onopen = () => console.log("✅ WebSocket connected");

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      toast.success(data.message || "Bạn có thông báo mới!");

      setNotifications((prev) => [
        {
          id: data.id || Date.now(),
          sender: data.sender || "Người dùng",
          sender_avatar: data.sender_avatar || null,
          message: data.message || "vừa thích bài viết của bạn!",
          post_title: data.post_title || "",
          type: data.type || "like",
          is_read: false,
          time: "Vừa xong",
          time_display: formatVietnamTime(new Date(), "full"),
        },
        ...prev,
      ]);
      setHasUnread(true);
    };

    socket.onclose = () => console.log("⚠️ WebSocket disconnected");

    return () => {
      if (wsRef.current) wsRef.current.close();
      wsRef.current = null;
    };
  }, []);

  // Update avatar when user changes
  useEffect(() => {
    if (user?.profile?.avatar) {
      const avatarPath = user.profile.avatar;
      const fullUrl = avatarPath.startsWith("http")
        ? avatarPath
        : `${urlBackend}${avatarPath}`;
      setAvatarUrl(fullUrl);
    }
  }, [user?.profile?.avatar]);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setOpenDropdown(false);
    setOpenNotification(false);
    setAvatarUrl(null);
    setIsMobileMenuOpen(false);
    if (wsRef.current) wsRef.current.close();
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const handleNotificationClick = () => {
    setOpenNotification(!openNotification);
    setOpenDropdown(false);
    if (!openNotification) setHasUnread(false);
  };

  const handleCreatePostClick = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để tạo bài viết");
      setShowLogin(true);
      return;
    }
    setShowCreatePost(true);
    setOpenDropdown(false);
    setOpenNotification(false);
    setIsMobileMenuOpen(false);
  };

  const handleMarkRead = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Vui lòng đăng nhập để thực hiện thao tác này");
      return;
    }

    try {
      await axios.post(
        `${urlBackend}api/post/notifications/mark-all-read/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setHasUnread(false);
      toast.success("Đã đánh dấu tất cả thông báo là đã đọc");
    } catch (error) {
      console.error("❌ Lỗi đánh dấu đã đọc thông báo:", error);
      if (error.response?.status === 401) {
        toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại");
        handleLogout();
      } else {
        toast.error("Không thể đánh dấu đã đọc thông báo. Vui lòng thử lại");
      }
    }
  };

  const handlePostCreated = () => {
    toast.success("Bài viết đã được tạo thành công!");
    setTimeout(() => window.location.reload(), 1000);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    scrollToTop();
  };

  const displayAvatar =
    avatarUrl ||
    (user?.profile?.avatar
      ? `${urlBackend}${user.profile.avatar}`
      : "https://cdn-icons-png.flaticon.com/512/149/149071.png");

  const displayName =
    user?.last_name && user?.first_name
      ? `${user.last_name} ${user.first_name}`
      : user?.username || "";

  const getNotificationAvatar = (notif) => {
    if (!notif.sender_avatar)
      return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    return notif.sender_avatar.startsWith("http")
      ? notif.sender_avatar
      : `${urlBackend}${notif.sender_avatar}`;
  };

  return (
    <>
      <CreatePostPopup
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        user={user}
        onPostCreated={handlePostCreated}
      />

      <div className="navbar">
        <Link to="/" onClick={scrollToTop}>
          <img src={assets.logo} alt="logo" className="logo" />
        </Link>

        {/* Desktop Menu */}
        <ul className="navbar-menu desktop-menu">
          <Link
            to="/"
            onClick={scrollToTop}
            className={menu === "home" ? "active" : ""}
          >
            Trang Chủ
          </Link>
          <Link
            to="/recipes"
            onClick={scrollToTop}
            className={menu === "recipes" ? "active" : ""}
          >
            Công Thức
          </Link>
          <Link
            to="/post"
            onClick={scrollToTop}
            className={menu === "post" ? "active" : ""}
          >
            Bài Viết
          </Link>
          <Link
            to="/search"
            onClick={scrollToTop}
            className={menu === "search" ? "active" : ""}
          >
            Tìm Kiếm
          </Link>
          <a
            href="#footer"
            onClick={() => setMenu("contact")}
            className={menu === "contact" ? "active" : ""}
          >
            Liên Hệ
          </a>
        </ul>

        <div className="navbar-right">
          {/* Notification Icon */}
          <div className="navbar-search-icon notification-container desktop-only">
            <Bell
              size={24}
              onClick={handleNotificationClick}
              className="nav-bell"
              style={{ cursor: "pointer" }}
            />
            {hasUnread && <div className="dot"></div>}

            {openNotification && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h3>Thông báo</h3>
                  <button className="mark-read-btn" onClick={handleMarkRead}>
                    Đánh dấu đã đọc
                  </button>
                </div>
                <div className="notification-list">
                  {notifications.length === 0 ? (
                    <div className="no-notifications">
                      <p>Không có thông báo mới</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`notification-item ${
                          !notif.is_read ? "unread" : ""
                        }`}
                      >
                        <div className="notif-avatar-container">
                          <img
                            src={getNotificationAvatar(notif)}
                            alt={notif.sender}
                            className="notif-avatar"
                            onError={(e) => {
                              e.target.src =
                                "https://cdn-icons-png.flaticon.com/512/149/149071.png";
                            }}
                          />
                          <div className={`notif-icon ${notif.type}`}>
                            {notif.type === "like" ? (
                              <Heart size={16} fill="currentColor" />
                            ) : (
                              <MessageCircle size={16} fill="currentColor" />
                            )}
                          </div>
                        </div>
                        <div className="notif-content">
                          <p>
                            <span className="notif-username">
                              {notif.sender}
                            </span>{" "}
                            {notif.message}
                            {notif.post_title && (
                              <span className="notif-post-title">
                                {" "}
                                "{notif.post_title}"
                              </span>
                            )}
                          </p>
                          <span className="notif-time">
                            {notif.time_display}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Menu or Sign In */}
          {!user ? (
            <button onClick={() => setShowLogin(true)} className="desktop-only">
              Đăng nhập
            </button>
          ) : (
            <div className="navbar-user desktop-only">
              <div
                className="user-info-container"
                onClick={() => {
                  setOpenDropdown(!openDropdown);
                  setOpenNotification(false);
                }}
              >
                <div className="avatar">
                  <img
                    src={displayAvatar}
                    alt="avatar"
                    className="avatar-img"
                  />
                </div>
                <div className="user-text-info">
                  <div className="user-username">{user?.username}</div>
                  <div className="user-fullname">{displayName}</div>
                </div>
              </div>

              {openDropdown && (
                <ul className="user-dropdown">
                  <li>
                    <Link to="/personal" onClick={() => setOpenDropdown(false)}>
                      <User className="dropdown-icon" size={18} />
                      <span>Trang cá nhân</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/forgot-password"
                      onClick={() => setOpenDropdown(false)}
                    >
                      <KeyRound className="dropdown-icon" size={18} />
                      <span>Đặt lại mật khẩu</span>
                    </Link>
                  </li>
                  <li>
                    <button onClick={handleLogout}>
                      <LogOut className="dropdown-icon" size={18} />
                      <span>Đăng xuất</span>
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            className="hamburger-menu"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`mobile-menu-overlay ${isMobileMenuOpen ? "active" : ""}`}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <div className="mobile-menu" onClick={(e) => e.stopPropagation()}>
          <div className="mobile-menu-header">
            <h3>Menu</h3>
            <button
              className="close-mobile-menu"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X size={24} />
            </button>
          </div>

          {user && (
            <div className="mobile-user-info">
              <img src={displayAvatar} alt="avatar" className="mobile-avatar" />
              <div>
                <div className="mobile-username">{user?.username}</div>
                <div className="mobile-fullname">{displayName}</div>
              </div>
            </div>
          )}

          <ul className="mobile-menu-list">
            <li>
              <Link to="/" onClick={closeMobileMenu}>
                Trang Chủ
              </Link>
            </li>
            <li>
              <Link to="/recipes" onClick={closeMobileMenu}>
                Công Thức
              </Link>
            </li>
            <li>
              <Link to="/post" onClick={closeMobileMenu}>
                Bài Viết
              </Link>
            </li>
            <li>
              <Link to="/search" onClick={closeMobileMenu}>
                Tìm Kiếm
              </Link>
            </li>
            <li>
              <a href="#footer" onClick={closeMobileMenu}>
                Liên Hệ
              </a>
            </li>

            {user && (
              <>
                <li className="menu-divider"></li>
                <li>
                  <button
                    onClick={handleCreatePostClick}
                    className="mobile-menu-btn"
                  >
                    Tạo bài viết
                  </button>
                </li>
                <li>
                  <Link
                    to="/personal"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Trang cá nhân
                  </Link>
                </li>
                <li>
                  <Link
                    to="/forgot-password"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Đặt lại mật khẩu
                  </Link>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="mobile-menu-btn logout"
                  >
                    Đăng xuất
                  </button>
                </li>
              </>
            )}

            {!user && (
              <>
                <li className="menu-divider"></li>
                <li>
                  <button
                    onClick={() => {
                      setShowLogin(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="mobile-menu-btn primary"
                  >
                    Đăng nhập
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </>
  );
};

export default NavBar;
