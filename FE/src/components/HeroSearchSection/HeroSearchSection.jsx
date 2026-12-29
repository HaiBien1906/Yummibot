// HeroSearchSection.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import "./HeroSearchSection.css";

const HeroSearchSection = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [tags, setTags] = useState(["Thịt gà", "Cá chua", "Hành tây"]);

  const handleTagClick = (tag) => {
    if (searchValue.trim()) {
      setSearchValue((prev) => prev + ", " + tag);
    } else {
      setSearchValue(tag);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/search", { state: { query: searchValue } });
  };

  return (
    <div className="hero-search-section">
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <h1>
          Biến nguyên liệu đang có ở bếp thành món ngon tuyệt vời
        </h1>
        <p className="hero-subtitle">
          Nhập nguyên liệu bạn đang có, chúng tôi sẽ gợi ý công thức phù hợp nhất cho bữa ăn của bạn.
        </p>

        <div className="hero-search-container">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Ví dụ: Gà, Cá chua, Hành tây..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="hero-search-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch(e);
              }}
            />
          </div>

          {tags.length > 0 && (
            <div className="search-tags">
              {tags.map((tag, index) => (
                <span
                  key={index}
                  className="search-tag"
                  onClick={() => handleTagClick(tag)}
                  style={{ cursor: "pointer" }}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveTag(index);
                    }}
                    className="tag-remove-btn"
                    aria-label={`Xóa ${tag}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <button onClick={handleSearch} className="hero-search-btn">
            <Search size={18} />
            Tìm món ăn
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroSearchSection;
