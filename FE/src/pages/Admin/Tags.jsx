import React, { useState, useEffect } from "react";
import { Plus, Edit, Trash2, X } from "lucide-react";
import "../../components/Admin/AdminLayout.css";

const Tags = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [formData, setFormData] = useState({ name: "", image_cate: null });
  const [previewImage, setPreviewImage] = useState(null);

  const urlBackend = import.meta.env.VITE_URL_BACKEND;
  const getToken = () => localStorage.getItem("accessToken");

  const fetchTags = async () => {
    try {
      setLoading(true);
      const token = getToken();
      if (!token) return;

      const response = await fetch(`${urlBackend}api/post/tags_get_all_api/`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setTags(data);
      } else console.error("Lỗi khi tải tags:", response.status);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleSubmit = async () => {
    if (!formData.name.trim()) return;

    const token = getToken();
    const dataToSend = new FormData();
    dataToSend.append("name", formData.name);
    if (formData.image_cate)
      dataToSend.append("image_cate", formData.image_cate);

    try {
      let url = "";
      let method = "";
      if (editingTag) {
        url = `${urlBackend}api/post/tag_update_api/`;
        method = "PATCH";
        dataToSend.append("id", editingTag.id);
      } else {
        url = `${urlBackend}api/post/tag_create_api/`;
        method = "POST";
      }

      const response = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: dataToSend,
      });

      if (response.ok) {
        fetchTags();
        setFormData({ name: "", image_cate: null });
        setPreviewImage(null);
        setIsAdding(false);
        setEditingTag(null);
      } else {
        const errorData = await response.json();
        console.error("Lỗi khi lưu tag:", errorData);
      }
    } catch (error) {
      console.error("Lỗi:", error);
    }
  };

  const handleEdit = async (tag) => {
    try {
      const token = getToken();
      const response = await fetch(
        `${urlBackend}api/post/tag_get_by_id_api/${tag.id}/`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setEditingTag(data);
        setFormData({ name: data.name, image_cate: null });
        setPreviewImage(
          data.image_cate ? `${urlBackend}${data.image_cate}` : null
        );
        setIsAdding(true);
      } else {
        console.error("Lỗi khi lấy tag theo id:", response.status);
      }
    } catch (error) {
      console.error("Lỗi:", error);
    }
  };

  const handleDelete = async (tagId) => {
    if (!window.confirm("Bạn có chắc muốn xóa tag này?")) return;

    try {
      const token = getToken();
      const response = await fetch(`${urlBackend}api/post/tag_delete_api/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: tagId }),
      });

      if (response.ok) fetchTags();
      else console.error("Lỗi xóa tag:", response.status);
    } catch (error) {
      console.error("Lỗi:", error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image_cate: file });
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const closeModal = () => {
    setIsAdding(false);
    setEditingTag(null);
    setFormData({ name: "", image_cate: null });
    setPreviewImage(null);
  };

  if (loading) return <div className="text-center p-8">Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Quản lý Tag</h2>
        <button
          onClick={() => {
            setIsAdding(true);
            setEditingTag(null);
            setFormData({ name: "", image_cate: null });
            setPreviewImage(null);
          }}
          className="btn btn-primary"
        >
          <Plus size={20} /> Thêm Tag mới
        </button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Hình ảnh</th>
              <th>Tên Tag</th>
              <th className="text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {tags.map((tag, index) => (
              <tr key={tag.id}>
                <td>{index + 1}</td>
                <td>
                  <img
                    src={`${urlBackend}${tag.image_cate}`}
                    alt={tag.name}
                    style={{
                      width: "64px",
                      height: "64px",
                      objectFit: "cover",
                      borderRadius: "0.5rem",
                    }}
                  />
                </td>
                <td>{tag.name}</td>
                <td>
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => handleEdit(tag)}
                      className="btn btn-secondary btn-sm"
                    >
                      <Edit size={16} /> Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(tag.id)}
                      className="btn btn-danger btn-sm"
                    >
                      <Trash2 size={16} /> Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAdding && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: "28rem" }}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingTag ? "Sửa Tag" : "Thêm Tag mới"}
              </h3>
              <button onClick={closeModal} className="modal-close">
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Tên Tag</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="form-input"
                  placeholder="Nhập tên tag..."
                />
              </div>
              <div className="form-group">
                <label className="form-label">Hình ảnh</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="form-input"
                />
                {previewImage && (
                  <img
                    src={previewImage}
                    alt="Preview"
                    style={{
                      marginTop: "0.5rem",
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "0.5rem",
                    }}
                  />
                )}
              </div>
              <button
                onClick={handleSubmit}
                className="btn btn-primary"
                style={{ width: "100%", padding: "0.75rem 1rem" }}
              >
                {editingTag ? "Cập nhật" : "Thêm Tag"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tags;
