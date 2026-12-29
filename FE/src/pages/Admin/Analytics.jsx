import React, { useState, useEffect } from "react";
import { Users, FileText, Eye, Tags } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "../../components/Admin/AdminLayout.css";

const Analytics = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalFoods: 0,
    totalTags: 0,
  });
  const [categoryData, setCategoryData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [topPosts, setTopPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dữ liệu từ API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Lấy token từ localStorage
        const token = localStorage.getItem("accessToken");

        let foodsCount = 0;
        let usersCount = 0;
        let postsCount = 0;
        let tagsCount = 0;

        try {
          const foodsResponse = await fetch("http://localhost:8001/count", {
            method: "GET",
          });
          if (foodsResponse.ok) {
            const foodsData = await foodsResponse.json();
            foodsCount = foodsData.total_foods?.total_foods || 0;
          }
        } catch (err) {
          console.warn("Không thể kết nối đến API foods:", err.message);
        }

        try {
          const statsResponse = await fetch(
            "http://127.0.0.1:8000/api/statistical/get_statistical_data_count_api/",
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            usersCount = statsData.total_users || 0;
            postsCount = statsData.total_posts || 0;
            tagsCount = statsData.total_tags || 0;
          }
        } catch (err) {
          console.warn("Không thể kết nối đến API statistics:", err.message);
        }

        try {
          const tagStatsResponse = await fetch(
            "http://127.0.0.1:8000/api/statistical/get_tag_post_count_api/",
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          if (tagStatsResponse.ok) {
            const tagStatsData = await tagStatsResponse.json();
            // Chuyển đổi dữ liệu từ API sang format của chart
            const formattedData = tagStatsData.map((tag) => ({
              name: tag.name,
              value: tag.post_count,
            }));
            setCategoryData(formattedData);
          }
        } catch (err) {
          console.warn(
            "Không thể kết nối đến API tag statistics:",
            err.message
          );
        }

        // Fetch weekly statistics
        try {
          const weeklyResponse = await fetch(
            "http://localhost:8000/api/statistical/weekly/",
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          if (weeklyResponse.ok) {
            const weeklyStatsData = await weeklyResponse.json();
            // Chuyển đổi dữ liệu từ API sang format của chart
            const formattedWeeklyData = weeklyStatsData.daily_stats.map((day) => ({
              day: day.day,
              posts: day.posts,
              likes: day.likes,
              comments: day.comments,
            }));
            setWeeklyData(formattedWeeklyData);
          }
        } catch (err) {
          console.warn(
            "Không thể kết nối đến API weekly statistics:",
            err.message
          );
        }

        // Fetch top posts từ API AI
        try {
          const topPostsResponse = await fetch("http://localhost:8001/top-foods?limit=5");
          if (topPostsResponse.ok) {
            const topPostsData = await topPostsResponse.json();
            const formattedTopPosts = topPostsData.results.map((food) => ({
              title: food.ten_mon,
              views: food.views || 0,
              likes: 0,
              id: food.id
            }));
            setTopPosts(formattedTopPosts);
          }
        } catch (err) {
          console.warn("Không thể kết nối đến API top foods:", err.message);
        }

        setStats({
          totalUsers: usersCount,
          totalPosts: postsCount,
          totalFoods: foodsCount,
          totalTags: tagsCount,
        });

        setLoading(false);
        setError(null);
      } catch (err) {
        console.error("Error fetching analytics data:", err);
        setError("Đã xảy ra lỗi khi tải dữ liệu");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Format số với dấu phẩy
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "16rem",
        }}
      >
        <div style={{ fontSize: "1.125rem", color: "#6b7280" }}>
          Đang tải dữ liệu...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "16rem",
        }}
      >
        <div style={{ fontSize: "1.125rem", color: "#dc2626" }}>{error}</div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="page-title mb-6">Thống kê & Báo cáo</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Tổng Users</p>
              <p className="text-3xl font-bold" style={{ color: "#f97316" }}>
                {formatNumber(stats.totalUsers)}
              </p>
            </div>
            <Users size={40} style={{ color: "#f97316", opacity: 0.2 }} />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Tổng Bài viết</p>
              <p className="text-3xl font-bold" style={{ color: "#3b82f6" }}>
                {formatNumber(stats.totalPosts)}
              </p>
            </div>
            <FileText size={40} style={{ color: "#3b82f6", opacity: 0.2 }} />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Tổng công thức</p>
              <p className="text-3xl font-bold" style={{ color: "#8b5cf6" }}>
                {formatNumber(stats.totalFoods)}
              </p>
            </div>
            <Eye size={40} style={{ color: "#8b5cf6", opacity: 0.2 }} />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Tags</p>
              <p className="text-3xl font-bold" style={{ color: "#10b981" }}>
                {stats.totalTags}
              </p>
            </div>
            <Tags size={40} style={{ color: "#10b981", opacity: 0.2 }} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="text-lg font-bold mb-4">
            Thống kê hoạt động trong tuần
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="posts"
                stroke="#FF6B6B"
                name="Bài viết"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="likes"
                stroke="#4ECDC4"
                name="Lượt thích"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="comments"
                stroke="#FFA07A"
                name="Bình luận"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-bold mb-4">Bài viết theo Danh mục</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#FFA07A" name="Số bài viết" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Posts */}
      <div className="card p-6">
        <h3 className="text-lg font-bold mb-4">
          Top 5 Công thức được xem nhiều nhất
        </h3>
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          {topPosts.length > 0 ? (
            topPosts.map((post, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 rounded-lg"
                style={{ backgroundColor: "#f9fafb" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: "2rem",
                      height: "2rem",
                      backgroundColor: "#f97316",
                      color: "white",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-medium">{post.title}</p>
                    <p className="text-sm text-gray-600">
                      {formatNumber(post.views)} lượt xem
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center">Chưa có dữ liệu</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;