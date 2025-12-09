// src/stories/AdminSidebar.stories.jsx - VERSIÓN COMPLETA CON TODAS LAS HISTORIAS
import React, { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

export default {
  title: "Components/AdminSidebar",
  component: AdminSidebar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Sidebar de navegación para el panel de administración con funcionalidades responsive y diferentes estados de usuario.'
      }
    }
  },
  argTypes: {
    sidebarOpen: {
      control: 'boolean',
      description: 'Estado inicial del sidebar (abierto/cerrado)',
      defaultValue: true
    },
    userEmail: {
      control: 'text',
      description: 'Email del usuario administrador',
      defaultValue: 'admin@gmail.com'
    },
    userRole: {
      control: 'text',
      description: 'Rol del usuario',
      defaultValue: 'Administrador'
    },
    theme: {
      control: {
        type: 'select',
        options: ['light', 'dark']
      },
      description: 'Tema de la interfaz',
      defaultValue: 'light'
    },
    viewport: {
      control: {
        type: 'select',
        options: ['desktop', 'tablet', 'mobile', 'full']
      },
      description: 'Tamaño de viewport para simular',
      defaultValue: 'desktop'
    }
  }
};

// Mock data para diferentes tipos de usuario
const mockUsers = {
  admin: { 
    email: "admin@gmail.com", 
    role: "Administrador Principal",
    avatarColor: "#3b82f6"
  },
  superAdmin: { 
    email: "superadmin@empresa.com", 
    role: "Super Administrador",
    avatarColor: "#10b981"
  },
  manager: { 
    email: "gerente@empresa.com", 
    role: "Gerente de Operaciones",
    avatarColor: "#8b5cf6"
  },
  auditor: { 
    email: "auditor@empresa.com", 
    role: "Auditor del Sistema",
    avatarColor: "#f59e0b"
  }
};

const mockLogout = () => {
  console.log("Logout ejecutado");
  alert("Sesión cerrada exitosamente");
};

