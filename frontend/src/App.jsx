import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ScannerPage from './pages/ScannerPage';
import ARScene from './components/ARDashboard3D/ARScene';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/scan" element={<ScannerPage />} />
          <Route path="/ar" element={<ARScene />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
