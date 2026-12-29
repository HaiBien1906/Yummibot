import React from "react";
import "./Footer.css";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="footer" id="footer">
      <div className="footer-content">
        <div className="footer-content-left">
          <img src={assets.logo1} className="logo1" alt="YummiBot Logo" />
          <p>
            Chúng tôi mang đến cho bạn những món ăn ngon, nhanh chóng và tiện lợi.
          </p>
          <div className="footer-social-icons">
            <img src={assets.facebook_icon} alt="Facebook" />
            <img src={assets.twitter_icon} alt="Twitter" />
            <img src={assets.linkedin_icon} alt="LinkedIn" />
          </div>
        </div>

        <div className="footer-content-center">
          <h2>DANH MỤC</h2>
          <ul>
            <li>
              <Link to="/" onClick={scrollToTop}>
                Trang chủ
              </Link>
            </li>
            <li>
              <Link to="/recipes" onClick={scrollToTop}>
                Công thức
              </Link>
            </li>
            <li>
              <Link to="/post" onClick={scrollToTop}>
                Bài viết
              </Link>
            </li>
            <li>
              <Link to="/search" onClick={scrollToTop}>
                Tìm kiếm
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-content-right">
          <h2>LIÊN HỆ</h2>
          <ul>
            <li>Email: toan@gmail.com</li>
            <li>Hotline: 0123 456 789</li>
            <li>Địa chỉ: 100 Nguyễn Thức Tự, Đà Nẵng</li>
          </ul>
        </div>
      </div>

      <hr />
      <p className="footer-copyright">
        © 2025 YummiBot. All Rights Reserved.
      </p>
    </div>
  );
};

export default Footer;
