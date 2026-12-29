import React, { useEffect, useState } from "react";
import "./FoodDisplay.css";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = () => {
  const [foods, setFoods] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  // const handleSeeMore = () => setShowAll(true);
  const urlAI = import.meta.env.VITE_URL_AI || "";

  useEffect(() => {
    const fetchTopFoods = async () => {
      try {
        // Fetch only 5 items from the AI endpoint
        const response = await fetch(`${urlAI}top-foods?limit=5`);
        const data = await response.json();
        if (data.results) {
          setFoods(data.results);
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopFoods();
  }, [urlAI]);

  if (loading) return <p>Đang tải dữ liệu...</p>;

  return (
    <div className="food-display">
      <h2>Công thức nổi bật</h2>
      <hr />
      <div className="food-display-list">
        {(showAll ? foods : foods.slice(0, 5)).map((item, index) => (
          <FoodItem
            key={index}
            name={item.ten_mon}
            description={item.mo_ta}
            image={item.anh}
            category={item.category}
            views={item.views}
            link={item.link}
          />
        ))}
      </div>

      {/* {!showAll && foods.length > 6 && (
        <div className="see-more">
          <button onClick={handleSeeMore}>See More</button>
        </div>
      )} */}
    </div>
  );
};

export default FoodDisplay;
