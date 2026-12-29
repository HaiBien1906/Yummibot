import React from "react";
import "./FeaturesSection.css";
import { Sparkles, Timer, ChefHat, Utensils } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: <ChefHat size={40} />,
      title: "Công thức chuẩn xác",
      desc: "Hàng trăm công thức nấu ăn được hướng dẫn chi tiết và dễ hiểu.",
    },
    {
      icon: <Sparkles size={40} />,
      title: "Gợi ý món ăn thông minh",
      desc: "AI hỗ trợ gợi ý món ăn dựa trên khẩu vị và sở thích của bạn.",
    },
    {
      icon: <Timer size={40} />,
      title: "Tiết kiệm thời gian",
      desc: "Tìm món phù hợp chỉ trong vài giây với hệ thống lọc thông minh.",
    },
    {
      icon: <Utensils size={40} />,
      title: "Đa dạng ẩm thực",
      desc: "Khám phá nhiều loại món ăn nhiều vùng miền.",
    },
  ];

  return (
    <div className="features-container">
      <h2 className="features-title">Lợi ích nổi bật</h2>

      <div className="features-grid">
        {features.map((item, index) => (
          <div className="feature-card" key={index}>
            <div className="feature-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturesSection;
