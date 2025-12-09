// src/components/RadarLogo.jsx - COMPLETAMENTE RESPONSIVO
import "./RadarLogo.css";

function RadarLogo() {
  return (
    <div className="radar-logo-container">
      <div className="radar-loader">
        <span></span>

        <div id="dot-1" className="dot"></div>
        <div id="dot-2" className="dot"></div>
        <div id="dot-3" className="dot"></div>
        <div id="dot-4" className="dot"></div>
        <div id="dot-5" className="dot"></div>
        
        {/* Texto del logo - Opcional */}
        <div className="logo-text">
          <span className="logo-title">RADAR</span>
          <span className="logo-subtitle">SYSTEM</span>
        </div>
      </div>
    </div>
  );
}

export default RadarLogo;