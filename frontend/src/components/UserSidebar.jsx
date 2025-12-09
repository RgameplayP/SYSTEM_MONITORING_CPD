import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import RadarLogo from "./RadarLogo";
import "./UserSidebar.css";

function UserSidebar() {
  const { user, logout } = useAuth();
  const isAdmin = user?.roles?.includes("admin");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  // Cerrar sidebar al hacer clic fuera en móviles
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        const isOpenButton = event.target.closest('.user-sidebar-toggle');
        if (!isOpenButton) {
          setSidebarOpen(false);
        }
      }
    };

    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarOpen]);

  // Cerrar con ESC
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.keyCode === 27) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <>
      {/* Botón para abrir sidebar en móviles */}
      <button
        className="user-sidebar-toggle lg:hidden fixed top-4 left-4 z-50 bg-gray-800 text-white p-2 rounded-lg shadow-lg"
        onClick={() => setSidebarOpen(true)}
      >
        ☰
      </button>

      {/* Overlay para móviles */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className={`user-sidebar fixed left-0 top-0 z-50 h-screen w-72 bg-gray-800 text-white transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* ENCABEZADO */}
        <div className="sidebar-header flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex-1 flex justify-center">
            <NavLink 
              to="/dashboard" 
              className="flex items-center justify-center"
              onClick={() => setSidebarOpen(false)}
            >
              <RadarLogo />
            </NavLink>
          </div>
          
          {/* Botón de cerrar en móviles */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden absolute right-4 top-4 z-50"
            style={{ 
              width: '40px', 
              height: '40px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer'
            }}
            aria-label="Cerrar menú"
          >
            <div className="hamburger-container">
              <div className="hamburger-card">
                <div className="hamburger-circle"></div>
                <div className="hamburger-dot"></div>
                <div className="hamburger-dot2"></div>
              </div>
            </div>
          </button>
        </div>

        {/* INFORMACIÓN DEL USUARIO */}
        <div className="user-info flex items-center gap-3 p-4 border-b border-gray-700">
          <div className="user-avatar">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="user-details flex-1 min-w-0">
            <p className="user-email font-medium truncate">{user?.email}</p>
            <p className="user-role text-sm text-gray-400">
              {isAdmin ? 'Administrador' : 'Usuario'}
            </p>
          </div>
        </div>

        {/* MENÚ PRINCIPAL */}
        <nav className="sidebar-nav flex-1 overflow-y-auto p-4">
          <h3 className="nav-section-title text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            MENÚ PRINCIPAL
          </h3>

          <ul className="nav-menu space-y-1">
            {[
              { to: "/dashboard", icon: "📊", text: "Dashboard", end: true },
              { to: "/monitoreo", icon: "🔍", text: "Monitoreo Tiempo Real" },
              { to: "/historico", icon: "📈", text: "Histórico de Datos" },
              { to: "/sensores", icon: "🌡️", text: "Sensores" },
            ].map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => 
                    `flex items-center px-3 py-3 rounded-lg transition-colors text-sm lg:text-base ${
                      isActive 
                        ? 'bg-gray-700 text-white border-l-4 border-blue-500' 
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="mr-3 text-base">{item.icon}</span>
                  {item.text}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* MENÚ ADMINISTRACIÓN */}
          {isAdmin && (
            <>
              <h3 className="nav-section-title text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 mt-6">
                ADMINISTRACIÓN
              </h3>

              <ul className="nav-menu space-y-1">
                {[
                  { to: "/admin/clima", icon: "⚙️", text: "Panel Administración" },
                  { to: "/admin/usuarios", icon: "👥", text: "Gestionar Usuarios" },
                  { to: "/admin/plcs", icon: "🔌", text: "Gestionar PLCs" },
                ].map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) => 
                        `flex items-center px-3 py-3 rounded-lg transition-colors text-sm lg:text-base ${
                          isActive 
                            ? 'bg-gray-700 text-white border-l-4 border-green-500' 
                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`
                      }
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="mr-3 text-base">{item.icon}</span>
                      {item.text}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        {/* PIE DEL SIDEBAR */}
        <div className="sidebar-footer p-4 border-t border-gray-700">
          <ul className="nav-menu space-y-2">
            <li>
              <NavLink
                to="/configuracion"
                className={({ isActive }) => 
                  `block px-3 py-3 rounded-lg transition-colors text-sm lg:text-base ${
                    isActive 
                      ? 'bg-gray-700 text-white' 
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
                onClick={() => setSidebarOpen(false)}
              >
                Configuración
              </NavLink>
            </li>

            <li>
              <button
                onClick={() => {
                  logout();
                  setSidebarOpen(false);
                }}
                className="logout-btn w-full text-left px-3 py-3 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors text-sm lg:text-base"
              >
                Cerrar Sesión
              </button>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}

export default UserSidebar;