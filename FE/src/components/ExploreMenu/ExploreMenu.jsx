import React, { useEffect, useState } from "react";
import "./ExploreMenu.css";

const ExploreMenu = ({ category, setCategory }) => {
  const [menuList, setMenuList] = useState([]);
  const [loading, setLoading] = useState(true);
  const urlAI = import.meta.env.VITE_URL_AI || "";
  const API_URL = `${urlAI}categories`;

  // Gọi API khi component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();
        setMenuList(data.results || []);
      } catch (error) {
        console.error("❌ Lỗi khi tải categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return <p className="loading-text">Đang tải danh mục...</p>;
  }

  return (
    <div className="explore-menu" id="explore-menu">
      <h1>Explore our menu</h1>
      <div className="explore-menu-list">
        {menuList.map((item, index) => (
          <div
            key={index}
            onClick={() =>
              setCategory((prev) =>
                prev === item.category_name ? "All" : item.category_name
              )
            }
            className="explore-menu-list-item"
          >
            <img
              className={category === item.category_name ? "active" : ""}
              src={`http://localhost:8001${item.category_image_url}`}
              alt={item.category_name}
            />
            <p>{item.category_name}</p>
          </div>
        ))}
      </div>
      <hr />
    </div>
  );
};

export default ExploreMenu;