// Template principal con controles
const Template = (args) => {
  const [sidebarOpen, setSidebarOpen] = useState(args.sidebarOpen);
  const [theme, setTheme] = useState(args.theme);
  const [currentUser, setCurrentUser] = useState(mockUsers[args.userType || 'admin']);

  const viewportStyles = {
    desktop: { maxWidth: '100%', margin: '0' },
    tablet: { maxWidth: '768px', margin: '0 auto', border: '1px solid #e5e7eb' },
    mobile: { maxWidth: '375px', margin: '0 auto', border: '1px solid #e5e7eb' },
    full: { maxWidth: '100%', margin: '0' }
  };

  return (
    <MemoryRouter>
      <div
        className={theme === "dark" ? "dark" : ""}
        style={{
          background: theme === "dark" ? "#1a202c" : "#f9fafb",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "row",
          transition: "background 0.3s ease",
          ...viewportStyles[args.viewport]
        }}
      >
        {/* Sidebar */}
        <AdminSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          user={{ email: args.userEmail || currentUser.email, role: args.userRole || currentUser.role }}
          logout={mockLogout}
        />

        {/* Contenido principal */}
        <main
          style={{
            flex: 1,
            padding: "2rem",
            marginLeft: sidebarOpen ? "288px" : "0",
            transition: "margin-left 0.3s ease-in-out",
            color: theme === "dark" ? "#e5e7eb" : "#111827",
            minHeight: "100vh"
          }}
        >
          {/* Controles interactivos */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            alignItems: 'center',
            marginBottom: '2rem',
            padding: '1rem',
            background: theme === "dark" ? "#374151" : "#ffffff",
            borderRadius: '0.5rem',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 'bold',
              margin: 0,
              flex: '1 0 100%'
            }}>
              Panel de Administración
            </h2>
            
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  border: "none",
                  cursor: "pointer",
                  background: theme === "dark" ? "#4b5563" : "#3b82f6",
                  color: "#ffffff",
                  fontWeight: "500"
                }}
              >
                {sidebarOpen ? "Ocultar Sidebar" : "Mostrar Sidebar"}
              </button>

              <button
                onClick={() => setTheme(prev => prev === "light" ? "dark" : "light")}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  border: "none",
                  cursor: "pointer",
                  background: theme === "dark" ? "#f59e0b" : "#1f2937",
                  color: "#ffffff",
                  fontWeight: "500"
                }}
              >
                {theme === "dark" ? "☀️ Modo Claro" : "🌙 Modo Oscuro"}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ 
                fontSize: '0.875rem', 
                color: theme === "dark" ? "#9ca3af" : "#6b7280",
                alignSelf: 'center'
              }}>
                Usuario simulado:
              </span>
              <select
                onChange={(e) => setCurrentUser(mockUsers[e.target.value])}
                style={{
                  padding: "0.375rem 0.75rem",
                  borderRadius: "0.375rem",
                  border: `1px solid ${theme === "dark" ? "#4b5563" : "#d1d5db"}`,
                  background: theme === "dark" ? "#374151" : "#ffffff",
                  color: theme === "dark" ? "#e5e7eb" : "#111827",
                  cursor: "pointer"
                }}
                defaultValue="admin"
              >
                <option value="admin">Administrador</option>
                <option value="superAdmin">Super Admin</option>
                <option value="manager">Gerente</option>
                <option value="auditor">Auditor</option>
              </select>
            </div>
          </div>

          {/* Contenido de ejemplo */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              padding: '1.5rem',
              background: theme === "dark" ? "#374151" : "#ffffff",
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ 
                fontSize: '1.125rem', 
                fontWeight: '600',
                marginBottom: '1rem',
                color: theme === "dark" ? "#e5e7eb" : "#111827"
              }}>
                📊 Dashboard
              </h3>
              <p style={{ 
                color: theme === "dark" ? "#9ca3af" : "#6b7280",
                marginBottom: '1rem'
              }}>
                Bienvenido al panel de administración. Desde aquí puedes gestionar todos los aspectos del sistema.
              </p>
            </div>

            <div style={{
              padding: '1.5rem',
              background: theme === "dark" ? "#374151" : "#ffffff",
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ 
                fontSize: '1.125rem', 
                fontWeight: '600',
                marginBottom: '1rem',
                color: theme === "dark" ? "#e5e7eb" : "#111827"
              }}>
                ⚙️ Configuración Rápida
              </h3>
              <ul style={{ 
                color: theme === "dark" ? "#9ca3af" : "#6b7280",
                paddingLeft: '1.5rem'
              }}>
                <li>Usuarios activos: 24</li>
                <li>Sensores monitoreados: 156</li>
                <li>PLC conectados: 12</li>
                <li>Alertas pendientes: 3</li>
              </ul>
            </div>
          </div>

          {/* Información de estado */}
          <div style={{
            padding: '1rem',
            background: theme === "dark" ? "#1f2937" : "#f3f4f6",
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            color: theme === "dark" ? "#9ca3af" : "#6b7280"
          }}>
            <p><strong>Estado actual:</strong> Sidebar {sidebarOpen ? 'abierto' : 'cerrado'} • Tema {theme} • Viewport {args.viewport}</p>
            <p><strong>Usuario:</strong> {currentUser.email} ({currentUser.role})</p>
          </div>
        </main>
      </div>
    </MemoryRouter>
  );
};

// Historias específicas - INCLUYENDO "Mobile" PARA MANTENER COMPATIBILIDAD
export const Default = Template.bind({});
Default.args = {
  sidebarOpen: true,
  userEmail: "admin@gmail.com",
  userRole: "Administrador",
  theme: "light",
  viewport: "desktop"
};

export const Mobile = Template.bind({});
Mobile.args = {
  ...Default.args,
  sidebarOpen: false,
  viewport: "mobile"
};
Mobile.parameters = {
  docs: {
    description: {
      story: 'Simulación del sidebar en dispositivos móviles (375px). El sidebar se abre como overlay.'
    }
  }
};

export const SidebarCerrado = Template.bind({});
SidebarCerrado.args = {
  ...Default.args,
  sidebarOpen: false,
  viewport: "desktop"
};
SidebarCerrado.storyName = "Sidebar Cerrado (Desktop)";
SidebarCerrado.parameters = {
  docs: {
    description: {
      story: 'Sidebar en estado cerrado para ver cómo se comporta el contenido principal en desktop.'
    }
  }
};

