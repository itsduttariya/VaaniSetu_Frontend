import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export const apiService = {
 
voiceToText: async (audioBlob) => {
    const formData = new FormData();
    formData.append('speech', audioBlob, 'voice_input.wav'); 
    const response = await axios.post(`${API_BASE_URL}/sarvam/speech-to-text`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return response.data.transcript || response.data.text || response.data;
},

  // 2. Get Entities (NER)
  getEntities: async (text) => {
    const response = await axios.post(`${API_BASE_URL}/nlp/entity_recognition`, { text });
    // Returns: { entity: "tractor", type: "machinery" }
    return response.data; 
  },

  // 3. Get Intent
  getIntent: async (text) => {
    const response = await axios.post(`${API_BASE_URL}/nlp/intent_recognition`, { text });
    // Returns: { intent: "apply_scheme" }
    return response.data; 
  },

  // 4. Get Audio (TTS)
  textToVoice: async (text, languageCode) => {
    const response = await axios.post(`${API_BASE_URL}/sarvam/text-to-speech`, {
      text,
      language: languageCode
    }, {
      responseType: 'blob' 
    });
    return response.data; // Returns the binary audio blob
  },

  processOcrDocuments: async (file) => {
    const formData = new FormData();
    formData.append('files', file); 
    const response = await axios.post(`${API_BASE_URL}/ocr/process-documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // 6. Get Recommended Schemes (PHASE 5)
  getRecommendedSchemes: async (userData) => {
    try {
      // 1. Clean and map the React data to match Django's UserProfileSerializer
      const cleanIncome = userData.INCOME ? parseInt(String(userData.INCOME).replace(/\D/g, '')) : 100000;
      const cleanAge = userData.AGE ? parseInt(userData.AGE) : 30;

      const payload = {
        age: cleanAge,
        income: cleanIncome || 100000,
        gender: userData.GENDER || "Any",
        caste: userData.CATEGORY || "Any",
        state: userData.STATE || "Any"
      };

      // 2. Call the MAIN Node.js Backend (which acts as a proxy to Django on 8001)
      const response = await axios.post(`${API_BASE_URL}/schemes/recommend`, payload);
      
      return response.data; 
    } catch (error) {
      console.error("Error fetching schemes from Main Backend:", error);
      throw error;
    }
  },

  // --- NEW: Gemini Conversational Fallback ---
  getConversationalFallback: async (text, missingEntities) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/nlp/fallback`, { 
        text, 
        missingEntities 
      });
      return response.data.reply;
    } catch (error) {
      console.error("Fallback API Error:", error);
      return "I'm sorry, I didn't quite catch that. Could you please provide the missing detail?";
    }
  },

  // 5. OCR Extraction
  uploadDocument: async (docType, frontFile, backFile) => {
    const formData = new FormData();
    formData.append('doc_type', docType);
    formData.append('front_image', frontFile);
    
    if (backFile) {
      formData.append('back_image', backFile);
    }

    const response = await axios.post(`${API_BASE_URL}/ocr/extract`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    return response.data; 
  }
};