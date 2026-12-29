import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import "./PersonalLayout.css";
import {
  FileTextIcon,
  BookMarkedIcon,
  UserIcon,
} from "../../components/Icons/Icons";

export default function PersonalLayout({ user }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname.includes(path);

  useEffect(() => {
    if (
      location.pathname === "/personal" ||
      location.pathname === "/personal/"
    ) {
      navigate("/personal/my-posts", { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <div className="personal-page">
      <div className="personal-container">
        <div className="personal-content">
          <div className="sidebar">
            <div className="sidebar-card">
              <div className="sidebar-header">
                <h2 className="user-name">{user?.username}</h2>
              </div>

              <nav className="sidebar-nav">
                <button
                  onClick={() => navigate("/personal/my-posts")}
                  className={`nav-button ${
                    isActive("/personal/my-posts") ? "active" : ""
                  }`}
                >
                  <div className="nav-left">
                    <FileTextIcon />
                    <span>Bài viết của tôi</span>
                  </div>
                </button>

                <button
                  onClick={() => navigate("/personal/my-favorites")}
                  className={`nav-button ${
                    isActive("/personal/my-favorites") ? "active" : ""
                  }`}
                >
                  <div className="nav-left">
                    <BookMarkedIcon />
                    <span>Bài viết yêu thích</span>
                  </div>
                </button>

                <button
                  onClick={() => navigate("/personal/profile")}
                  className={`nav-button ${
                    isActive("/personal/profile") ? "active" : ""
                  }`}
                >
                  <div className="nav-left">
                    <UserIcon />
                    <span>Hồ sơ cá nhân</span>
                  </div>
                </button>
              </nav>
            </div>
          </div>

          <div className="main-content">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
