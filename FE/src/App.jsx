import React, { useState, useEffect, useCallback } from "react";
import { Route, Routes, useLocation, Navigate } from "react-router-dom";
import NavBar from "./components/NavBar/NavBar";
import Home from "./pages/Home/Home";
import Footer from "./components/Footer/Footer";
import LoginPopup from "./components/LoginPopup/LoginPopup";
import Profile from "./pages/Profile/Profile";
import Search from "./pages/Search/Search";
import Post from "./pages/Post/Post";
import Recipes from "./pages/Recipes/Recipes";
import DetailRecipes from "./components/DetailRecipes/DetailRecipes";
import PersonalLayout from "./pages/Personal/PersonalLayout";
import MyPosts from "./pages/Personal/MyPosts";
import MyFavorites from "./pages/Personal/MyFavorites";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminDashboard from "./pages/Admin/Dashboard";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import ForgotPassword from "./pages/ResetPassword/ForgotPassword";
import ChatBox from "./components/ChatBox/ChatBox";
import { Toaster } from "react-hot-toast";

const App = () => {
  const location = useLocation();
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);
  const [category, setCategory] = useState("All");

  const handleLogout = useCallback(() => {
    // ✅ Xóa tất cả localStorage trước khi reload
    localStorage.clear();
    // ✅ Reload trang để reset state
    window.location.href = "/";
  }, []);

  useEffect(() => {
    const loadUserProfile = async () => {
      const username = localStorage.getItem("username");
      const token = localStorage.getItem("accessToken");

      if (!username || !token) return;

      try {
        const urlBackend = import.meta.env.VITE_URL_BACKEND.replace(
          /\/?$/,
          "/"
        );
        const res = await fetch(
          `${urlBackend}api/user/profile_user_get_username_api/${username}/`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          console.error("Failed to load user profile:", res.status);
          handleLogout();
          return;
        }

        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error("Error loading user profile:", err);
        handleLogout();
      }
    };

    loadUserProfile();
  }, [handleLogout]);

  // Hide NavBar and Footer on admin pages
  const isAdminPage = location.pathname.startsWith("/admin");

  // Apply gradient background on all non-admin pages
  useEffect(() => {
    const className = "bg-soft-gradient";
    if (!isAdminPage) {
      document.body.classList.add(className);
    } else {
      document.body.classList.remove(className);
    }
    return () => document.body.classList.remove(className);
  }, [isAdminPage]);

  // Check admin permission
  const isAdmin =
    localStorage.getItem("accessToken") &&
    localStorage.getItem("is_staff") === "true";

  const hideChatBox =
    isAdminPage ||
    location.pathname.startsWith("/personal") ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "8px",
            background: "#fff",
            color: "#333",
            boxShadow:
              "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            padding: "12px 16px",
            fontSize: "14px",
            fontWeight: "500",
          },
          success: {
            style: {
              background: "#fff",
              border: "none",
              color: "#333",
            },
            iconTheme: {
              primary: "#4ade80",
              secondary: "#fff",
            },
          },
          error: {
            style: {
              background: "#fff",
              border: "none",
              color: "#333",
            },
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      {!isAdminPage && showLogin && (
        <LoginPopup setShowLogin={setShowLogin} setUser={setUser} />
      )}

      <div className="app">
        {!isAdminPage && (
          <NavBar setShowLogin={setShowLogin} user={user} setUser={setUser} />
        )}

        <Routes>
          {/* User pages */}
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route
            path="/post"
            element={
              <Post
                category={category}
                setCategory={setCategory}
                setShowLogin={setShowLogin}
                user={user}
              />
            }
          />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/recipes/:id" element={<DetailRecipes />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/reset-password/:uid/:token"
            element={<ResetPassword />}
          />
          <Route path="/personal" element={<PersonalLayout user={user} />}>
            <Route index element={<MyPosts user={user} />} />
            <Route path="my-posts" element={<MyPosts user={user} />} />
            <Route path="my-favorites" element={<MyFavorites user={user} />} />
            <Route
              path="profile"
              element={<Profile user={user} setUser={setUser} />}
            />
          </Route>

          {/* Admin pages */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/*"
            element={
              isAdmin ? (
                <AdminDashboard />
              ) : (
                <Navigate to="/admin/login" replace />
              )
            }
          />
        </Routes>
      </div>
      {!hideChatBox && <ChatBox />}
      {!isAdminPage && <Footer />}
    </>
  );
};

export default App;
