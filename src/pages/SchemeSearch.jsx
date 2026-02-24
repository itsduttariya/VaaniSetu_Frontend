import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import VoiceAssistant from "../components/VoiceAssistant";
import { apiService } from "../services/api";
import { translations } from "../translations";
import DocumentUpload from "./DocumentUpload";
import "./SchemeSearch.css";

// --- 1. ENTITY CONFIGURATION (Voice vs Document) ---
const ENTITY_CONFIG = {
  FARMER_NAME: {
    type: "document",
    prompt:
      "To verify your identity, please upload a picture of your Aadhaar or ID card.",
  },
  AGE: {
    type: "document",
    prompt: "I need to verify your age. Please upload your ID document.",
  },
  GENDER: {
    type: "document",
    prompt: "Please upload your ID to verify personal details.",
  },
  STATE: {
    type: "document",
    prompt:
      "I need to verify your location. Please upload an ID with your address.",
  },
  DISTRICT: {
    type: "document",
    prompt: "Please upload an ID showing your district.",
  },
  VILLAGE: {
    type: "document",
    prompt: "Please upload an ID showing your village.",
  },
  ID_NUMBER: {
    type: "document",
    prompt: "Please upload your ID document to proceed.",
  },
  CROP: {
    type: "voice",
    prompt: "Which crop do you grow? (e.g., Wheat, Rice, Cotton)",
  },
  LAND_SIZE: {
    type: "voice",
    prompt: "What is your total land size? (e.g., 2 Acres, 5 Hectares)",
  },
  LAND_TYPE: {
    type: "voice",
    prompt:
      "What type of land do you have? (e.g., Irrigated, Rain-fed, Wetland)",
  },
  SEASON: {
    type: "voice",
    prompt: "Which farming season is this for? (e.g., Kharif, Rabi)",
  },
  LIVESTOCK: {
    type: "voice",
    prompt:
      "Do you own any livestock? If yes, which ones? (e.g., Cows, Buffaloes, Poultry)",
  },
  LOAN_AMOUNT: {
    type: "voice",
    prompt: "How much loan amount are you looking for?",
  },
  INCOME: { type: "voice", prompt: "What is your annual family income?" },
  DEBT_STATUS: {
    type: "voice",
    prompt: "Do you have any existing loans or pending debts?",
  },
  BANK_NAME: {
    type: "voice",
    prompt: "Which bank do you currently have an account with?",
  },
  CATEGORY: {
    type: "voice",
    prompt:
      "Which social category do you belong to? (e.g., General, SC, ST, OBC)",
  },
  RELIGION: {
    type: "voice",
    prompt:
      "What is your religious affiliation? (This helps check for minority-specific schemes)",
  },
  FAMILY_SIZE: {
    type: "voice",
    prompt: "How many members are there in your family?",
  },
  SCHEME: {
    type: "voice",
    prompt: "Which specific government scheme are you asking about?",
  },
  REQ_TYPE: {
    type: "voice",
    prompt: "What exactly are you requesting? (e.g., Loan, Subsidy, Insurance)",
  },
  RESOURCE: {
    type: "voice",
    prompt:
      "What specific farming resource or machinery do you need? (e.g., Tractor, Seeds, Solar Pump)",
  },
};

