import React, { useState, useRef } from "react";
import { apiService } from "../services/api";
import "./VoiceAssistant.css";

export default function VoiceAssistant({ onVoiceResult, placeholder = "Speak in any language..." }) {
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState(placeholder);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    console.log("🎤 Mic: Requesting access...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log("✅ Mic: Access granted.");
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        console.log("📦 Mic: Data chunk received:", e.data.size);
        audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        console.log("⏹ Mic: Stopped. Creating Blob...");
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        console.log("📄 Mic: Blob size:", audioBlob.size);
        
        setStatus("Translating audio...");
        
        try {
          console.log("🚀 API: Sending audio to backend...");
          const resultText = await apiService.voiceToText(audioBlob);
          console.log("📩 API Response (Text):", resultText);
          
          if (onVoiceResult) {
            onVoiceResult(resultText);
          }
          setStatus("Done!");
        } catch (err) {
          console.error("❌ API Error (VoiceToText):", err);
          setStatus("Error processing audio");
        }
        stream.getTracks().forEach(t => {
          t.stop();
          console.log("🔌 Mic: Track stopped.");
        });
      };

      mediaRecorderRef.current.start();
      setIsListening(true);
      setStatus("Listening...");
    } catch (err) {
      console.error("❌ Mic Fatal Error:", err);
      setStatus("Mic access denied");
    }
  };

  const toggleListening = () => {
    if (isListening) {
      console.log("🖱 Stop clicked");
      mediaRecorderRef.current.stop();
      setIsListening(false);
    } else {
      console.log("🖱 Start clicked");
      startRecording();
    }
  };

  return (
    <div className="voice-assistant-container">
      <div className={`mic-circle ${isListening ? "pulsing" : ""}`} onClick={toggleListening}>
        <span className="mic-icon">{isListening ? "⏹" : "🎤"}</span>
      </div>
      <p className="voice-status">{status}</p>
    </div>
  );
}