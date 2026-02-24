import { useState } from "react";
import { translations } from "../translations"; 
import "./DocumentUpload.css";

export default function DocumentUpload({ onClose, onConfirm }) {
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

  const docOptions = [
    { id: "aadhar", label: target.docs?.aadhar || "Aadhaar Card", color: "blue", icon: <AadhaarIcon /> },
    { id: "pan", label: target.docs?.pan || "PAN Card", color: "orange", icon: <PanIcon /> },
    { id: "voter", label: target.docs?.voter || "Voter ID", color: "green", icon: <VoterIcon /> },
    { id: "ration", label: target.docs?.ration || "Ration Card", color: "purple", icon: <RationIcon /> }
  ];

  const handleFileChange = (e, side) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      if (side === "front") {
        setFrontImage(imageUrl);
        setFrontFile(file);
      } else {
        setBackImage(imageUrl);
      }
    }
  };

  return (
    <div className="upload-modal-overlay">
      <div className="upload-modal-content">
        <button className="close-popup-btn" onClick={onClose}>✕</button>
        
        <div className="upload-page">
          <div className="stepper-container">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>1</div>
            <div className={`line ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>2</div>
            <div className={`line ${step >= 3 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>3</div>
          </div>

          {/* STEP 1: Select Document Type */}
          {step === 1 && (
            <div className="step-content">
              <h2>{getT('docs', 'selectType') || "Select Document"}</h2>
              <div className="doc-grid">
                {docOptions.map(doc => (
                  <div 
                    key={doc.id} 
                    className={`doc-card ${selectedDoc === doc.id ? 'selected' : ''}`}
                    onClick={() => setSelectedDoc(doc.id)}
                  >
                    <div className={`doc-icon-wrapper ${doc.color}`}>
                      {doc.icon}
                    </div>
                    <span>{doc.label}</span>
                  </div>
                ))}
              </div>
              <button className="next-btn" disabled={!selectedDoc} onClick={() => setStep(2)}>
                {getT('form', 'next') || "Next"} <span className="btn-arrow">→</span>
              </button>
            </div>
          )}

          {/* STEP 2: Upload Images */}
          {step === 2 && (
            <div className="step-content">
              <h2>{getT('docs', 'uploadTitle') || "Upload Document"}</h2>
              <p className="upload-subtitle">Ensure the image is clear and text is readable.</p>
              
              <div className="upload-container">
                <label className="upload-box">
                  <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFileChange(e, "front")} />
                  {frontImage ? (
                    <img src={frontImage} alt="Front" className="preview-img" />
                  ) : (
                    <div className="upload-placeholder">
                      <CameraIcon /> 
                      <p>{getT('docs', 'frontSide') || "Tap to scan Front"}</p>
                    </div>
                  )}
                </label>
                
                <label className="upload-box">
                  <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFileChange(e, "back")} />
                  {backImage ? (
                    <img src={backImage} alt="Back" className="preview-img" />
                  ) : (
                    <div className="upload-placeholder">
                      <CameraIcon /> 
                      <p>{getT('docs', 'backSide') || "Tap to scan Back"}</p>
                    </div>
                  )}
                </label>
              </div>

              <div className="action-buttons">
                <button className="back-btn" onClick={() => setStep(1)}>← {getT('form', 'back') || "Back"}</button>
                <button className="next-btn" disabled={!frontImage} onClick={() => setStep(3)}>
                  {getT('form', 'next') || "Next"} <span className="btn-arrow">→</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Verification Preview & Confirm */}
          {step === 3 && (
            <div className="step-content form-preview-section">
              <h2>Review Images</h2>
              <p className="upload-subtitle">Check if the details are clearly visible before submitting.</p>
              
              <div className="review-images-grid">
                {frontImage && <div className="review-img-wrapper"><img src={frontImage} alt="Front Review" /><span className="img-label">Front</span></div>}
                {backImage && <div className="review-img-wrapper"><img src={backImage} alt="Back Review" /><span className="img-label">Back</span></div>}
              </div>

              <div className="action-buttons form-actions">
                <button className="retry-btn" onClick={() => setStep(2)}>{getT('form', 'retake') || "Retake Photos"}</button>
                {/* Hands the file back to SchemeSearch.jsx to process with Python OCR */}
                <button className="confirm-btn" onClick={() => onConfirm(frontFile)}>
                  {getT('form', 'confirm') || "Submit & Verify"} <span className="btn-arrow">→</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- High Quality SVG Icons ---
const CameraIcon = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>);
const AadhaarIcon = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" ry="2"></rect><line x1="7" y1="8" x2="17" y2="8"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="7" y1="16" x2="11" y2="16"></line></svg>);
const PanIcon = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><circle cx="7" cy="12" r="2"></circle><line x1="12" y1="10" x2="18" y2="10"></line><line x1="12" y1="14" x2="18" y2="14"></line></svg>);
const VoterIcon = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>);
const RationIcon = () => (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>);