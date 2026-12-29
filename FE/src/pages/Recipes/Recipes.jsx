import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Recipes.css";

const Recipes = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [foods, setFoods] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMoreFoods, setHasMoreFoods] = useState(true);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const urlAI = import.meta.env.VITE_URL_AI || "";
  const INITIAL_CATEGORIES_DISPLAY = 9;
  const LIMIT = 6;

  // Fetch categories từ backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${urlAI}categories`);
        const data = await response.json();
        setCategories(data.results || []);
      } catch (error) {
        console.error("❌ Lỗi khi tải categories:", error);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, [urlAI]);

  // Fetch foods khi component mount hoặc khi đổi category
  useEffect(() => {
    fetchFoods(false);
  }, [selectedCategoryId]);

  // Hàm fetch foods
  const fetchFoods = async (loadMore = false) => {
    try {
      if (loadMore) {
        setLoadingMore(true);
      } else {
        setFoodsLoading(true);
        setFoods([]);
        setOffset(0);
      }

      const currentOffset = loadMore ? offset : 0;

      let url = `${urlAI}top-foods?limit=${LIMIT}&offset=${currentOffset}`;
      if (selectedCategoryId) {
        url += `&category_id=${selectedCategoryId}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      const newFoods = data.results || [];

      if (loadMore) {
        setFoods((prev) => [...prev, ...newFoods]);
      } else {
        setFoods(newFoods);
      }

      setHasMoreFoods(newFoods.length === LIMIT);
    } catch (error) {
      console.error("❌ Lỗi khi tải món ăn:", error);
    } finally {
      setFoodsLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = async () => {
    const newOffset = offset + LIMIT;
    setLoadingMore(true);

    try {
      let url = `${urlAI}top-foods?limit=${LIMIT}&offset=${newOffset}`;
      if (selectedCategoryId) {
        url += `&category_id=${selectedCategoryId}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      const newFoods = data.results || [];

      setFoods((prev) => [...prev, ...newFoods]);
      setOffset(newOffset);

      setHasMoreFoods(newFoods.length === LIMIT);
    } catch (error) {
      console.error("❌ Lỗi khi tải thêm món ăn:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCategoryClick = (categoryName, categoryId) => {
    if (selectedCategory === categoryName) {
      setSelectedCategory("All");
      setSelectedCategoryId(null);
    } else {
      setSelectedCategory(categoryName);
      setSelectedCategoryId(categoryId);
    }
  };

  const displayedCategories = showAllCategories
    ? categories
    : categories.slice(0, INITIAL_CATEGORIES_DISPLAY);

  const handleFoodClick = (foodId) => {
    console.log("Clicked food ID:", foodId);
    navigate(`/recipes/${foodId}`);
  };

  return (
    <div className="recipes-container">
      <div className="categories-section">
        {categoriesLoading ? (
          <p className="loading-text">Đang tải danh mục...</p>
        ) : (
          <div className="categories-scroll">
            <div
              className="category-items"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedCategoryId(null);
              }}
            >
              <div
                className={`category-icon ${
                  selectedCategory === "All" ? "active" : ""
                }`}
              >
                <span style={{ fontSize: "24px" }}>🍽️</span>
              </div>
              <p className="category-name">Tất cả</p>
            </div>

            {displayedCategories.map((item, index) => (
              <div
                key={index}
                className="category-items"
                onClick={() => handleCategoryClick(item.category_name, item.id)}
              >
                <div
                  className={`category-icon ${
                    selectedCategory === item.category_name ? "active" : ""
                  }`}
                >
                  <img
                    src={`http://localhost:8001${item.category_image_url}`}
                    alt={item.category_name}
                  />
                </div>
                <p className="category-name">{item.category_name}</p>
              </div>
            ))}

            {categories.length > INITIAL_CATEGORIES_DISPLAY && (
              <div
                className="category-items"
                onClick={() => setShowAllCategories(!showAllCategories)}
              >
                <div className="category-more">
                  {showAllCategories ? "↑" : "↓"}
                </div>
                <p className="category-name">
                  {showAllCategories ? "Thu gọn" : "Xem thêm"}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="recipes-section">
        <div className="section-header">
          <h2>
            {selectedCategory === "All" ? "Món ngon nổi bật" : selectedCategory}
          </h2>
        </div>

        {foodsLoading ? (
          <p className="loading-text">Đang tải món ăn...</p>
        ) : foods.length === 0 ? (
          <p className="loading-text">Không có món ăn nào trong danh mục này</p>
        ) : (
          <>
            <div className="recipes-grid">
              {foods.map((item, index) => (
                <div
                  key={index}
                  className="recipe-card"
                  onClick={() => handleFoodClick(item.id)}
                >
                  <div className="recipe-image">
                    <img src={item.anh} alt={item.ten_mon} />
                  </div>
                  <div className="recipe-content">
                    <h3 className="recipe-title">{item.ten_mon}</h3>
                    <p className="recipe-description">{item.mo_ta}</p>
                    <div className="recipe-meta">
                      <span className="recipe-category">{item.category}</span>
                      <span className="recipe-separator">•</span>
                      <span className="recipe-views">
                        👁 {item.views} lượt xem
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {hasMoreFoods && (
              <div className="see-more">
                <button onClick={handleLoadMore} disabled={loadingMore}>
                  {loadingMore ? "Đang tải..." : "Xem thêm"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Recipes;