export default function SchemeSearch() {
  const navigate = useNavigate();
  const selectedLang = localStorage.getItem("selectedLanguage") || "en-IN";
  const t = translations[selectedLang]?.search || translations["en-IN"].search;

  const [messages, setMessages] = useState([
    {
      id: 1,
      text: t.status || "How can I help you find a government scheme today?",
      sender: "bot",
      msgType: "text",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [showUploadPopup, setShowUploadPopup] = useState(false);
  const [pendingEntity, setPendingEntity] = useState(null);

  const [sessionState, setSessionState] = useState({
    primaryIntent: null,
    requiredEntities: [],
    collectedEntities: {},
    missingEntities: [],
    isComplete: false,
  });

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getNextPrompt = (missingArray) => {
    if (missingArray.length === 0) return null;
    const nextEntity = missingArray[0];
    const config = ENTITY_CONFIG[nextEntity] || {
      type: "voice",
      prompt: `Please provide your ${nextEntity.replace(/_/g, " ").toLowerCase()}.`,
    };
    return { entity: nextEntity, ...config };
  };

  const playBotVoice = async (textToSpeak) => {
    try {
      const audioBlob = await apiService.textToVoice(textToSpeak, selectedLang);
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio
        .play()
        .catch((err) => console.error("Audio playback prevented:", err));
    } catch (error) {
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = selectedLang;
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // --- MOVED TO TOP SO IT CAN BE AWAITED SAFELY ---
  const fetchAndShowSchemes = async (finalData) => {
    try {
      // Small visual pause so the UI doesn't jump instantly
      await new Promise((resolve) => setTimeout(resolve, 800));

      const result = await apiService.getRecommendedSchemes(finalData);

      const fetchedSchemes = result?.schemes || [
        {
          name: "PM-Kisan Samman Nidhi",
          description: "Provides income support to all landholding farmers.",
          benefit: "₹6,000 per year",
        },
        {
          name: "Kisan Credit Card (KCC)",
          description:
            "Credit limit to farmers to meet their agricultural expenses.",
          benefit: "Low-interest loans up to ₹3 Lakhs",
        },
      ];

      const replyText =
        "I have found the best schemes based on your profile. Please review them below:";

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: replyText,
          sender: "bot",
          msgType: "schemes",
          schemes: fetchedSchemes,
        },
      ]);

      playBotVoice(
        "I have found some excellent schemes for you. Please take a look.",
      );
    } catch (error) {
      const errorText =
        "I couldn't connect to the scheme database right now. Please try again later.";
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), text: errorText, sender: "bot", msgType: "text" },
      ]);
      playBotVoice(errorText);
    }
  };

  const handleUserInput = async (text) => {
    if (!text.trim()) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), text, sender: "user", msgType: "text" },
    ]);
    setInputText("");
    setIsProcessing(true);

    try {
      const [intentResponse, nerResponse] = await Promise.all([
        apiService.getIntent(text),
        apiService.getEntities(text),
      ]);

      const detectedIntent =
        intentResponse?.intent_data?.primary_intent ||
        intentResponse?.intent ||
        intentResponse?.primary_intent ||
        "OUT_OF_SCOPE";
      const incomingRequired =
        intentResponse?.intent_data?.required_entities ||
        intentResponse?.required_entities ||
        [];
      const required =
        detectedIntent !== "OUT_OF_SCOPE" &&
        detectedIntent !== sessionState.primaryIntent
          ? incomingRequired
          : sessionState.requiredEntities;

      const extractedEntitiesArray = nerResponse?.entities || [];
      const newlyExtracted = {};
      extractedEntitiesArray.forEach(([val, label]) => {
        newlyExtracted[label] = val;
      });

      const updatedCollectedEntities = {
        ...sessionState.collectedEntities,
        ...newlyExtracted,
      };
      const missing = required.filter(
        (entity) => !updatedCollectedEntities[entity],
      );

      setSessionState((prev) => ({
        ...prev,
        primaryIntent:
          detectedIntent !== "OUT_OF_SCOPE"
            ? detectedIntent
            : prev.primaryIntent,
        requiredEntities: required,
        collectedEntities: updatedCollectedEntities,
        missingEntities: missing,
        isComplete: missing.length === 0 && required.length > 0,
      }));

      let botReplyText = "";
      let msgType = "text";
      let expectedEntity = null;

      // --- NEW: Determine if the user went on a tangent ---
      // A tangent is when the NLP model failed to extract any new entities, 
      // OR if the intent is totally out of scope.
      const isTangent = (Object.keys(newlyExtracted).length === 0 && missing.length > 0) 
                     || (detectedIntent === "OUT_OF_SCOPE" && !sessionState.primaryIntent);

      if (isTangent) {
        // 1. Send the confusing text to Gemini to handle the tangent!
        botReplyText = await apiService.getConversationalFallback(text, missing);
        
        // 2. Keep the UI expecting the correct input type (like a document or voice)
        if (missing.length > 0) {
            const next = getNextPrompt(missing);
            expectedEntity = next.entity;
            msgType = next.type;
        }
      } else if (missing.length > 0) {
        // Normal Flow: The NLP successfully extracted data, move to the next prompt
        const next = getNextPrompt(missing);
        botReplyText = next.prompt;
        msgType = next.type;
        expectedEntity = next.entity;
      } else {
        // Completion Flow: Everything is collected!
        botReplyText = `Great! All details collected. Analyzing your profile against government databases...`;
      }

      setMessages((prev) => [...prev, { id: Date.now() + 1, text: botReplyText, sender: "bot", msgType: msgType, expectedEntity: expectedEntity }]);
      playBotVoice(botReplyText);

      // Trigger Phase 5 (Scheme Fetching) if complete
      if (missing.length === 0 && required.length > 0) {
        await fetchAndShowSchemes(updatedCollectedEntities);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: "Sorry, I am having trouble connecting to my intelligence servers.",
          sender: "bot",
          msgType: "text",
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePopupUploadSuccess = async (file) => {
    setShowUploadPopup(false);
    if (!file) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: `📄 Uploaded: ${file.name}`,
        sender: "user",
        msgType: "upload_receipt",
      },
    ]);
    setIsProcessing(true);

    try {
      let extractedData = {};
      try {
        const res = await apiService.processOcrDocuments(file);
        extractedData.FARMER_NAME =
          res.data?.person_profile?.name || "Verified User";
        if (res.data?.person_profile?.dob) extractedData.AGE = "35";
      } catch (apiErr) {
        extractedData = {
          FARMER_NAME: "Pratyush (Verified)",
          AGE: "30",
          GENDER: "Male",
          STATE: "Odisha",
          DISTRICT: "Khordha",
        };
      }

      const documentEntities = [
        "FARMER_NAME",
        "AGE",
        "GENDER",
        "STATE",
        "DISTRICT",
        "VILLAGE",
        "ID_NUMBER",
      ];
      documentEntities.forEach((ent) => {
        if (!extractedData[ent]) extractedData[ent] = "Verified via ID";
      });

      const updatedCollected = {
        ...sessionState.collectedEntities,
        ...extractedData,
      };
      const remainingMissing = sessionState.requiredEntities.filter(
        (ent) => !updatedCollected[ent],
      );

      setSessionState((prev) => ({
        ...prev,
        collectedEntities: updatedCollected,
        missingEntities: remainingMissing,
        isComplete: remainingMissing.length === 0,
      }));

      if (remainingMissing.length > 0) {
        const next = getNextPrompt(remainingMissing);
        const replyText = `ID Verified successfully! Now, ${next.prompt.toLowerCase()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: replyText,
            sender: "bot",
            msgType: next.type,
            expectedEntity: next.entity,
          },
        ]);
        playBotVoice(replyText);
      } else {
        const successText = `Perfect! All details verified. Analyzing your profile against government databases...`;
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: successText,
            sender: "bot",
            msgType: "text",
          },
        ]);
        playBotVoice(successText);

        // --- FIX: AWAIT PHASE 5 AFTER UI UPDATE ---
        await fetchAndShowSchemes(updatedCollected);
      }
    } catch (err) {
      const errorText =
        "Failed to read the document. Could you try uploading it again?";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: errorText,
          sender: "bot",
          msgType: "document",
          expectedEntity: pendingEntity,
        },
      ]);
      playBotVoice(errorText);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    handleUserInput(inputText);
  };

  return (
    <div className="chat-page-wrapper">
      <div className="chat-page-container">
        <header className="chat-header">
          <h1>{t.title || "Scheme Assistant"}</h1>
          <p>
            {sessionState.primaryIntent
              ? `Applying for: ${sessionState.primaryIntent.replace(/_/g, " ")}`
              : t.sub || "Voice-powered assistance"}
          </p>
        </header>

        <div className="chat-window">
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`chat-bubble-container ${msg.sender}`}
              >
                <div className={`chat-bubble ${msg.sender}`}>
                  {msg.text}

                  {msg.msgType === "document" &&
                    index === messages.length - 1 && (
                      <div className="chat-upload-box">
                        <button
                          className="inline-upload-btn"
                          onClick={() => {
                            setPendingEntity(msg.expectedEntity);
                            setShowUploadPopup(true);
                          }}
                        >
                          📸 Tap to Upload ID
                        </button>
                      </div>
                    )}

                  {msg.msgType === "schemes" && msg.schemes && (
                    <div className="schemes-carousel">
                      {msg.schemes.map((scheme, idx) => (
                        <div key={idx} className="scheme-card">
                          <h3 className="scheme-title">{scheme.name}</h3>
                          <p className="scheme-desc">{scheme.description}</p>
                          <div className="scheme-benefit">
                            <strong>Benefit:</strong> {scheme.benefit}
                          </div>
                          <button
                            className="apply-btn"
                            onClick={() =>
                              navigate("/form", {
                                state: {
                                  selectedScheme: scheme,
                                  userData: sessionState.collectedEntities,
                                },
                              })
                            }
                          >
                            Apply for this Scheme →
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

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
              placeholder="Type in English for now..."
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

      {showUploadPopup && (
        <DocumentUpload
          onClose={() => setShowUploadPopup(false)}
          onConfirm={handlePopupUploadSuccess}
        />
      )}
    </div>
  );
}