export const ModoOscuro = Template.bind({});
ModoOscuro.args = {
  ...Default.args,
  theme: "dark",
  sidebarOpen: true,
  viewport: "desktop"
};
ModoOscuro.storyName = "Modo Oscuro";
ModoOscuro.parameters = {
  docs: {
    description: {
      story: 'Sidebar en modo oscuro para probar la visualización en condiciones de baja luminosidad.'
    }
  }
};

export const VistaTablet = Template.bind({});
VistaTablet.args = {
  ...Default.args,
  sidebarOpen: true,
  viewport: "tablet"
};
VistaTablet.storyName = "Vista Tablet";
VistaTablet.parameters = {
  docs: {
    description: {
      story: 'Simulación del sidebar en tablets (768px). Comportamiento responsive adaptado.'
    }
  }
};

export const SuperAdministrador = Template.bind({});
SuperAdministrador.args = {
  ...Default.args,
  userEmail: "superadmin@empresa.com",
  userRole: "Super Administrador",
  viewport: "desktop"
};
SuperAdministrador.storyName = "Super Administrador";
SuperAdministrador.parameters = {
  docs: {
    description: {
      story: 'Sidebar con credenciales de super administrador para probar diferentes roles.'
    }
  }
};

export const SidebarEnAccion = (args) => {
  const [actionLog, setActionLog] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const handleLogout = () => {
    const timestamp = new Date().toLocaleTimeString();
    setActionLog(prev => [...prev, `${timestamp} - Logout ejecutado`]);
    alert("Logout simulado - Redirigiendo al login");
  };

  const handleNavigation = (to) => {
    const timestamp = new Date().toLocaleTimeString();
    setActionLog(prev => [...prev, `${timestamp} - Navegación a: ${to}`]);
  };

  return (
    <MemoryRouter>
      <div style={{ 
        background: '#f9fafb', 
        minHeight: '100vh',
        display: 'flex'
      }}>
        <AdminSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          user={{ email: "admin@demo.com", role: "Admin Demo" }}
          logout={handleLogout}
        />
        
        <main style={{ 
          flex: 1, 
          padding: '2rem',
          marginLeft: sidebarOpen ? '288px' : '0',
          transition: 'margin-left 0.3s'
        }}>
          <h2>🧪 Sidebar en Acción - Demo Interactiva</h2>
          <div style={{ 
            background: '#ffffff',
            padding: '1.5rem',
            borderRadius: '0.5rem',
            marginTop: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h3>Registro de Acciones</h3>
            <div style={{ 
              background: '#f8f9fa',
              padding: '1rem',
              borderRadius: '0.25rem',
              marginTop: '1rem',
              maxHeight: '200px',
              overflowY: 'auto',
              fontFamily: 'monospace',
              fontSize: '0.875rem'
            }}>
              {actionLog.length === 0 ? (
                <p style={{ color: '#6c757d', fontStyle: 'italic' }}>
                  No hay acciones registradas. Prueba navegar o cerrar sesión.
                </p>
              ) : (
                actionLog.map((log, index) => (
                  <div key={index} style={{ 
                    padding: '0.25rem 0',
                    borderBottom: index < actionLog.length - 1 ? '1px solid #dee2e6' : 'none'
                  }}>
                    {log}
                  </div>
                ))
              )}
            </div>
            <button
              onClick={() => setActionLog([])}
              style={{
                marginTop: '1rem',
                padding: '0.5rem 1rem',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '0.25rem',
                cursor: 'pointer'
              }}
            >
              Limpiar Registro
            </button>
          </div>
        </main>
      </div>
    </MemoryRouter>
  );
};
SidebarEnAccion.storyName = "Sidebar en Acción (Interactivo)";
SidebarEnAccion.parameters = {
  docs: {
    description: {
      story: 'Demo interactiva que registra todas las acciones realizadas en el sidebar.'
    }
  }
};

export const VistaMobileNuevo = Template.bind({});
VistaMobileNuevo.args = {
  ...Default.args,
  sidebarOpen: false,
  viewport: "mobile"
};
VistaMobileNuevo.storyName = "Vista Mobile (Nuevo)";
VistaMobileNuevo.parameters = {
  docs: {
    description: {
      story: 'Nueva vista mobile con controles mejorados y simulación de overlay.'
    }
  }
};