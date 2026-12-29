import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ResetPassword.css";

const ResetPassword = () => {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const urlBackend = import.meta.env.VITE_URL_BACKEND?.trim().replace(
    /\/?$/,
    "/"
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Mật khẩu không khớp!");
      return;
    }

    if (password.length < 6) {
      alert("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${urlBackend}api/auth/password-reset-confirm/${uid}/${token}/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            new_password: password,
            confirm_password: confirmPassword,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.");
        navigate("/");
      } else {
        const errorMsg =
          data.error ||
          data.detail ||
          "Link reset đã hết hạn hoặc không hợp lệ!";
        alert(errorMsg);
      }
    } catch (error) {
      alert("Có lỗi xảy ra! Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <p className="auth-eyebrow">Khôi phục mật khẩu</p>
          <h1>Đặt lại mật khẩu</h1>
          <p className="auth-subtitle">
            Tạo mật khẩu mới để đăng nhập an toàn hơn.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="new-password">Mật khẩu mới</label>
          <input
            id="new-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <label htmlFor="confirm-password">Xác nhận mật khẩu</label>
          <input
            id="confirm-password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
          </button>
        </form>

        <div className="auth-footer">
          <button
            type="button"
            className="auth-ghost-btn"
            onClick={() => navigate("/")}
          >
            Quay lại đăng nhập
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
