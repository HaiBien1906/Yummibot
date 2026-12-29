import React from "react";
import "./Home.css";
import Header from "../../components/Header/Header";
// import ExploreMenu from "../../components/ExploreMenu/ExploreMenu";
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import IntroduceSection from "../../components/IntroduceSection/IntroduceSection";
import FeaturesSection from "../../components/FeaturesSection/FeaturesSection";
import HeroSearchSection from "../../components/HeroSearchSection/HeroSearchSection";
import BlogSection from "../../components/BlogSection/BlogSection";

const Home = () => {
  const [category, setCategory] = React.useState("All");

  return (
    <div className="home-wrapper">
      <Header />
      <HeroSearchSection />
      <IntroduceSection />
      <FeaturesSection />
      {/* <FoodDisplay category={category} /> */}
      <BlogSection />
    </div>
  );
};

export default Home;
