import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { translations } from "../translations";
import "./WelcomePage.css";

export default function WelcomePage() {
  const navigate = useNavigate();
  
  const currentLangCode = localStorage.getItem("selectedLanguage") || "en-IN";
  const t = translations[currentLangCode] || translations["en-IN"];
  const fallback = translations["en-IN"];

  const getT = (path, key) => {
    return t[path]?.[key] || fallback[path]?.[key] || key;
  };

  useEffect(() => {
    const welcomeMsg = `Welcome to Vani Setu. ${getT('welcome', 'subGreeting')}`;
    speakText(welcomeMsg);
  }, []);

  const speakText = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLangCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="welcome-container">
      <div className="welcome-bg-pattern"></div>

      <header className="welcome-header">
        <div className="logo-circle">
          <span className="logo-icon">🌉</span>
        </div>
        <h1>Vani Setu</h1>
        {/* Updated Subtitle with descriptive text */}
        <p className="welcome-desc">
          {getT('welcome', 'subtitle') || "Your voice-powered bridge to government schemes. Speak in your language, find benefits, and apply instantly."}
        </p>
      </header>

      <div className="welcome-card-grid">
        <div className="welcome-card" onClick={() => navigate("/search")}>
          <div className="card-icon-box scheme-blue">
            <span>🎙️</span>
          </div>
          <div className="card-text">
            <h3>{getT('welcome', 'findSchemeTitle') || "Voice Search"}</h3>
            <p>{getT('welcome', 'findSchemeDesc') || "Just speak to find schemes like 'Kisan Loan' or 'Pension'."}</p>
          </div>
          <div className="card-arrow">→</div>
        </div>        
      </div>

      <footer className="welcome-footer">
        <button className="lang-change-btn" onClick={() => navigate("/")}>
          🌐 {getT('welcome', 'changeLang') || "Change Language"}
        </button>
      </footer>
    </div>
  );
}