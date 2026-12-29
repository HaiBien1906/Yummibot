import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./BlogSection.css";

function BlogSection() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const urlAI = import.meta.env.VITE_URL_AI || "";

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await fetch(`${urlAI}top-foods?limit=5`);
        const data = await res.json();
        if (data && data.results) setArticles(data.results);
      } catch (err) {
        console.error("Failed to load blog items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [urlAI]);

  const featured = articles[0];
  const others = articles.slice(1, 5);

  return (
    <div className="blog-section">
      <div className="blog-container">
        <div className="blog-header">
          <h1 className="features-title">Công thức món ăn nổi bật</h1>
          <Link to="/recipes" onClick={scrollToTop} className="intro-btn">
            Xem thêm
          </Link>
        </div>

        <div className="blog-content">
          <div className="blog-featured">
            {loading ? (
              <div className="blog-article-card blog-featured-card placeholder" />
            ) : featured ? (
              <Link
                to={`/recipes/${featured.id}`}
                onClick={scrollToTop}
                className="blog-article-card blog-featured-card"
              >
                <div className="featured-media">
                  {featured.anh ? (
                    <img
                      src={featured.anh}
                      alt={featured.ten_mon}
                      className="blog-article-image"
                    />
                  ) : (
                    <div className="blog-featured-image-placeholder" />
                  )}
                </div>

                <div className="featured-body">
                  <div>
                    <h4 className="featured-title">{featured.ten_mon}</h4>
                    <div className="featured-info">
                      <span className="meta-category">{featured.category}</span>
                      <span className="featured-views">
                        {(featured.views || 0).toLocaleString()} lượt xem
                      </span>
                    </div>
                  </div>
                  <h4 className="featured-subtitle">Mô tả:</h4>
                  {featured.mo_ta && (
                    <p className="featured-desc">{featured.mo_ta}</p>
                  )}
                </div>
              </Link>
            ) : (
              <div className="blog-article-card blog-featured-card placeholder" />
            )}
          </div>

          <div className="blog-articles">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div className="blog-article-card placeholder" key={i}>
                    <div className="blog-article-image-placeholder" />
                    <h4>Loading...</h4>
                  </div>
                ))
              : others.map((a, idx) => (
                  <Link
                    to={`/recipes/${a.id}`}
                    onClick={scrollToTop}
                    className="blog-article-card"
                    key={idx}
                  >
                    {a.anh ? (
                      <img
                        src={a.anh}
                        alt={a.ten_mon}
                        className="blog-article-image"
                      />
                    ) : (
                      <div className="blog-article-image-placeholder" />
                    )}
                    <div className="blog-article-body">
                      <h4>{a.ten_mon}</h4>
                      {a.category && (
                        <span className="article-category">{a.category}</span>
                      )}
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogSection;
