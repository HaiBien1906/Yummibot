import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Users,
  FileText,
  Tags,
  BarChart3,
  Image,
  Menu,
  X,
  LogOut,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./AdminLayout.css";

const MENU_ITEMS = [
  { id: "users", label: "Quản lý Người dùng", icon: Users },
  { id: "posts", label: "Quản lý Bài viết", icon: FileText },
  { id: "tags", label: "Quản lý Tag", icon: Tags },
  { id: "analytics", label: "Thống kê", icon: BarChart3 },
  { id: "slider", label: "Quản lý Slide", icon: Image },
];

const AdminLayout = ({ children, activePage, onPageChange }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const navigate = useNavigate();

  const urlBackend = import.meta.env.VITE_URL_BACKEND?.trim().replace(
    /\/?$/,
    "/"
  );

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("accessToken");
      const username = localStorage.getItem("username");
      if (!token || !username) return;

      try {
        const res = await axios.get(
          `${urlBackend}api/user/profile_user_get_username_api/${username}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setAdminUser({
          username: res.data.username || username,
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          profile: res.data.profile || {},
        });
      } catch (error) {
        console.error("Lỗi fetch admin profile:", error);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("username");
    localStorage.removeItem("is_staff");
    navigate("/admin/login", { replace: true });
  };

  const displayName =
    adminUser?.last_name && adminUser?.first_name
      ? `${adminUser.last_name} ${adminUser.first_name}`
      : adminUser?.username || "";

  return (
    <div className="admin-container">
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          {sidebarOpen && <h1 className="sidebar-title">YummiBot Admin</h1>}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="sidebar-toggle-btn"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="footer-btn profile">
            <Users size={20} />
            {sidebarOpen && <span>{displayName}</span>}
          </div>

          <button className="footer-btn logout" onClick={handleLogout}>
            <LogOut size={20} />
            {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
