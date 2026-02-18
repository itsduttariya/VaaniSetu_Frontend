import { Routes, Route } from "react-router-dom";
import LanguageSelect from "../pages/LanguageSelect";
import WelcomePage from "../pages/WelcomePage"; 
import DocumentUpload from "../pages/DocumentUpload";
import FormPage from "../pages/FormPage";
import SchemeSearch from "../pages/SchemeSearch";

export default function AppRouter() {
  return (
    <Routes>
      {/* 1. First step: Choose Language */}
      <Route path="/" element={<LanguageSelect />} />
      
      {/* 2. Hub: Vani Setu Welcome Page */}
      <Route path="/welcome" element={<WelcomePage />} />
      
      {/* 3. Features */}
      <Route path="/search" element={<SchemeSearch />} />
      <Route path="/upload" element={<DocumentUpload />} />
      
      {/* 4. Result */}
      <Route path="/form" element={<FormPage />} />
    </Routes>
  );
}