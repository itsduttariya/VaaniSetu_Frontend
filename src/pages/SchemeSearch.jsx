import React, { useState } from "react";
import VoiceAssistant from "../components/VoiceAssistant";
import { apiService } from "../services/api";
import { translations } from "../translations"; 
import { useNavigate } from "react-router-dom";
import "./SchemeSearch.css";

export default function SchemeSearch() {
  const navigate = useNavigate();
  const selectedLang = localStorage.getItem("selectedLanguage") || "en-IN";
  const t = translations[selectedLang]?.search || translations["en-IN"].search;

  const [isSearching, setIsSearching] = useState(false);
  const [matchedScheme, setMatchedScheme] = useState(null);
  const [searchStatus, setSearchStatus] = useState(t.status);
  const [inputText, setInputText] = useState("");

  const sampleSchemes = [
    { id: 1, title: "PM Kisan Tractor Yojana", benefit: "50% Subsidy on New Tractors", category: "Agriculture", tags: ["tractor", "loan", "machine", "farm"] },
    { id: 2, title: "Rashtriya Krishi Vikas Yojana", benefit: "Free High-Quality Seeds & Fertilizers", category: "Farming", tags: ["seed", "fertilizer", "free", "crop"] },
    { id: 3, title: "Pashu Kisan Credit Card", benefit: "Low-interest loans for Livestock", category: "Animal Husbandry", tags: ["cow", "buffalo", "animal", "loan", "milk"] }
  ];

  const processQuery = async (text) => {
    console.log("--- 🔍 SEARCH START ---");
    if (!text || !text.trim()) return;

    setIsSearching(true);
    setSearchStatus(text); // Show what user said
    setMatchedScheme(null);

    try {
      const [intentData, entities] = await Promise.all([
        apiService.getIntent(text),
        apiService.getEntities(text)
      ]);

      const textLower = text.toLowerCase();
      const match = sampleSchemes.find((scheme) => {
        const hasTagInText = scheme.tags.some((tag) => textLower.includes(tag));
        const hasTagInEntities = entities && Object.values(entities).some((val) => 
          typeof val === 'string' && scheme.tags.some(tag => val.toLowerCase().includes(tag))
        );
        return hasTagInText || hasTagInEntities;
      });

      if (match) {
        setMatchedScheme(match);
        setSearchStatus("✅ Match found!");
        
        try {
          // Use selectedLang for TTS so it speaks in the correct language
          const audioBlob = await apiService.textToVoice(
            `${match.title}. ${match.benefit}`, 
            selectedLang 
          );
          const audioURL = URL.createObjectURL(new Blob([audioBlob], { type: 'audio/wav' }));
          const audio = new Audio(audioURL);
          audio.play();
        } catch (e) { 
          console.warn("⚠️ TTS Error:", e); 
        }

      } else {
        setSearchStatus("❌ No scheme found.");
      }
    } catch (error) {
      console.error("❌ Search Fatal Error:", error);
      setSearchStatus("Error connecting to server.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    processQuery(inputText);
    setInputText("");
  };

  return (
    <div className="scheme-page-container">
      <header className="scheme-header">
        <h1>{t.title}</h1>
        <p>{t.sub}</p>
      </header>

      <div className="voice-section">
        <VoiceAssistant onVoiceResult={processQuery} />
      </div>

      <div className="divider"><span>{t.or}</span></div>

      <form className="text-input-section" onSubmit={handleTextSubmit}>
        <input 
          type="text" 
          placeholder={t.status} 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isSearching}
        />
        <button type="submit" disabled={!inputText.trim() || isSearching}>
          {isSearching ? "..." : t.btn}
        </button>
      </form>

      <div className="results-section">
        <p className="status-text">{searchStatus}</p>
        {isSearching && <div className="loader"></div>}
        
        {matchedScheme && (
          <div className="scheme-card-result animate-in">
            <div className="scheme-badge">{matchedScheme.category}</div>
            <h2>{matchedScheme.title}</h2>
            <p className="scheme-benefit">{matchedScheme.benefit}</p>
            
            {/* NEW PROCEED BUTTON */}
            <button 
                className="proceed-btn" 
                onClick={() => navigate("/upload")}
            >
                Proceed with this Scheme →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}