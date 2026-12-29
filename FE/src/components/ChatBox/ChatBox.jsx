import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import "./Chatbox.css";

const Chatbox = () => {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  // ✅ LOAD messages từ localStorage
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chat_messages");
    return saved
      ? JSON.parse(saved)
      : [
          {
            type: "bot",
            text: "Xin chào! Mình là YummiBot - trợ lý AI nấu ăn của bạn. Bạn muốn tìm công thức món gì hôm nay?",
          },
        ];
  });

  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // ✅ LOAD / SAVE conversationId
  const [conversationId] = useState(() => {
    const savedId = localStorage.getItem("conversation_id");
    if (savedId) return savedId;

    const newId = `conv_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    localStorage.setItem("conversation_id", newId);
    return newId;
  });

  const messagesEndRef = useRef(null);

  const API_BASE_URL = import.meta.env.VITE_URL_AI;

  const suggestions = [
    "Món phở bò",
    "Món cá chiên giòn",
    "Món lợn xào sả ớt",
    "Món bún chả",
    "Món gà nướng",
    "Món cá kho",
  ];

  // ✅ AUTO SAVE messages
  useEffect(() => {
    localStorage.setItem("chat_messages", JSON.stringify(messages));
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ⭐ API CALL
  const callChatAPI = async (message) => {
    try {
      const response = await fetch(`${API_BASE_URL}chatbot/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message,
          conversation_id: conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = { type: "user", text: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await callChatAPI(text.trim());

      const botResponse = {
        type: "bot",
        text: response.response,
        dishes: response.dishes || [],
      };

      setMessages((prev) => [...prev, botResponse]);

      if (response.dishes?.length > 0) {
        const dishesMessage = {
          type: "bot",
          text: "Đây là một số món ăn phù hợp:",
          dishes: response.dishes,
          isDishList: true,
        };
        setMessages((prev) => [...prev, dishesMessage]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          text: "Xin lỗi, tôi đang gặp sự cố kết nối. Vui lòng thử lại sau.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  // ⭐ HIỂN THỊ DANH SÁCH MÓN — ĐÃ SỬA THÀNH LINK FE
  const renderDishes = (dishes) => {
    if (!dishes || dishes.length === 0) return null;

    return (
      <div className="dishes-list">
        {dishes.map((dish, idx) => (
          <div key={idx} className="dish-card">
            {dish.anh && (
              <img src={dish.anh} alt={dish.ten_mon} className="dish-image" />
            )}

            <div className="dish-name">{dish.ten_mon}</div>

            <div className="dish-ingredients">
              Nguyên liệu: {dish.ingredients}
            </div>

            {/* ⭐ Nút chuyển qua FE */}
            {dish.id && (
              <button
                className="dish-link"
                onClick={() => navigate(`/recipes/${dish.id}`)}
              >
                ➜ Xem công thức chi tiết
              </button>
            )}

            {dish.score && (
              <div className="dish-score">
                Độ phù hợp: {(dish.score * 100).toFixed(0)}%
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="chat-container">
      {!isOpen && (
        <div className="chat-button-wrapper">
          <button className="chat-button" onClick={() => setIsOpen(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
              <line x1="6" y1="17" x2="18" y2="17" />
              <line x1="12" y1="13" x2="12" y2="21" />
            </svg>
          </button>

          <div className="notification-bubble">
            <p className="notification-text">Xin chào! Cần hỗ trợ nấu ăn?</p>
            <div className="notification-arrow"></div>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="chatbox">
          <div className="chat-header">
            <div className="header-left">
              <div className="header-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
                  <line x1="6" y1="17" x2="18" y2="17" />
                  <line x1="12" y1="13" x2="12" y2="21" />
                </svg>
              </div>
              <div className="header-info">
                <h3>YummiBot</h3>
                <p>Trợ lý nấu ăn thông minh</p>
              </div>
            </div>
            <button className="close-button" onClick={() => setIsOpen(false)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="messages-area">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.type}`}>
                <div className="message-content">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                  {msg.isDishList && renderDishes(msg.dishes)}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="typing-indicator">
                <div className="typing-content">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="suggestions">
                <p className="suggestions-label">Gợi ý cho bạn:</p>
                <div className="suggestions-grid">
                  {suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      className="suggestion-btn"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="input-area">
            <div className="input-wrapper">
              <input
                type="text"
                className="message-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Nhập câu hỏi của bạn..."
                disabled={isTyping}
              />
              <button
                className="send-button"
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isTyping}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <p className="disclaimer">
              AI có thể mắc lỗi. Hãy kiểm tra thông tin quan trọng.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbox;
