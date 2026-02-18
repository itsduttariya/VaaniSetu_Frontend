import "./LanguageSelect.css";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { translations } from "../translations"; 

export default function LanguageSelect() {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState(localStorage.getItem("selectedLanguage") || null);
  const [availableVoices, setAvailableVoices] = useState([]);

  // Load available voices on mount (fixes Chrome issue)
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
    };
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // --- DYNAMIC UI TEXT ---
  // If selectedLang is null, it defaults to English UI
  const t = translations[selectedLang] || translations["en-IN"] || {
    languagePage: {
      heading: "Select Your Language",
      subHeading: "Choose the language you are most comfortable with",
      continue: "Continue"
    }
  };

  const languages = [
    { code: "en-IN", label: "English" },
    { code: "hi-IN", label: "हिंदी" },
    { code: "bn-IN", label: "বাংলা" },
    { code: "te-IN", label: "తెలుగు" },
    { code: "mr-IN", label: "मराठी" },
    { code: "ta-IN", label: "தமிழ்" },
    { code: "ur-IN", label: "اردو" },
    { code: "gu-IN", label: "ગુજરાતી" },
    { code: "kn-IN", label: "ಕನ್ನಡ" },
    { code: "or-IN", label: "ଓଡ଼ିଆ" }, 
    { code: "ml-IN", label: "മലയാളം" },
    { code: "pa-IN", label: "ਪੰਜਾਬੀ" },
    { code: "as-IN", label: "অসমীয়া" }, 
    { code: "ma-IN", label: "मैथिली" },
    { code: "sa-IN", label: "संस्कृतम्" },
    { code: "ne-NP", label: "नेपाली" },
    { code: "sd-IN", label: "سنڌي" },
    { code: "ks-IN", label: "कश्मीरी" },
    { code: "kok-IN", label: "कोंकणी" },
    { code: "doi-IN", label: "डोगरी" },
    { code: "mni-IN", label: "মৈতৈলোন্" },
    { code: "sat-IN", label: "ᱥᱟᱱᱛᱟᱲᱤ" },
    { code: "brx-IN", label: "बड़ो" },
  ];

  const handleLanguageClick = (langCode, langLabel) => {
    setSelectedLang(langCode);
    localStorage.setItem("selectedLanguage", langCode); // Save immediately for UI update

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); 
      const utterance = new SpeechSynthesisUtterance(langLabel);
      utterance.lang = langCode;
      utterance.rate = 0.9; 

      const matchingVoice = availableVoices.find(
        (voice) => voice.lang === langCode || voice.lang.includes(langCode.split('-')[0])
      );

      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleContinue = () => {
    if (!selectedLang) return;
    // FIXED: Now navigates to Search instead of skipping to Upload
    navigate("/welcome"); 
  };

  return (
    <div className="lang-page">
      <div className="lang-card">
        <h1 className="lang-title">{t.languagePage?.heading || "Select Your Language"}</h1>
        <p className="lang-subtitle">{t.languagePage?.subHeading || "Choose the language you are most comfortable with"}</p>

        <div className="lang-grid">
          {languages.map((lang) => (
            <button
              key={lang.code}
              className={`lang-item ${selectedLang === lang.code ? "selected" : ""}`}
              onClick={() => handleLanguageClick(lang.code, lang.label)}
            >
              {lang.label}
            </button>
          ))}
        </div>

        <div className="lang-footer">
          <button
            className="continue-btn"
            onClick={handleContinue}
            disabled={!selectedLang}
          >
            {t.languagePage?.continue || "Continue"} <span className="arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}