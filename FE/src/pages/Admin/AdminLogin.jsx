import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import "./AdminLogin.css";

const AdminLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(/\/?$/, "/");
      const res = await fetch(`${urlBackend}api/auth/admin-login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại");
        return;
      }

      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      localStorage.setItem("username", username);
      localStorage.setItem("is_staff", true);

      navigate("/admin");
    } catch (err) {
      console.error("Login error:", err);
      setError("Lỗi kết nối máy chủ");
    }
  };

  return (
    <div className="admin-login-container">
      <h2>Đăng nhập Admin</h2>

      <form onSubmit={handleLogin}>
        <div>
          <label>Tên đăng nhập</label>
          <div className="input-wrapper">
            <Mail size={18} className="input-icon" />
            <input
              type="text"
              placeholder="Nhập tên đăng nhập"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label>Mật khẩu</label>
          <div className="input-wrapper">
            <Lock size={18} className="input-icon" />
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit">Đăng nhập</button>

        {error && <p className="error">{error}</p>}
      </form>

      {/* Hero text */}
      <p>Quản lý hệ thống YummiBot dễ dàng và chuyên nghiệp</p>
    </div>
  );
};

export default AdminLogin;
