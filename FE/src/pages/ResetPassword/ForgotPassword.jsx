import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ResetPassword.css";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const urlBackend = import.meta.env.VITE_URL_BACKEND?.trim().replace(
    /\/?$/,
    "/"
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${urlBackend}api/auth/password-reset/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Đã gửi email đặt lại mật khẩu!");
        navigate("/");
      } else {
        alert(data.error || "Có lỗi xảy ra!");
      }
    } catch (err) {
      alert("Lỗi kết nối đến server!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <p className="auth-eyebrow">Khôi phục mật khẩu</p>
          <h1>Quên mật khẩu</h1>
          <p className="auth-subtitle">
            Nhập email của bạn để nhận liên kết đặt lại mật khẩu.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Đang gửi..." : "Gửi liên kết reset"}
          </button>
        </form>

        <div className="auth-footer">
          <button
            type="button"
            className="auth-ghost-btn"
            onClick={() => navigate("/")}
          >
            Quay lại
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
