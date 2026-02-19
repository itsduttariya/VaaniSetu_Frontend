import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { translations } from "../translations";
import { apiService } from "../services/api";
import "./WelcomePage.css";

export default function WelcomePage() {
  const navigate = useNavigate();

  const currentLangCode = localStorage.getItem("selectedLanguage") || "en-IN";
  const t = translations[currentLangCode] || translations["en-IN"];
  const fallback = translations["en-IN"];

  // 1. Add a loading state (defaults to true)
  const [isLoading, setIsLoading] = useState(true);
  const hasPlayed = useRef(false);

  const getT = (path, key) => {
    return t[path]?.[key] || fallback[path]?.[key] || key;
  };

  useEffect(() => {
    if (hasPlayed.current) return;
    hasPlayed.current = true;

    const playWelcomeVoice = async () => {
      try {
        const textToSpeak = "Welcome to Vani Setu.";

        // Fetch the audio from the backend
        const audioBlob = await apiService.textToVoice(
          textToSpeak,
          currentLangCode,
        );
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        // 2. Wait until the audio data is loaded and ready to play
        audio.onloadeddata = () => {
          setIsLoading(false); // Hide the loader
          audio
            .play()
            .catch((err) => console.error("Audio playback prevented:", err));
        };
      } catch (error) {
        console.error("Error playing welcome voice via API:", error);
        setIsLoading(false); // Hide loader even if there is an error

        if ("speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(
            "Welcome to Vani Setu",
          );
          utterance.lang = currentLangCode;
          window.speechSynthesis.speak(utterance);
        }
      }
    };

    playWelcomeVoice();
  }, [currentLangCode]);

  // 3. Render the smooth loader if isLoading is true
  if (isLoading) {
    return (
      <div className="welcome-loader-container">
        <div className="professional-spinner"></div>
        <p className="loader-text">Preparing your experience...</p>
      </div>
    );
  }

  // 4. Render the actual page once loading is done
  return (
    <div className="welcome-container fade-in">
      <div className="welcome-bg-pattern"></div>

      <header className="welcome-header">
        <div className="logo-circle">
          <span className="logo-icon">🌉</span>
        </div>
        <h1>Vani Setu</h1>
        <p className="welcome-desc">
          {getT("welcome", "subtitle") ||
            "Your voice-powered bridge to government schemes. Speak in your language, find benefits, and apply instantly."}
        </p>
      </header>

      <div className="welcome-card-grid">
        <div className="welcome-card" onClick={() => navigate("/search")}>
          <div className="card-icon-box scheme-blue">
            <span>🎙️</span>
          </div>
          <div className="card-text">
            <h3>{getT("welcome", "findSchemeTitle") || "Voice Search"}</h3>
            <p>
              {getT("welcome", "findSchemeDesc") ||
                "Just speak to find schemes like 'Kisan Loan' or 'Pension'."}
            </p>
          </div>
          <div className="card-arrow">→</div>
        </div>
      </div>

      <footer className="welcome-footer">
        <button className="lang-change-btn" onClick={() => navigate("/")}>
          🌐 {getT("welcome", "changeLang") || "Change Language"}
        </button>
      </footer>
    </div>
  );
}
