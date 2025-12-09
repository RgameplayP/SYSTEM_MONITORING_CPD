import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../utils/api";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [isConnected, setIsConnected] = useState(true);
  const iframeRef = useRef(null);
  const intervalRef = useRef(null);

  // 🔌 Verificar conexión silenciosamente
  const checkBackendStatus = useCallback(async () => {
    try {
      await api.get("/");
      setIsConnected(true);
    } catch (err) {
      console.error("Error de conexión:", err);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    checkBackendStatus();
    intervalRef.current = setInterval(checkBackendStatus, 30000);
    return () => clearInterval(intervalRef.current);
  }, [checkBackendStatus]);

  // 🖱️ Movimiento del mouse para el iframe animado (solo registra)
  const handleMouseMove = useCallback((e) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        { type: "mouse", x: e.clientX, y: e.clientY },
        "*"
      );
    }
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  // 🌓 Cargar tema guardado
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  // 🌗 Cambiar tema
  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const newTheme = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("theme", newTheme);
      return newTheme;
    });
  }, []);

  // 🔐 Login
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError(null);
      setLoading(true);

      try {
        if (!email || !password) {
          throw new Error("Email y contraseña son requeridos");
        }
        if (!isConnected) {
          throw new Error("Sistema temporalmente no disponible. Intente nuevamente.");
        }
        await login({ email, password });
      } catch (err) {
        if (err.message.includes("Network Error") || err.code === "ECONNREFUSED") {
          setError("Sistema no disponible. Por favor, intente más tarde.");
        } else if (err.response?.status === 401) {
          setError("Credenciales incorrectas. Verifique su email y contraseña.");
        } else if (err.response?.status === 422) {
          setError("Formato de email inválido.");
        } else {
          setError("Error al iniciar sesión. Verifique sus credenciales.");
        }
      } finally {
        setLoading(false);
      }
    },
    [email, password, login, isConnected]
  );

  return (
    <>
      {/* Fondo animado */}
      <iframe
        ref={iframeRef}
        src="/centipede.html"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: "none",
          zIndex: -2,
          pointerEvents: "none",
          filter: theme === "light" ? "brightness(2)" : "none",
        }}
        title="centipede"
      />

      <div className="blur-overlay"></div>

      <div className="app-container">
        <div className="glow-bg"></div>

        <div className="form-container">
          <div className={`form ${theme}`}>
            <p className="heading">Iniciar Sesión</p>

            <div className="connection-indicator">
              <div className={`status-dot ${isConnected ? "connected" : "disconnected"}`}></div>
              <span className="connection-text">
                {isConnected ? "Sistema Conectado" : "Sistema en Mantenimiento"}
              </span>
            </div>

            <div className="theme-toggle-container">
              <button onClick={toggleTheme} className={`theme-button ${theme}`}>
                {theme === "light" ? "🌙 " : "☀️"}
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Correo electrónico"
                className={`form-input ${theme}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!isConnected || loading}
              />
              <input
                type="password"
                placeholder="Contraseña"
                className={`form-input ${theme}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={!isConnected || loading}
              />
              <button
                type="submit"
                className={`submit-button ${theme}`}
                disabled={loading || !isConnected}
              >
                {loading ? "Verificando..." : "Iniciar Sesión"}
              </button>
              {error && <div className="error-message">{error}</div>}
            </form>

            <div className="navigation-buttons">
              <button type="button" onClick={() => window.history.back()} className="back-button">
                Volver
              </button>
            </div>

            <footer className="footer-text">
              Sistema de Control de Refrigeración -- Data Center Administrativo
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}
