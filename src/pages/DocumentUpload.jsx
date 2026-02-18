import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createWorker } from 'tesseract.js'; // Added local OCR
import { translations } from "../translations"; 
import "./DocumentUpload.css";

export default function DocumentUpload() {
  const navigate = useNavigate();
  
  // --- LOCALIZATION SETUP WITH FALLBACK ---
  const currentLangCode = localStorage.getItem("selectedLanguage") || "en-IN";
  const target = translations[currentLangCode] || translations["en-IN"];
  const fallback = translations["en-IN"];

  const getT = (path, key) => {
    return target[path]?.[key] || fallback[path]?.[key] || key;
  };

  const [step, setStep] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState(null); 
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [frontFile, setFrontFile] = useState(null);
  const [backFile, setBackFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    dob: "",
    idNumber: "",
    address: "",
  });

  const docOptions = [
    { id: "aadhar", label: target.docs?.aadhar || "Aadhaar Card", color: "#1A56DB", image: "https://upload.wikimedia.org/wikipedia/en/c/cf/Aadhaar_Logo.svg" },
    { id: "pan", label: target.docs?.pan || "PAN Card", color: "#0891b2", image: "https://cdn-icons-png.flaticon.com/512/825/825590.png" },
    { id: "voter", label: target.docs?.voter || "Voter ID", color: "#ea580c", image: "/voter-id.png" },
    { id: "ration", label: target.docs?.ration || "Ration Card", color: "#ca8a04", image: "https://cdn-icons-png.flaticon.com/512/2910/2910756.png" },
  ];

  const handleDocSelect = (doc) => {
    setSelectedDoc(doc);
    const voiceMsg = (target.voice?.selectDoc || "Selected {doc}").replace("{doc}", doc.label);
    speakText(voiceMsg);
    setStep(2);
  };

  const handleImageUpload = (e, side) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      if (side === "front") { setFrontImage(imageUrl); setFrontFile(file); }
      if (side === "back") { setBackImage(imageUrl); setBackFile(file); }
    }
    e.target.value = null; 
  };

  const handleRemoveImage = (e, side) => {
    e.preventDefault(); 
    if (side === "front") { setFrontImage(null); setFrontFile(null); }
    if (side === "back") { setBackImage(null); setBackFile(null); }
  };

  const processDocuments = async () => {
    if (!frontFile) return;
    setStep(3);
    setIsLoading(true);

    try {
      // 1. Initialize local OCR worker
      const worker = await createWorker('eng'); 
      
      // 2. Scan the front image
      const { data: { text } } = await worker.recognize(frontImage);
      console.log("Raw OCR Result:", text);

      // 3. Logic to extract data using Regex
      // Look for 12 digits (Aadhaar)
      const idMatch = text.match(/\d{4}\s\d{4}\s\d{4}/) || text.match(/\d{12}/);
      // Look for Date of Birth
      const dobMatch = text.match(/\d{2}\/\d{2}\/\d{4}/);
      // Simple Name detection: Find lines that are likely names (uppercase, no numbers)
      const lines = text.split('\n').map(s => s.trim());
      const potentialName = lines.find(l => l.length > 5 && /^[A-Z\s]+$/.test(l)) || lines[2];

      const extracted = {
        name: potentialName || "",
        dob: dobMatch ? dobMatch[0] : "",
        idNumber: idMatch ? idMatch[0] : "",
        address: "Verify manually below",
      };

      setFormData(extracted);
      
      // Save for your next page (Form.jsx)
      localStorage.setItem("extracted_user_data", JSON.stringify(extracted));

      await worker.terminate();

      // Keep your existing timeout for the animation to look good
      setTimeout(() => {
        setStep(4);
        setIsLoading(false);
        speakText(target.voice?.verified || "Document Verified");
      }, 2500);

    } catch (error) {
      console.error("OCR Error:", error);
      alert("Scanning failed. Please try a clearer photo.");
      setStep(2);
      setIsLoading(false);
    }
  };

  const speakText = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLangCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="upload-page">
      <div className="stepper-container">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} style={{display:'flex', alignItems:'center'}}>
            <div className={`step ${step >= s ? "active" : ""}`}>
               {target.steps?.[s-1] || fallback.steps?.[s-1] || s} 
            </div>
            {s !== 4 && <div className="line"></div>}
          </div>
        ))}
      </div>

      <header className="page-header">
        <h1>
          {step === 1 && getT('header', 'step1')}
          {step === 2 && getT('header', 'step2')}
          {step === 3 && getT('header', 'step3')}
          {step === 4 && getT('header', 'step4')}
        </h1>
        <p>
          {step === 1 && getT('subHeader', 'step1')}
          {step === 2 && getT('subHeader', 'step2')}
          {step === 3 && getT('subHeader', 'step3')}
          {step === 4 && getT('subHeader', 'step4')}
        </p>
      </header>

      <div className="main-card">
        {step === 1 && (
          <div className="doc-grid">
            {docOptions.map((doc) => (
              <button key={doc.id} className="doc-card" onClick={() => handleDocSelect(doc)} style={{ "--doc-color": doc.color }}>
                <div className="doc-image-box"><img src={doc.image} alt={doc.label} /></div>
                <span>{doc.label}</span>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="upload-grid">
            <button className="back-link" onClick={() => setStep(1)}>
              ← {getT('upload', 'changeDoc')}
            </button>

            {/* Front Side */}
            <label className={`upload-box ${frontImage ? "has-image" : ""}`}>
              <input type="file" accept="image/*" capture="environment" onChange={(e) => handleImageUpload(e, "front")} hidden />
              {frontImage ? (
                <div className="preview-wrapper">
                  <img src={frontImage} alt="Front" className="preview-img" />
                  <button className="remove-btn" onClick={(e) => handleRemoveImage(e, "front")}><TrashIcon /></button>
                </div>
              ) : (
                <div className="placeholder-content">
                  <img src={selectedDoc?.image} className="watermark-doc" alt="" />
                  <div className="icon-circle"><CameraIcon /></div>
                  <span>{getT('upload', 'front')}</span>
                  <small>{getT('upload', 'tap')}</small>
                </div>
              )}
            </label>

            {/* Back Side */}
            <label className={`upload-box ${backImage ? "has-image" : ""}`}>
              <input type="file" accept="image/*" capture="environment" onChange={(e) => handleImageUpload(e, "back")} hidden />
              {backImage ? (
                <div className="preview-wrapper">
                  <img src={backImage} alt="Back" className="preview-img" />
                  <button className="remove-btn" onClick={(e) => handleRemoveImage(e, "back")}><TrashIcon /></button>
                </div>
              ) : (
                <div className="placeholder-content">
                   <img src={selectedDoc?.image} className="watermark-doc" alt="" />
                  <div className="icon-circle"><CameraIcon /></div>
                  <span>{getT('upload', 'back')}</span>
                  <small>{getT('upload', 'tap')}</small>
                </div>
              )}
            </label>

            <button className="action-btn" disabled={!frontImage} onClick={processDocuments}>
              {getT('upload', 'scanBtn')} <span className="btn-arrow">→</span>
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="scanning-container">
            <div className="scan-animation-box">
              <img src={frontImage} alt="Scanning" className="scan-bg-img" />
              <div className="laser-beam"></div>
              <div className="grid-overlay"></div>
            </div>
            <p className="blink-text">{getT('upload', 'processing')}...</p>
          </div>
        )}

        {step === 4 && (
          <div className="form-container">
            {[
              { label: getT('form', 'name'), key: "name", icon: "👤" },
              { label: getT('form', 'idNo'), key: "idNumber", icon: "🆔" },
              { label: getT('form', 'address'), key: "address", icon: "📍" },
              { label: getT('form', 'dob'), key: "dob", icon: "📅" }, 
            ].map((field) => (
              <div key={field.key} className="form-group">
                <label>{field.icon} {field.label}</label>
                <div className="input-group">
                  <input 
                    type="text" 
                    value={formData[field.key]} 
                    onChange={(e) => setFormData({...formData, [field.key]: e.target.value})} // Allow manual correction
                    className="verified-input" 
                  />
                  <button className="speak-btn" onClick={() => speakText(formData[field.key])}>🔊</button>
                </div>
              </div>
            ))}

            <div className="form-actions">
              <button className="retry-btn" onClick={() => setStep(2)}>{getT('form', 'retake')}</button>
              <button className="confirm-btn" onClick={() => navigate("/form", { state: formData })}>
                {getT('form', 'confirm')} <span className="btn-arrow">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const CameraIcon = () => (<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>);
const TrashIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6H5H21" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 6V4C8 3.44772 8.44772 3 9 3H15C15.5523 3 16 3.44772 16 4V6M19 6V20C19 20.5523 18.5523 21 18 21H6C5.44772 21 5 20.5523 5 20V6H19Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="10" y1="11" x2="10" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="14" y1="11" x2="14" y2="17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>);