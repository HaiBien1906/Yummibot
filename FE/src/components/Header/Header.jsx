import React, { useState, useEffect } from "react";
import Slider from "react-slick";
import axios from "axios";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./Header.css";

const Header = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          "http://127.0.0.1:8000/api/slide/get_slides_all_api/"
        );
        
        // Lọc slides active và sắp xếp theo order (nếu có)
        const activeSlides = response.data
          .filter(slide => slide.is_active !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        
        setSlides(activeSlides);
        setError(null);
      } catch (err) {
        console.error("Error fetching slides:", err);
        setError("Không thể tải slides");
      } finally {
        setLoading(false);
      }
    };

    fetchSlides();
  }, []);

  const settings = {
    dots: true,
    infinite: slides.length > 1,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: slides.length > 1,
    autoplaySpeed: 4000,
    arrows: slides.length > 1,
    fade: true,
    lazyLoad: false,
    pauseOnHover: true,
    adaptiveHeight: false,
  };

  if (loading) {
    return (
      <div className="header-slider-loading">
        <div className="spinner"></div>
        <p>Đang tải...</p>
      </div>
    );
  }

  if (error || slides.length === 0) {
    return (
      <div className="header-slider-error">
        <p>{error || "Không có slides để hiển thị"}</p>
      </div>
    );
  }

  return (
    <div className="header-slider">
      <Slider {...settings}>
        {slides.map((slide) => (
          <div key={slide.id} className="header">
            <div className="header-image-wrapper">
              {slide.image_slide && slide.image_slide.trim() ? (
                <img
                  src={`http://127.0.0.1:8000${slide.image_slide}`}
                  alt={slide.title || "Slide"}
                  loading="eager"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.style.background = 
                      'linear-gradient(45deg, #ff9a9e, #fad0c4)';
                  }}
                />
              ) : (
                <div className="header-placeholder" />
              )}
              <div className="header-overlay"></div>
            </div>

            <div className="header-contents">
              <h2>{slide.title}</h2>
              {slide.description && <p>{slide.description}</p>}
              {/* <button className="header-btn">Get Started</button> */}
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default Header;