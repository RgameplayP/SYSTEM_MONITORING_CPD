// src/stories/BB8ThemeToggle.stories.jsx
import React, { useState } from "react";
import BB8ThemeToggle from "../components/BB8ThemeToggle";

export default {
  title: "Components/BB8ThemeToggle",
  component: BB8ThemeToggle,
  parameters: {
    layout: 'centered'
  }
};

/* ----------------------------------------------------
   Default
---------------------------------------------------- */
export const Default = () => {
  const [theme, setTheme] = useState("light");

  const handleToggle = () => {
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div
      className={theme === "dark" ? "dark" : ""}
      style={{
        background: theme === "dark" ? "#1a202c" : "#fff",
        padding: "2rem",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "2rem"
      }}
    >
      <BB8ThemeToggle theme={theme} onToggle={handleToggle} />
      
      <div style={{
        background: theme === "dark" ? "#2d3748" : "#f8fafc",
        padding: "1rem",
        borderRadius: "0.5rem",
        maxWidth: "400px"
      }}>
        <p style={{ 
          margin: "0",
          color: theme === "dark" ? "#e2e8f0" : "#1e293b"
        }}>
          Tema actual: <strong>{theme === "light" ? "☀️ Modo Claro" : "🌙 Modo Oscuro"}</strong>
        </p>
      </div>
    </div>
  );
};

/* ----------------------------------------------------
   Sizes (Small / Medium / Large)
---------------------------------------------------- */
export const Sizes = () => {
  const [theme, setTheme] = useState("light");

  return (
    <div
      className={theme === "dark" ? "dark" : ""}
      style={{
        background: theme === "dark" ? "#1a202c" : "#fff",
        padding: "2rem",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        gap: "2rem",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <BB8ThemeToggle
        theme={theme}
        onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
        size="small"
      />
      <BB8ThemeToggle
        theme={theme}
        onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
        size="medium"
      />
      <BB8ThemeToggle
        theme={theme}
        onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
        size="large"
      />
    </div>
  );
};

/* ----------------------------------------------------
   All Sizes (XS / SM / MD / LG / XL)
---------------------------------------------------- */
export const AllSizes = () => {
  const [theme, setTheme] = useState("light");
  
  const sizes = [
    { value: "xs", label: "Extra Pequeño", desc: "Para interfaces compactas" },
    { value: "sm", label: "Pequeño", desc: "Para barras de herramientas" },
    { value: "md", label: "Mediano", desc: "Tamaño por defecto" },
    { value: "lg", label: "Grande", desc: "Para énfasis visual" },
    { value: "xl", label: "Extra Grande", desc: "Para pantallas táctiles" }
  ];

  return (
    <div
      className={theme === "dark" ? "dark" : ""}
      style={{
        background: theme === "dark" ? "#1a202c" : "#f8fafc",
        padding: "2rem",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2rem"
      }}
    >
      <h2 style={{ 
        margin: "0",
        color: theme === "dark" ? "#e2e8f0" : "#1e293b"
      }}>
        📏 Todas las Variantes de Tamaño
      </h2>
      
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        width: "100%",
        maxWidth: "500px"
      }}>
        {sizes.map((size) => (
          <div
            key={size.value}
            style={{
              background: theme === "dark" ? "#2d3748" : "#ffffff",
              padding: "1.25rem",
              borderRadius: "0.75rem",
              boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <div>
              <div style={{
                fontWeight: "600",
                color: theme === "dark" ? "#e2e8f0" : "#1e293b",
                marginBottom: "0.25rem"
              }}>
                {size.label}
              </div>
              <div style={{
                fontSize: "0.875rem",
                color: theme === "dark" ? "#cbd5e0" : "#64748b"
              }}>
                {size.desc}
              </div>
            </div>
            
            <BB8ThemeToggle
              theme={theme}
              onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
              size={size.value}
            />
          </div>
        ))}
      </div>
      
      <div style={{
        background: theme === "dark" ? "#2d3748" : "#ffffff",
        padding: "1rem",
        borderRadius: "0.5rem",
        maxWidth: "500px"
      }}>
        <p style={{
          margin: "0",
          fontSize: "0.875rem",
          color: theme === "dark" ? "#cbd5e0" : "#64748b",
          textAlign: "center"
        }}>
          Usa la propiedad <code>size</code> para controlar el tamaño del componente
        </p>
      </div>
    </div>
  );
};

/* ----------------------------------------------------
   With Controls
---------------------------------------------------- */
export const WithControls = () => {
  const [theme, setTheme] = useState("light");
  const [disabled, setDisabled] = useState(false);
  const [size, setSize] = useState("md");

  const handleToggle = () => {
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div
      className={theme === "dark" ? "dark" : ""}
      style={{
        background: theme === "dark" ? "#1a202c" : "#f8fafc",
        padding: "2rem",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2rem"
      }}
    >
      <BB8ThemeToggle 
        theme={theme} 
        onToggle={handleToggle}
        disabled={disabled}
        size={size}
      />
      
      <div style={{
        background: theme === "dark" ? "#2d3748" : "#ffffff",
        padding: "1.5rem",
        borderRadius: "0.75rem",
        width: "100%",
        maxWidth: "400px",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)"
      }}>
        <h3 style={{
          margin: "0 0 1rem 0",
          color: theme === "dark" ? "#e2e8f0" : "#1e293b"
        }}>
          Controles
        </h3>
        
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem"
        }}>
          <div>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              color: theme === "dark" ? "#cbd5e0" : "#475569"
            }}>
              Tamaño:
            </label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem",
                borderRadius: "0.375rem",
                border: `1px solid ${theme === "dark" ? "#4a5568" : "#cbd5e0"}`,
                background: theme === "dark" ? "#374151" : "#ffffff",
                color: theme === "dark" ? "#e2e8f0" : "#1e293b"
              }}
            >
              <option value="xs">Extra Pequeño</option>
              <option value="sm">Pequeño</option>
              <option value="md">Mediano</option>
              <option value="lg">Grande</option>
              <option value="xl">Extra Grande</option>
            </select>
          </div>
          
          <div>
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              color: theme === "dark" ? "#cbd5e0" : "#475569"
            }}>
              <input
                type="checkbox"
                checked={disabled}
                onChange={(e) => setDisabled(e.target.checked)}
              />
              Deshabilitado
            </label>
          </div>
          
          <div>
            <p style={{
              margin: "0",
              fontSize: "0.875rem",
              color: theme === "dark" ? "#a0aec0" : "#64748b"
            }}>
              Tema: <strong>{theme === "light" ? "Claro" : "Oscuro"}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ----------------------------------------------------
   Different States
