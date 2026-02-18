import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { translations } from "../translations"; // Updated path
import "./FormPage.css";

export default function FormPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentLangCode = localStorage.getItem("selectedLanguage") || "en-IN";
  // Accessing the 'form' section of our translation master file
  const t = translations[currentLangCode]?.form || translations["en-IN"].form;

  const [formData, setFormData] = useState({
    name: location.state?.name || "",
    dob: location.state?.dob || "",
    gender: "Male",
    mobile: "",
    address: location.state?.address || "",
    income: "",
    category: "General",
    occupation: "Farmer",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const speakText = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLangCode;
    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem("userProfile", JSON.stringify(formData));
    // Assuming navigation goes back to search or a summary page
    navigate("/scheme-summary", { state: { formData } }); 
  };

  return (
    <div className="fp-page">
      <header className="fp-header">
        <h1>{t.title}</h1>
        <p>{translations[currentLangCode]?.langPage?.subHeading}</p>
      </header>

      <form className="fp-form" onSubmit={handleSubmit}>

        {/* PERSONAL DETAILS */}
        <section className="fp-section">
          <h3>👤 {t.title}</h3>

          <div className="fp-field">
            <label>{t.name}</label>
            <div className="fp-verified-box">
              <input value={formData.name} readOnly />
              <button type="button" onClick={() => speakText(formData.name)}>🔊</button>
            </div>
          </div>

          <div className="fp-row">
            <div className="fp-field">
              <label>{t.dob}</label>
              <div className="fp-verified-box">
                <input value={formData.dob} readOnly />
                <button type="button" onClick={() => speakText(formData.dob)}>🔊</button>
              </div>
            </div>

            <div className="fp-field">
              <label>Gender</label> {/* Note: If you need gender translated, add to translations.js */}
              <select name="gender" value={formData.gender} onChange={handleChange}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div className="fp-field">
            <label>{t.address}</label>
            <div className="fp-verified-box textarea">
              <textarea rows="2" value={formData.address} readOnly />
              <button type="button" onClick={() => speakText(formData.address)}>🔊</button>
            </div>
          </div>
        </section>

        {/* ECONOMIC DETAILS */}
        <section className="fp-section">
          <h3>💰 Details</h3>

          <div className="fp-field">
            <label>Mobile Number</label>
            <input name="mobile" value={formData.mobile} onChange={handleChange} />
          </div>

          <div className="fp-field">
            <label>Annual Income (₹)</label>
            <input name="income" value={formData.income} onChange={handleChange} />
          </div>

          <div className="fp-row">
            <div className="fp-field">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                <option>General</option>
                <option>OBC</option>
                <option>SC</option>
                <option>ST</option>
              </select>
            </div>

            <div className="fp-field">
              <label>Occupation</label>
              <select name="occupation" value={formData.occupation} onChange={handleChange}>
                <option>Farmer</option>
                <option>Student</option>
                <option>Laborer</option>
                <option>Business</option>
              </select>
            </div>
          </div>
        </section>

        <button className="fp-submit">{t.confirm} →</button>
      </form>
    </div>
  );
}