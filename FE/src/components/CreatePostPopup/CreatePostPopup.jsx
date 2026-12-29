import React, { useState, useEffect } from "react";
import "./CreatePostPopup.css";
import axios from "axios";
import toast from "react-hot-toast";

const CreatePostPopup = ({ isOpen, onClose, user, onPostCreated }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedTag, setSelectedTag] = useState(""); // ✅ chỉ 1 tag
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [availableTags, setAvailableTags] = useState([]);
  const [isLoadingTags, setIsLoadingTags] = useState(false);

  const urlBackend = import.meta.env.VITE_URL_BACKEND.trim().replace(/\/?$/, "/");

  // 🏷️ Lấy danh sách tag khi popup mở
  useEffect(() => {
    const fetchTags = async () => {
      if (!isOpen) return;
      setIsLoadingTags(true);
      try {
        const response = await axios.get(`${urlBackend}api/post/tags_get_all_api/`);
        setAvailableTags(response.data || []);
      } catch (error) {
        console.error("❌ Lỗi lấy danh sách tags:", error);
        toast.error("Không thể tải danh sách tag");
      } finally {
        setIsLoadingTags(false);
      }
    };
    fetchTags();
  }, [isOpen]);

  // 🖼️ Xử lý chọn ảnh
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Vui lòng chọn file ảnh hợp lệ");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Kích thước ảnh không được vượt quá 5MB");
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // 🗑️ Xóa ảnh
  const handleRemoveImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(null);
    setImagePreview(null);
  };

  // 📨 Gửi form tạo bài viết
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) return toast.error("Vui lòng nhập tiêu đề");
    if (!content.trim()) return toast.error("Vui lòng nhập nội dung");
    if (title.length < 5) return toast.error("Tiêu đề phải có ít nhất 5 ký tự");
    if (content.length < 10) return toast.error("Nội dung phải có ít nhất 10 ký tự");

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Vui lòng đăng nhập lại");
        return;
      }

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("content", content.trim());

      // ✅ Gửi ID tag, không phải tên
      if (selectedTag) formData.append("tag", selectedTag);

      if (image) formData.append("images", image);

      const response = await axios.post(`${urlBackend}api/post/create/`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Tạo bài viết thành công! 🎉");
      handleClose();
      if (onPostCreated) onPostCreated(response.data);
      else setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("❌ Lỗi tạo bài viết:", error);
      if (error.response?.status === 401)
        toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại");
      else if (error.response?.status === 400)
        toast.error(error.response?.data?.message || "Dữ liệu không hợp lệ");
      else toast.error("Có lỗi xảy ra khi tạo bài viết. Vui lòng thử lại");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ❌ Reset popup
  const handleClose = () => {
    setTitle("");
    setContent("");
    setImage(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    setSelectedTag("");
    onClose();
  };

  const titleCount = title.length;
  const contentCount = content.length;

  if (!isOpen) return null;

  return (
    <div className="create-post-overlay" onClick={handleClose}>
      <div className="create-post-popup" onClick={(e) => e.stopPropagation()}>
        <div className="popup-header">
          <h2>Tạo bài viết mới</h2>
          <button className="close-btn" onClick={handleClose} type="button">
            ✕
          </button>
        </div>

        {/* 🧍 Thông tin người dùng */}
        <div className="popup-user-info">
          <img
            src={
              user?.profile?.avatar
                ? `${urlBackend}${user.profile.avatar}`
                : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
            }
            alt="avatar"
            className="user-avatar-small"
          />
          <span className="user-name">
            {user?.last_name && user?.first_name
              ? `${user.last_name} ${user.first_name}`
              : user?.username || "Người dùng"}
          </span>
        </div>

        {/* 📝 Form */}
        <form onSubmit={handleSubmit} className="create-post-form">
          <div className="input-group">
            <input
              type="text"
              placeholder="Tiêu đề bài viết..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="post-title-input"
              maxLength={200}
            />
            <span className="char-count">{titleCount}/200</span>
          </div>

          <div className="input-group">
            <textarea
              placeholder="Bạn đang nghĩ gì?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="post-content-input"
              rows={8}
              maxLength={5000}
            />
            <span className="char-count">{contentCount}/5000</span>
          </div>

          {/* 🏷️ Chọn 1 tag */}
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="post-category-select"
          >
            <option value="">Chọn tag cho bài viết</option>
            {isLoadingTags ? (
              <option disabled>Đang tải tag...</option>
            ) : (
              availableTags.map((tag) => (
                <option key={tag.id} value={tag.id}> {/* ✅ Gửi ID tag */}
                  {tag.name}
                </option>
              ))
            )}
          </select>

          {/* Ảnh preview */}
          {imagePreview && (
            <div className="image-preview-container">
              <img src={imagePreview} alt="preview" className="image-preview" />
              <button
                type="button"
                className="remove-image-btn"
                onClick={handleRemoveImage}
              >
                ×
              </button>
            </div>
          )}

          {/* Action */}
          <div className="popup-actions">
            <label className="add-image-btn">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 .9 2H19c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
              </svg>
              <span>Thêm ảnh</span>
              <input type="file" accept="image/*" onChange={handleImageChange} hidden />
            </label>

            <button type="submit" className="submit-post-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="spinner"></span> Đang đăng...
                </>
              ) : (
                "Đăng bài"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostPopup;
