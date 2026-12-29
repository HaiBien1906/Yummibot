import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import "./Search.css";

function Search() {
  const [inputIngredients, setInputIngredients] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [nutritionData, setNutritionData] = useState(null);
  const [loadingNutrition, setLoadingNutrition] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const detailSectionRef = useRef(null);

  const urlAI = import.meta.env.VITE_URL_AI || "";

  useEffect(() => {
    if (location.state?.query) {
      setInputIngredients(location.state.query);
      // Scroll to top and focus input
      window.scrollTo(0, 0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      // Tự động tìm kiếm khi có query từ navigation
      handleSearch();
    }
  }, [location.state]);

  const parseIngredients = (ingredientsStr) => {
    return ingredientsStr
      .toLowerCase()
      .split(",")
      .map((item) => {
        const match = item.match(/^([^0-9]+)/);
        return match ? match[1].trim() : item.trim();
      });
  };

  const extractStepContent = (htmlString) => {
    if (!htmlString) return "";

    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");

    const contentSelectors = [
      ".box-detail",
      ".method",
      "#step",
      ".recipe-content",
      "article",
      "main",
    ];

    let content = "";
    for (const selector of contentSelectors) {
      const element = doc.querySelector(selector);
      if (element) {
        content = element.innerHTML;
        break;
      }
    }

    if (!content) {
      const body = doc.querySelector("body");
      content = body ? body.innerHTML : htmlString;
    }

    content = content.replace(
      /<img([^>]+)data-src=["']([^"']+)["']/g,
      '<img$1src="$2"'
    );

    content = content.replace(/\sonclick=["'][^"']*["']/g, "");

    return content;
  };

  const fetchNutrition = async (ingredients) => {
    setLoadingNutrition(true);
    try {
      const res = await axios.post("http://localhost:8001/nutrition", {
        ingredients: ingredients,
      });
      setNutritionData(res.data);
    } catch (err) {
      console.error("Lỗi lấy thông tin dinh dưỡng:", err);
      setNutritionData(null);
    } finally {
      setLoadingNutrition(false);
    }
  };

  const handleSearch = async () => {
    const query = inputIngredients.trim();
    if (!query) {
      setSearchResults([]);
      setNutritionData(null);
      return;
    }

    try {
      const res = await axios.post(`${urlAI}recommend`, {
        query,
        top_k: 5,
        alpha: 0.5,
      });

      const results = (res.data.results || []).map((recipe, idx) => ({
        ...recipe,
        id: recipe.id || idx,
        matchScore: recipe.similarity ? Math.round(recipe.similarity * 10) : 0,
        parsedIngredients: recipe.ingredients.split(",").map((i) => i.trim()),
      }));

      setSearchResults(results);
      setSelectedRecipe(null);

      // Gọi API nutrition
      fetchNutrition(query);
    } catch (err) {
      console.error("Lỗi gọi API:", err);
      setSearchResults([]);
      setNutritionData(null);
      alert("Không thể lấy dữ liệu từ máy chủ!");
    }
  };

  const handleRecipeClick = (recipe) => {
    setSelectedRecipe(recipe);
    setTimeout(() => {
      detailSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleViewMore = () => {
    if (selectedRecipe && selectedRecipe.id) {
      navigate(`/recipes/${selectedRecipe.id}`);
      window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    if (selectedRecipe) {
      const updated = searchResults.find((r) => r.id === selectedRecipe.id);
      if (updated) setSelectedRecipe(updated);
    }
  }, [searchResults]);

  return (
    <div className="recipe-search-container">
      <header className="header-section">
        <h1>Tìm Công Thức Theo Nguyên Liệu</h1>
        <p>Nhập các nguyên liệu bạn có, hệ thống sẽ tìm công thức phù hợp</p>
      </header>

      <div className="top-section">
        <div className="input-column">
          <h3>Nhập nguyên liệu</h3>

          <textarea
            ref={inputRef}
            value={inputIngredients}
            onChange={(e) => setInputIngredients(e.target.value)}
            placeholder="Ví dụ: gà, sả, gừng"
            className="ingredient-input"
          />

          <button onClick={handleSearch} className="btn-search">
            Tìm công thức
          </button>

          <div className="hint-text">
            <small>Nhập nguyên liệu, phân cách bằng dấu phẩy</small>
          </div>
        </div>

        <div className="results-column">
          <h3>Kết quả ({searchResults.length})</h3>

          <div className="results-scroll">
            {searchResults.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👨‍🍳</div>
                <p>Chưa có kết quả tìm kiếm</p>
              </div>
            ) : (
              searchResults.map((recipe) => (
                <div
                  key={recipe.id}
                  onClick={() => handleRecipeClick(recipe)}
                  className={`recipe-card ${
                    selectedRecipe?.id === recipe.id ? "active" : ""
                  }`}
                >
                  <div className="recipe-card-main">
                    {recipe.anh && (
                      <div className="recipe-thumb">
                        <img src={recipe.anh} alt={recipe.ten_mon} />
                      </div>
                    )}
                    <div className="recipe-info">
                      <h4>{recipe.ten_mon}</h4>
                      {recipe.category && (
                        <div className="category">{recipe.category}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Nutrition Section */}
      <div className="nutrition-section">
        <h3>Thông tin dinh dưỡng</h3>
        {loadingNutrition ? (
          <div className="loading-nutrition">Đang tải...</div>
        ) : nutritionData ? (
          <div className="nutrition-table">
            <table>
              <thead>
                <tr>
                  <th>Chất dinh dưỡng</th>
                  <th>Giá trị</th>
                  <th>% Nhu cầu hàng ngày</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Năng lượng (Calories)</td>
                  <td>{nutritionData.nutrition_values.calories} kcal</td>
                  <td>{nutritionData.daily_values_percent.calories}%</td>
                </tr>
                <tr>
                  <td>Tổng chất béo (Total Fat)</td>
                  <td>{nutritionData.nutrition_values.total_fat} g</td>
                  <td>{nutritionData.daily_values_percent.total_fat}%</td>
                </tr>
                <tr>
                  <td>Chất béo bão hòa (Saturated Fat)</td>
                  <td>{nutritionData.nutrition_values.saturated_fat} g</td>
                  <td>{nutritionData.daily_values_percent.saturated_fat}%</td>
                </tr>
                <tr>
                  <td>Tổng carbohydrate</td>
                  <td>{nutritionData.nutrition_values.total_carbohydrate} g</td>
                  <td>
                    {nutritionData.daily_values_percent.total_carbohydrate}%
                  </td>
                </tr>
                <tr>
                  <td>Chất xơ (Fiber)</td>
                  <td>{nutritionData.nutrition_values.fiber} g</td>
                  <td>{nutritionData.daily_values_percent.fiber}%</td>
                </tr>
                <tr>
                  <td>Protein</td>
                  <td>{nutritionData.nutrition_values.protein} g</td>
                  <td>{nutritionData.daily_values_percent.protein}%</td>
                </tr>
                <tr>
                  <td>Canxi (Calcium)</td>
                  <td>{nutritionData.nutrition_values.calcium} mg</td>
                  <td>{nutritionData.daily_values_percent.calcium}%</td>
                </tr>
                <tr>
                  <td>Sắt (Iron)</td>
                  <td>{nutritionData.nutrition_values.iron} mg</td>
                  <td>{nutritionData.daily_values_percent.iron}%</td>
                </tr>
                <tr>
                  <td>Natri (Sodium)</td>
                  <td>{nutritionData.nutrition_values.sodium} mg</td>
                  <td>{nutritionData.daily_values_percent.sodium}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="nutrition-table">
            <table>
              <thead>
                <tr>
                  <th>Chất dinh dưỡng</th>
                  <th>Giá trị</th>
                  <th>% Nhu cầu hàng ngày</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Năng lượng (Calories)</td>
                  <td className="placeholder-data">-- kcal</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Tổng chất béo (Total Fat)</td>
                  <td className="placeholder-data">-- g</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Chất béo bão hòa (Saturated Fat)</td>
                  <td className="placeholder-data">-- g</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Tổng carbohydrate</td>
                  <td className="placeholder-data">-- g</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Chất xơ (Fiber)</td>
                  <td className="placeholder-data">-- g</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Protein</td>
                  <td className="placeholder-data">-- g</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Canxi (Calcium)</td>
                  <td className="placeholder-data">-- mg</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Sắt (Iron)</td>
                  <td className="placeholder-data">-- mg</td>
                  <td className="placeholder-data">--%</td>
                </tr>
                <tr>
                  <td>Natri (Sodium)</td>
                  <td className="placeholder-data">-- mg</td>
                  <td className="placeholder-data">--%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="detail-section" ref={detailSectionRef}>
        <div className="detail-header">
          <h3>Chi tiết món ăn</h3>
          {selectedRecipe && (
            <button
              onClick={() => setSelectedRecipe(null)}
              className="btn-close"
            >
              Đóng
            </button>
          )}
        </div>

        <div className="detail-scroll">
          {selectedRecipe ? (
            <div className="recipe-detail">
              <div className="detail-top">
                <h2>{selectedRecipe.ten_mon}</h2>

                {selectedRecipe.anh && (
                  <img
                    src={selectedRecipe.anh}
                    alt={selectedRecipe.ten_mon}
                    className="detail-images"
                  />
                )}

                <div className="meta-info">
                  <p>
                    <strong>Mô tả:</strong> {selectedRecipe.mo_ta}
                  </p>
                  {selectedRecipe.category && (
                    <p>
                      <strong>Danh mục:</strong> {selectedRecipe.category}
                    </p>
                  )}
                </div>

                {selectedRecipe.ready_html && (
                  <div
                    className="ready-html"
                    dangerouslySetInnerHTML={{
                      __html: selectedRecipe.ready_html,
                    }}
                  />
                )}
              </div>

              <div className="ingredients-section">
                <h4>Nguyên liệu</h4>
                <div className="ingredients-box">
                  {selectedRecipe.ingredients.split(",").map((ing, idx) => (
                    <span key={idx} className="ingredient-pill">
                      {ing.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div className="steps-section">
                <h4>Cách làm</h4>
                {selectedRecipe.step_html && (
                  <div
                    className="step-html"
                    dangerouslySetInnerHTML={{
                      __html: extractStepContent(selectedRecipe.step_html),
                    }}
                  />
                )}
              </div>

              {/* Nút Xem thêm */}
              <div className="view-more-section">
                <button onClick={handleViewMore} className="btn-view-more">
                  Xem thêm chi tiết →
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📖</div>
              <p>Chọn một công thức để xem chi tiết</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Search;
