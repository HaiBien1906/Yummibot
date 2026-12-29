import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './DetailRecipes.css';

const DetailRecipes = () => {
  const { id } = useParams(); // Lấy ID từ URL
  const navigate = useNavigate();
  
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedFoods, setRelatedFoods] = useState([]);

  const urlAI = import.meta.env.VITE_URL_AI || "";

  // Fetch chi tiết món ăn
  useEffect(() => {
    if (!id) {
      setError("Không có ID món ăn");
      setLoading(false);
      return;
    }

    const fetchFoodDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Loại bỏ dấu / ở cuối urlAI nếu có
        const baseUrl = urlAI.replace(/\/$/, '');
        const apiUrl = `${baseUrl}/foods/${id}`;
        
        console.log("🔍 API URL:", apiUrl);
        console.log("🔍 Food ID:", id);
        console.log("🔍 Base URL:", baseUrl);
        
        const response = await fetch(apiUrl);
        
        console.log("📡 Response status:", response.status);
        
        if (!response.ok) {
          throw new Error(`Lỗi HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("✅ Food data:", data);
        console.log("🖼️ Image URL:", data.anh);
        
        if (!data) {
          throw new Error("Không có dữ liệu trả về");
        }
        
        setFood(data);
        
        // Fetch món ăn liên quan
        if (data.category) {
          fetchRelatedFoods(data.category);
        }
      } catch (error) {
        console.error("❌ Lỗi khi tải chi tiết món ăn:", error);
        setError(error.message || "Không thể tải món ăn");
      } finally {
        setLoading(false);
      }
    };

    fetchFoodDetail();
  }, [id, urlAI]);

  // Fetch món ăn liên quan
  const fetchRelatedFoods = async (category) => {
    try {
      const response = await fetch(`${urlAI}top-foods?limit=4`);
      const data = await response.json();
      setRelatedFoods(data.results || []);
    } catch (error) {
      console.error("❌ Lỗi khi tải món ăn liên quan:", error);
    }
  };

  if (loading) {
    return (
      <div className="detail-container">
        <p className="loading-text">Đang tải chi tiết món ăn...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detail-container">
        <p className="error-text">❌ {error}</p>
        <button onClick={() => navigate('/recipes')} className="back-button">
          Quay lại
        </button>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="detail-container">
        <p className="error-text">Không tìm thấy món ăn!</p>
        <button onClick={() => navigate('/recipes')} className="back-button">
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="detail-container">
      {/* Back Button */}
      <button onClick={() => navigate('/recipes')} className="back-button-top">
        Quay lại
      </button>

      {/* Main Content */}
      <div className="detail-content">
        {/* Left Side - Image */}
        <div className="detail-image-section">
          <img src={food.anh} alt={food.ten_mon} className="detail-image" />
          <div className="image-overlay">
            <span className="category-badge">{food.category}</span>
          </div>
        </div>

        {/* Right Side - Info */}
        <div className="detail-info-section">
          <h1 className="detail-title">{food.ten_mon}</h1>
          
          <div className="detail-meta">
            <div className="meta-item">
              <span className="meta-icon">👁</span>
              <span>{food.views ? food.views.toLocaleString() : 0} lượt xem</span>
            </div>
          </div>

          {/* Mo ta */}
          {food.mo_ta && (
            <div className="detail-description">
              <h2>Thông tin</h2>
            </div>
          )}

          {/* Nguyen lieu */}
          {food.ingredients && (
            <div className="detail-ingredients">
              <h2>Nguyên liệu</h2>
              <div className="ingredients-list">
                {food.ingredients.split(',').map((item, index) => {
                  const trimmed = item.trim();
                  return trimmed ? (
                    <div key={index} className="ingredient-item">
                      <span className="ingredient-bullet">•</span>
                      <span>{trimmed}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          )}

          {/* Ready HTML */}
          {food.ready_html && (
            <div 
              className="detail-ready"
              dangerouslySetInnerHTML={{ __html: food.ready_html }}
            />
          )}
        </div>
      </div>

      {/* Cac buoc lam */}
      {food.step_html && (
        <div className="steps-section">
          <h2 className="steps-title">Các bước thực hiện</h2>
          <div 
            className="steps-content"
            dangerouslySetInnerHTML={{ __html: food.step_html }}
            ref={(el) => {
              if (el) {
                // Convert data-src to src for lazy loaded images
                const lazyImages = el.querySelectorAll('img[data-src]');
                lazyImages.forEach(img => {
                  img.src = img.getAttribute('data-src');
                  img.removeAttribute('data-src');
                  img.setAttribute('referrerpolicy', 'no-referrer');
                  img.setAttribute('crossorigin', 'anonymous');
                });
                
                // Add referrerpolicy to all images
                const allImages = el.querySelectorAll('img');
                allImages.forEach(img => {
                  if (!img.hasAttribute('referrerpolicy')) {
                    img.setAttribute('referrerpolicy', 'no-referrer');
                    img.setAttribute('crossorigin', 'anonymous');
                  }
                });
                
                // Remove ALL links in text-method (keep text only)
                const allLinks = el.querySelectorAll('.text-method a');
                allLinks.forEach(link => {
                  const textNode = document.createTextNode(link.textContent);
                  link.parentNode.replaceChild(textNode, link);
                });
                
                // AGGRESSIVE REMOVAL: Remove all product advertisements
                
                // Step 1: Remove any element containing product-related keywords
                const allElements = el.querySelectorAll('*:not(img):not(.box-gallery):not(.img-method)');
                allElements.forEach(elem => {
                  // Skip if it's an image container
                  if (elem.classList.contains('box-gallery') || 
                      elem.classList.contains('img-method') ||
                      elem.querySelector('img')) {
                    return;
                  }
                  
                  const text = elem.textContent.toLowerCase();
                  
                  // List of product advertisement patterns
                  const adPatterns = [
                    'thông tin sản phẩm',
                    'mức giá',
                    'giá dao động',
                    'giá cập nhật',
                    'hiện nay',
                    'bạn có thể tham khảo',
                    'sản phẩm có',
                    /\d+w/i,             // "1000W"
                    /\d+\.\d+\.\d+/,     // "1.100.000"
                    'đồng',
                    'tháng \d+/\d+',     // "tháng 05/2022"
                  ];
                  
                  // Check if element matches any ad pattern
                  const isAd = adPatterns.some(pattern => {
                    if (typeof pattern === 'string') {
                      return text.includes(pattern);
                    } else {
                      return pattern.test(text);
                    }
                  });
                  
                  // Additional check: if text mentions product specs
                  const hasProductSpecs = 
                    (text.includes('lit') && text.includes('w')) ||
                    (text.includes('đồng') && text.match(/\d+\.\d+\.\d+/)) ||
                    (text.includes('sản phẩm') && text.includes('chế độ'));
                  
                  if (isAd || hasProductSpecs) {
                    // Remove the element
                    elem.remove();
                  }
                });
              }
            }}
          />
        </div>
      )}

      {/* Related Foods */}
      {relatedFoods.length > 0 && (
        <div className="related-section">
          <h2 className="related-title">Món ăn liên quan</h2>
          <div className="related-grid">
            {relatedFoods.slice(0, 4).map((item, index) => (
              <div 
                key={index} 
                className="related-card"
                onClick={() => {
                  navigate(`/recipes/${item.id}`);
                  window.scrollTo(0, 0);
                }}
              >
                <div className="related-image">
                  <img 
                    src={item.anh.startsWith('http') ? item.anh : `http://localhost:8001${item.anh}`}
                    alt={item.ten_mon}
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/250x180?text=No+Image';
                    }}
                  />
                </div>
                <div className="related-content">
                  <h3 className="related-card-title">{item.ten_mon}</h3>
                  <div className="related-meta">
                    <span className="related-category">{item.category}</span>
                    <span>👁 {item.views}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailRecipes;