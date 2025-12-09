import React, { useEffect, useState, useRef, Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import "./App.css";

// Lazy load del iframe para que no bloquee render inicial
const CentipedeIframe = lazy(() => import("./CentipedeIframe"));

export default function App() {
  const [theme, setTheme] = useState("light");
  const iframeRef = useRef(null);

  // Enviar posición del mouse al iframe
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          { type: "mouse", x: e.clientX, y: e.clientY },
          "*"
        );
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Control de tema persistente
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  return (
    <>
      {/* Fondo animado en lazy */}
      <Suspense fallback={null}>
        <CentipedeIframe ref={iframeRef} />
      </Suspense>

      {/* Capa de desenfoque */}
      <div className="blur-overlay"></div>

      {/* Contenido principal */}
      <div className="app-container">
        <div className="glow-bg"></div>

        <div className="form-container">
          <div className="form">
            <p id="heading">Sistema de Control de Refrigeración</p>

            {/* Estado de conexión */}
            <div className="connection-status">
              <div className="status-indicator connected"></div>
              <span>Sistema Conectado</span>
            </div>

            {/* Botón de tema */}
            <div className="theme-button-container">
              <button
                onClick={toggleTheme}
                className="button theme-toggle-button"
              >
                {theme === "light" ? "🌙" : "☀️"}
              </button>
            </div>

            <div className="button-row">
              <Link to="/login" className="button-link">
                <button className="button action-button">Iniciar Sesión</button>
              </Link>
              <Link to="/admin" className="button-link">
                <button className="button action-button">Panel de Gestión</button>
              </Link>
            </div>

            <footer className="footer-text">
              Sistema de Monitoreo y Gestión de Climatización para el CPD - Data Center Administrativo U.A.T.F.
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}
