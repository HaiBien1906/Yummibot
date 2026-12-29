import React from "react";
import "./IntroduceSection.css";

const IntroduceSection = () => {
  return (
    <div className="intro-container">
      <div className="intro-image">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836"
          alt="intro"
        />
      </div>

      <div className="intro-content">
        <h2>Giới thiệu về YummiBot</h2>
        <p>
          YummiBot là trợ lý nấu ăn thông minh giúp bạn khám phá công thức món
          ăn mới, gợi ý bữa ăn phù hợp khẩu vị, và quản lý thực phẩm trong bếp
          một cách dễ dàng. Trải nghiệm nấu ăn trở nên thú vị và tiện lợi hơn
          bao giờ hết.
        </p>
        <button className="intro-btn">Khám phá ngay</button>
      </div>
    </div>
  );
};

export default IntroduceSection;
