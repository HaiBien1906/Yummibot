import React, { useState, useEffect } from "react";
import { X, Trash2, RefreshCw } from "lucide-react";
import "../../components/Admin/AdminLayout.css";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAuthToken = () => localStorage.getItem("accessToken");

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await fetch(
        "http://127.0.0.1:8000/api/user/user_get_all_api/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) throw new Error("Không thể tải danh sách users");

      const data = await response.json();
      console.log("Fetched users data:", data);
      console.log("First user structure:", data[0]);
      setUsers(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBlockUser = async (userId) => {
    try {
      const token = getAuthToken();
      const user = users.find((u) => u.id === userId);

      const response = await fetch(
        `http://127.0.0.1:8000/api/user/${userId}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ is_active: !user.is_active }),
        }
      );

      if (!response.ok) throw new Error("Không thể cập nhật trạng thái user");

      setUsers(
        users.map((u) =>
          u.id === userId ? { ...u, is_active: !u.is_active } : u
        )
      );
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn xóa user này?")) return;

    try {
      const token = getAuthToken();

      console.log("Deleting user with ID:", userId);
      console.log("Request body:", { id: userId });

      const response = await fetch(
        "http://127.0.0.1:8000/api/user/user_delete_by_id_api/",
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: userId }),
        }
      );

      console.log("Response status:", response.status);

      // Đọc response text trước để log
      const responseText = await response.text();
      console.log("Response body:", responseText);

      if (!response.ok) {
        let errorMessage = "Không thể xóa user";
        try {
          const errorData = JSON.parse(responseText);
          console.log("Error data:", errorData);
          errorMessage =
            errorData.error || errorData.message || JSON.stringify(errorData);
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        result = { message: "Xóa thành công" };
      }

      // Cập nhật danh sách users sau khi xóa thành công
      setUsers(users.filter((u) => u.id !== userId));
      setSelectedUser(null);

      // Hiển thị thông báo thành công
      alert(result.message || "Xóa user thành công!");
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Lỗi: " + err.message);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${u.first_name} ${u.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Quản lý Người dùng</h2>
        <div className="page-info">
          Tổng: {users.length} người dùng
          <button
            onClick={fetchUsers}
            className="btn btn-primary btn-sm"
            disabled={loading}
            style={{ marginLeft: "15px" }}
          >
            <RefreshCw size={16} className={loading ? "spinning" : ""} />
            {loading ? " Đang tải..." : " Làm mới"}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: "20px" }}>
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <input
            type="text"
            placeholder="Tìm kiếm user theo tên, username hoặc email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="card-body">
          {loading && users.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <RefreshCw size={32} className="spinning" />
              <p>Đang tải dữ liệu...</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Username</th>
                  <th>Ngày sinh</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  console.log("Rendering user:", user);
                  return (
                    <tr key={user.id || user.username}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="font-medium">
                            {user.first_name} {user.last_name}
                          </div>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.username}</td>
                      <td>
                        {user.profile?.birthday
                          ? new Date(user.profile.birthday).toLocaleDateString(
                              "vi-VN"
                            )
                          : "N/A"}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedUser(user)}
                            className="btn btn-secondary btn-sm"
                          >
                            Chi tiết
                          </button>
                          <button
                            onClick={() => {
                              console.log(
                                "Delete button clicked for user:",
                                user
                              );
                              console.log("User ID:", user.id);
                              handleDeleteUser(user.id);
                            }}
                            className="btn btn-danger btn-icon btn-sm"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedUser && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Chi tiết User</h3>
              <button
                onClick={() => setSelectedUser(null)}
                className="modal-close"
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="flex items-center gap-4 mb-6">
                <div>
                  <h4 className="text-2xl font-bold">
                    {selectedUser.first_name} {selectedUser.last_name}
                  </h4>
                  <p className="text-gray-600">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grids grid-cols-2 gap-4">
                {[
                  { label: "Username", value: selectedUser.username },
                  {
                    label: "Ngày sinh",
                    value: selectedUser.profile?.birthday
                      ? new Date(
                          selectedUser.profile.birthday
                        ).toLocaleDateString("vi-VN")
                      : "N/A",
                  },
                  {
                    label: "Superuser",
                    value: selectedUser.is_superuser ? "✅ Có" : "❌ Không",
                  },
                ].map((item) => (
                  <div className="card p-4" key={item.label}>
                    <label className="text-sm text-gray-500">
                      {item.label}
                    </label>
                    <p className="text-lg font-medium">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
