import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPopup.css";
import { assets } from "../../assets/assets";

const LoginPopup = ({ setShowLogin, setUser }) => {
  const navigate = useNavigate();
  const [currState, setCurrState] = useState("Login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const urlBackend = import.meta.env.VITE_URL_BACKEND?.trim().replace(/\/?$/, "/");
  const googleButtonRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (window.google && clientId) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCallback,
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
      });
    }
  }, []);

  const handleGoogleCallback = async (response) => {
    const idToken = response.credential;

    try {
      const res = await fetch(`${urlBackend}api/auth/google/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token_google: idToken }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "Google login failed");

      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      localStorage.setItem("username", data.username);

      setUser(data.user);
      alert("Đăng nhập Google thành công!");
      setShowLogin(false);
    } catch (err) {
      console.error(err);
      alert("Đăng nhập Google thất bại!");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let url = "";
      let body = {};

      if (currState === "Login") {
        url = `${urlBackend}api/token/`;
        body = { username, password };
      } else if (currState === "Sign Up") {
        if (password !== confirmPassword) {
          alert("Mật khẩu không khớp!");
          return;
        }

        url = `${urlBackend}api/auth/register/`;
        body = {
          username,
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          profile: {
            birthday: "2000-01-01",
            address: "",
            phone_number: "",
            avatar: null,
          },
        };
      }

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "Request failed");
      }

      if (currState === "Login") {
        localStorage.setItem("accessToken", data.access);
        localStorage.setItem("refreshToken", data.refresh);
        localStorage.setItem("username", username);

        const token = data.access;

        try {
          const profileRes = await fetch(
            `${urlBackend}api/user/profile_user_get_username_api/${username}/`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!profileRes.ok) {
            throw new Error("Failed to fetch profile after login");
          }

          const profileData = await profileRes.json();

          if (profileData?.profile?.avatar) {
            profileData.profile.avatar = profileData.profile.avatar.startsWith("http")
              ? profileData.profile.avatar
              : `${urlBackend}${profileData.profile.avatar}`;
          }

          setUser(profileData);
        } catch (err) {
          console.error("Không thể lấy profile sau khi đăng nhập:", err);
          setUser({ username });
        }

        alert("Đăng nhập thành công!");
        setShowLogin(false);
      } else {
        alert("Đăng ký thành công! Bạn có thể đăng nhập ngay.");
        setCurrState("Login");
      }
    } catch (error) {
      console.error("Lỗi:", error);
      alert("Có lỗi xảy ra! Vui lòng thử lại.");
    }
  };

  return (
    <div className="login-popup">
      <form className="login-popup-container" onSubmit={handleSubmit}>
        <div className="login-popup-title">
          <h2>{currState}</h2>
          <img
            src={assets.cross_icon}
            onClick={() => setShowLogin(false)}
            alt="close"
          />
        </div>

        <div className="login-popup-inputs">
          {currState === "Sign Up" && (
            <>
              <input
                type="text"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </>
          )}

          <input
            type="text"
            placeholder="Your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {currState === "Sign Up" && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}
        </div>

        <button type="submit">
          {currState === "Sign Up" ? "Create account" : "Login"}
        </button>

        {currState === "Login" && (
          <>
            <div className="login-popup-forgot">
              <span onClick={() => {
                setShowLogin(false);
                navigate("/forgot-password");
              }}>
                Forgot password?
              </span>
            </div>

            <div className="divider">OR</div>
            <div ref={googleButtonRef}></div>
          </>
        )}

        {currState === "Login" ? (
          <p>
            Create a new account?
            <span onClick={() => setCurrState("Sign Up")}> Click here </span>
          </p>
        ) : (
          <p>
            Already have an account?
            <span onClick={() => setCurrState("Login")}> Login here </span>
          </p>
        )}
      </form>
    </div>
  );
};

export default LoginPopup;