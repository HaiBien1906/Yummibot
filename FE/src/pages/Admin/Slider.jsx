import React, { useState, useEffect } from "react";
import { Plus, Edit, Trash2, X, Eye, EyeOff } from "lucide-react";
import "../../components/Admin/AdminLayout.css";

const Slider = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    order: 0,
    is_active: true,
    image_slide: null,
  });
  const [imagePreview, setImagePreview] = useState(null);

  const API_BASE_URL = "http://127.0.0.1:8000/api/slide";

  const getAuthToken = () => {
    return localStorage.getItem("accessToken") || "";
  };

  const fetchSlides = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/get_slides_all_for_admin_api/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSlides(data.sort((a, b) => a.order - b.order));
      } else {
        alert("Không thể tải danh sách slides");
      }
    } catch (error) {
      console.error("Error fetching slides:", error);
      alert("Lỗi kết nối đến server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const usedOrders = slides.map((s) => s.order);
  const maxOrder = Math.max(...usedOrders, 0);

  let availableOrders = Array.from({ length: maxOrder + 2 }, (_, i) => i + 1);

  availableOrders = availableOrders.filter(
    (o) => !usedOrders.includes(o) || (editingSlide && o === editingSlide.order)
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image_slide: file });

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async () => {
    if (!formData.title.trim()) {
      alert("Vui lòng nhập tiêu đề");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("title", formData.title);
    formDataToSend.append("order", formData.order);
    formDataToSend.append("is_active", formData.is_active);

    if (formData.image_slide) {
      formDataToSend.append("image_slide", formData.image_slide);
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/create_slide_api/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        alert("Thêm slide thành công!");
        fetchSlides();
        handleCloseModal();
      } else {
        const error = await response.json();
        alert(`Lỗi: ${JSON.stringify(error)}`);
      }
    } catch (error) {
      console.error("Error creating slide:", error);
      alert("Lỗi kết nối đến server");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!formData.title.trim()) {
      alert("Vui lòng nhập tiêu đề");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("id", editingSlide.id);
    formDataToSend.append("title", formData.title);
    formDataToSend.append("order", formData.order);
    formDataToSend.append("is_active", formData.is_active);

    if (formData.image_slide instanceof File) {
      formDataToSend.append("image_slide", formData.image_slide);
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/update_slide_api/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        alert("Cập nhật slide thành công!");
        fetchSlides();
        handleCloseModal();
      } else {
        const error = await response.json();
        alert(`Lỗi: ${JSON.stringify(error)}`);
      }
    } catch (error) {
      console.error("Error updating slide:", error);
      alert("Lỗi kết nối đến server");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (editingSlide) {
      handleUpdate();
    } else {
      handleCreate();
    }
  };

  const handleEdit = (slide) => {
    setEditingSlide(slide);
    setFormData({
      title: slide.title,
      order: slide.order,
      is_active: slide.is_active,
      image_slide: null,
    });
    setImagePreview(
      slide.image_slide ? `http://127.0.0.1:8000${slide.image_slide}` : null
    );
    setIsEditing(true);
  };

  const handleDelete = async (slideId) => {
    if (!window.confirm("Bạn có chắc muốn xóa slide này?")) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/update_slide_api/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: slideId,
          is_active: false,
        }),
      });

      if (response.ok) {
        alert("Xóa slide thành công!");
        fetchSlides();
      } else {
        alert("Không thể xóa slide");
      }
    } catch (error) {
      console.error("Error deleting slide:", error);
      alert("Lỗi kết nối đến server");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (slide) => {
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("id", slide.id);
      formDataToSend.append("is_active", !slide.is_active);

      const response = await fetch(`${API_BASE_URL}/update_slide_api/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        fetchSlides();
      } else {
        alert("Không thể cập nhật trạng thái");
      }
    } catch (error) {
      console.error("Error toggling active:", error);
      alert("Lỗi kết nối đến server");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsEditing(false);
    setEditingSlide(null);
    setFormData({
      title: "",
      order: 1,
      is_active: true,
      image_slide: null,
    });
    setImagePreview(null);
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Quản lý Slide</h2>
        <button
          onClick={() => {
            setIsEditing(true);
            setEditingSlide(null);
            setFormData({
              title: "",
              order: slides.length + 1,
              is_active: true,
              image_slide: null,
            });
            setImagePreview(null);
          }}
          className="btn btn-primary"
        >
          <Plus size={20} />
          Thêm Slide mới
        </button>
      </div>

      {loading && (
        <div className="loading-container">
          <p>Đang tải...</p>
        </div>
      )}

      <div className="slider-container">
        {slides.map((slide) => (
          <div key={slide.id} className="card shadow-lg slide-card">
            <div className="flex items-center">
              <div className="slide-image-container">
                {slide.image_slide ? (
                  <img
                    src={`http://127.0.0.1:8000${slide.image_slide}`}
                    alt={slide.title}
                  />
                ) : (
                  <span className="slide-image-icon">🖼️</span>
                )}
              </div>
              <div className="slide-content">
                <div className="slide-header items-start">
                  <div className="flex items-center gap-3">
                    <div className="slide-order-badge">{slide.order}</div>
                    <div>
                      <h3 className="text-2xl font-bold">{slide.title}</h3>
                      <p className="text-gray-600">
                        Tạo:{" "}
                        {new Date(slide.created_at).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`badge ${slide.is_active ? "success" : "gray"}`}
                  >
                    {slide.is_active ? "Đang hiển thị" : "Tạm ẩn"}
                  </span>
                </div>
                <div className="slide-actions">
                  <button
                    onClick={() => handleEdit(slide)}
                    className="btn btn-secondary"
                  >
                    <Edit size={16} />
                    Chỉnh sửa
                  </button>
                  <button
                    onClick={() => handleToggleActive(slide)}
                    className={`btn ${
                      slide.is_active ? "btn-warning" : "btn-success"
                    }`}
                  >
                    {slide.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
                    {slide.is_active ? "Ẩn" : "Hiển thị"}
                  </button>
                  <button
                    onClick={() => handleDelete(slide.id)}
                    className="btn btn-danger"
                  >
                    <Trash2 size={16} />
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isEditing && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingSlide ? "Chỉnh sửa Slide" : "Thêm Slide mới"}
              </h3>
              <button onClick={handleCloseModal} className="modal-close">
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="slide-preview">
                <div className="slide-preview-icon">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" />
                  ) : (
                    "🖼️"
                  )}
                </div>
                <h3 className="slide-preview-title">
                  {formData.title || "Tiêu đề slide"}
                </h3>
              </div>

              <div className="form-group">
                <label className="form-label">Tiêu đề *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="form-input"
                  placeholder="Nhập tiêu đề slide..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Thứ tự hiển thị</label>
                <select
                  className="form-input"
                  value={formData.order}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      order: parseInt(e.target.value),
                    })
                  }
                >
                  {availableOrders.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Hình ảnh</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="form-input"
                />
              </div>

              <div className="form-checkbox-wrapper">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  className="form-checkbox"
                />
                <label htmlFor="is_active" className="form-checkbox-label">
                  Hiển thị slide này ngay lập tức
                </label>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn btn-primary btn-full-width"
              >
                {loading
                  ? "Đang xử lý..."
                  : editingSlide
                  ? "Cập nhật Slide"
                  : "Thêm Slide"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Slider;
