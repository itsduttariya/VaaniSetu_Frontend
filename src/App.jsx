import { useLocation, useNavigate } from "react-router-dom";
import AppRouter from "./routes/AppRouter";
import "./App.css";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // --- STEPPER CONFIG (4 MAIN PHASES) ---
  const steps = [
    { id: 1, label: "Language", path: "/" },
    { id: 2, label: "Find Scheme", path: "/search" }, 
    { id: 3, label: "Documents", path: "/upload" },
    { id: 4, label: "Fill Form", path: "/form" },
  ];

  // Logic: /welcome is technically part of Step 1 (Introduction)
  const currentPath = location.pathname;
  let currentStep;
  if (currentPath === "/welcome") {
    currentStep = 1; 
  } else {
    const stepIndex = steps.findIndex(s => s.path === currentPath);
    currentStep = stepIndex !== -1 ? stepIndex + 1 : 1;
  }

  const nextRoutes = {
    "/": "/welcome",      
    "/welcome": "/search", 
    "/search": "/upload", 
    "/upload": "/form",   
  };

  const showBack = currentPath !== "/";
  const showNext = !!nextRoutes[currentPath];

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="nav-side nav-left">
          {showBack && (
            <button onClick={() => navigate(-1)} className="nav-btn back-btn">
              ← Back
            </button>
          )}
        </div>

        <div className="nav-center">
          <div className="stepper-container">
            {steps.map((step, index) => (
              <div key={step.id} className="step-wrapper">
                <div className={`step-circle ${currentStep >= step.id ? 'active' : ''}`}>
                  {currentStep > step.id ? '✓' : step.id}
                </div>
                {index !== steps.length - 1 && (
                  <div className={`step-line ${currentStep > step.id ? 'active-line' : ''}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="nav-side nav-right">
          {showNext ? (
            <button onClick={() => navigate(nextRoutes[currentPath])} className="nav-btn next-btn">
              Next →
            </button>
          ) : (
            <span className="app-brand-mini">Vani Setu</span>
          )}
        </div>
      </header>

      <main className="app-content">
        <AppRouter />
      </main>
    </div>
  );
}

export default App;