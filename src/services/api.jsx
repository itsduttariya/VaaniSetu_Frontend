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