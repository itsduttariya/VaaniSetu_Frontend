import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import VoiceAssistant from "../components/VoiceAssistant";
import { translations } from "../translations";
import "./SchemeSearch.css";

export default function SchemeSearch() {
  const navigate = useNavigate();
  const selectedLang = localStorage.getItem("selectedLanguage") || "en-IN";
  const t = translations[selectedLang]?.search || translations["en-IN"].search;

  // We now use an array of messages to track the conversation
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: t.status || "How can I help you find a government scheme today?",
      sender: "bot",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Ref to auto-scroll the chat to the bottom
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Unified function to handle both Voice and Text input
  const handleUserInput = async (text) => {
    if (!text.trim()) return;

    // 1. Add user's message to the screen instantly
    const userMsg = { id: Date.now(), text, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsProcessing(true);

    // 2. PHASE 2 PLACEHOLDER:
    // This is where we will send the text to Sarvam -> NER -> Intent.
    // For now, we simulate a smooth bot response delay.
    setTimeout(() => {
      const botMsg = {
        id: Date.now() + 1,
        text: `I heard you say: "${text}". I am analyzing this to find the best schemes. (Backend intelligence connecting in Phase 2!)`,
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsProcessing(false);
    }, 1500);
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    handleUserInput(inputText);
  };

  return (
    <div className="chat-page-wrapper">
      {" "}
      {/* NEW WRAPPER ADDED HERE */}
      <div className="chat-page-container">
        <header className="chat-header">
          <h1>{t.title || "Scheme Assistant"}</h1>
          <p>{t.sub || "Voice-powered assistance"}</p>
        </header>

        {/* The Scrollable Chat Area */}
        <div className="chat-window">
          <div className="chat-messages">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`chat-bubble-container ${msg.sender}`}
              >
                <div className={`chat-bubble ${msg.sender}`}>{msg.text}</div>
              </motion.div>
            ))}

            {/* Smooth Typing Indicator */}
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="chat-bubble-container bot"
              >
                <div className="chat-bubble bot typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* The Input Area fixed at the bottom */}
        <div className="chat-input-area">
          <VoiceAssistant
            onVoiceResult={handleUserInput}
            placeholder={t.status}
          />

          <div className="divider">
            <span>{t.or || "OR"}</span>
          </div>

          <form className="text-input-form" onSubmit={handleTextSubmit}>
            <input
              type="text"
              placeholder="Type your request here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isProcessing}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isProcessing}
              className="send-btn"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
