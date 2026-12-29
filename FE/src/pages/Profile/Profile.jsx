import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./Profile.css";

function Profile({ user, setUser }) {
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [birthday, setBirthday] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const fileInputRef = useRef(null);

  const username = localStorage.getItem("username");
  const token = localStorage.getItem("accessToken");

  const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(/\/?$/, "/");

  const fetchUser = async () => {
    try {
      const res = await axios.get(
        `${urlBackend}api/user/profile_user_get_username_api/${username}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = res.data;
      setFirstName(data.first_name || "");
      setLastName(data.last_name || "");
      setEmail(data.email || "");
      setBirthday(data.profile?.birthday || "");
      setAddress(data.profile?.address || "");
      setPhone(data.profile?.phone_number || "");

      const avatarUrl = data.profile?.avatar
        ? `${urlBackend}${data.profile.avatar}`
        : "https://cdn-icons-png.flaticon.com/512/149/149071.png";

      setPreview(avatarUrl);
      return data;
    } catch (err) {
      console.error("❌ Lỗi fetch user:", err.response?.data || err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [username]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("last_name", lastName);
      formData.append("email", email);
      formData.append("profile.birthday", birthday);
      formData.append("profile.address", address);
      formData.append("profile.phone_number", phone);

      if (avatarFile) {
        formData.append("profile.avatar", avatarFile);
      }

      await axios.put(
        `${urlBackend}api/user/update_profile_user_by_username_api/${username}/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("✅ Cập nhật thành công!");
      setIsEditing(false);
      setAvatarFile(null);

      const updatedUser = await fetchUser();
      if (setUser && typeof setUser === "function") {
        setUser(updatedUser);
      } else {
        console.warn("⚠️ setUser không được truyền vào Profile");
      }
    } catch (err) {
      console.error("❌ Lỗi cập nhật:", err.response?.data || err);
      alert("Cập nhật thất bại!");
    }
  };

  if (!user) return <p>Đang tải dữ liệu...</p>;

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        <div className="profile-card">
          {/* Header */}
          <div className="profile-header">
            <h2 className="profile-title">Thông Tin Cá Nhân</h2>
          </div>

          {/* Content */}
          <div className="profile-content">
            {/* Avatar Section */}
            <div className="avatar-section">
              <img
                src={
                  preview ||
                  "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt="avatar"
                className="avatar"
              />
              {isEditing && (
                <>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    ref={fileInputRef}
                    style={{ display: "none" }}
                  />
                  <button
                    type="button"
                    className="upload-avatar-btn"
                    onClick={() => fileInputRef.current.click()}
                  >
                    Chọn ảnh đại diện
                  </button>
                </>
              )}
            </div>

            {/* Info Section */}
            <div className="info-section">
              {[
                ["Họ", lastName, setLastName, "text"],
                ["Tên", firstName, setFirstName, "text"],
                ["Email", email, setEmail, "email"],
                ["Số điện thoại", phone, setPhone, "text"],
                ["Địa chỉ", address, setAddress, "text"],
                ["Ngày sinh", birthday, setBirthday, "date"],
              ].map(([label, value, setter, type]) => (
                <div className="field" key={label}>
                  <label>{label}</label>
                  <span className="field-separator">:</span>
                  {isEditing ? (
                    <input
                      type={type}
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                    />
                  ) : (
                    <span>{value || "Chưa cập nhật"}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="actions">
            {isEditing ? (
              <>
                <button
                  className="cancel-btn"
                  onClick={() => setIsEditing(false)}
                >
                  Hủy
                </button>
                <button className="save-btn" onClick={handleSave}>
                  Lưu
                </button>
              </>
            ) : (
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                Sửa hồ sơ
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