---------------------------------------------------- */
export const DifferentStates = () => {
  return (
    <div style={{
      padding: "2rem",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "2rem",
      background: "#f8fafc"
    }}>
      <h2 style={{ margin: "0" }}>Diferentes Estados del BB8ThemeToggle</h2>
      
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "1.5rem",
        width: "100%",
        maxWidth: "800px"
      }}>
        <div style={{
          background: "#ffffff",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem"
        }}>
          <h3 style={{ margin: "0" }}>Modo Claro</h3>
          <BB8ThemeToggle theme="light" onToggle={() => {}} />
        </div>
        
        <div style={{
          background: "#1a202c",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem"
        }}>
          <h3 style={{ margin: "0", color: "#e2e8f0" }}>Modo Oscuro</h3>
          <BB8ThemeToggle theme="dark" onToggle={() => {}} />
        </div>
        
        <div style={{
          background: "#ffffff",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem"
        }}>
          <h3 style={{ margin: "0" }}>Deshabilitado</h3>
          <BB8ThemeToggle theme="light" onToggle={() => {}} disabled={true} />
        </div>
        
        <div style={{
          background: "#ffffff",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem"
        }}>
          <h3 style={{ margin: "0" }}>Tamaño Grande</h3>
          <BB8ThemeToggle theme="light" onToggle={() => {}} size="lg" />
        </div>
        
        <div style={{
          background: "#ffffff",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem"
        }}>
          <h3 style={{ margin: "0" }}>Extra Pequeño</h3>
          <BB8ThemeToggle theme="light" onToggle={() => {}} size="xs" />
        </div>
        
        <div style={{
          background: "#ffffff",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem"
        }}>
          <h3 style={{ margin: "0" }}>Extra Grande</h3>
          <BB8ThemeToggle theme="light" onToggle={() => {}} size="xl" />
        </div>
      </div>
    </div>
  );
};

/* ----------------------------------------------------
   Mobile View
---------------------------------------------------- */
export const MobileView = () => {
  const [theme, setTheme] = useState("light");

  return (
    <div
      style={{
        maxWidth: "375px",
        margin: "0 auto",
        border: "1px solid #e5e7eb",
        minHeight: "100vh",
        background: theme === "dark" ? "#1a202c" : "#ffffff",
        padding: "1rem"
      }}
    >
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2rem 0",
        gap: "2rem"
      }}>
        <h3 style={{ 
          margin: "0",
          color: theme === "dark" ? "#e2e8f0" : "#1e293b"
        }}>
          Vista Mobile
        </h3>
        
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
          width: "100%"
        }}>
          <BB8ThemeToggle 
            theme={theme} 
            onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
            size="md"
          />
          
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            width: "100%"
          }}>
            <BB8ThemeToggle 
              theme={theme} 
              onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
              size="sm"
            />
            <BB8ThemeToggle 
              theme={theme} 
              onToggle={() => setTheme(prev => prev === "light" ? "dark" : "light")}
              size="lg"
            />
          </div>
        </div>
        
        <p style={{ 
          margin: "0",
          color: theme === "dark" ? "#cbd5e0" : "#6b7280",
          textAlign: "center"
        }}>
          Prueba el toggle en un dispositivo móvil
        </p>
      </div>
    </div>
  );
};