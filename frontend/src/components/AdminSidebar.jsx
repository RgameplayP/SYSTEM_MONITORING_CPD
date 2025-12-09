// AdminSidebar.jsx - VERSIÓN CON BOTÓN CERRAR SESIÓN FUNCIONAL
import { useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import RadarLogo from "./RadarLogo";
import "./AdminSidebar.css";

function AdminSidebar({ sidebarOpen, setSidebarOpen, user: userProp, logout: logoutProp }) {
  const sidebarRef = useRef(null);
  const navigate = useNavigate();

  // Si se pasan user y logout como props (Storybook), los usamos; si no, valores por defecto
  const user = userProp || { email: "admin@gmail.com", role: "admin" };
  const logout = logoutProp || (() => {
    console.log("Logout ejecutado (mock)");
    // Solo log en consola, sin alert
  });

  console.log(
    "🔍 SIDEBAR - sidebarOpen:",
    sidebarOpen,
    "Clase:",
    sidebarOpen ? "OPEN" : "CLOSED"
  );

  // Cerrar sidebar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        const isOpenButton = event.target.closest('.btn-ghost.btn-sm.lg\\:hidden');
        if (!isOpenButton) setSidebarOpen(false);
      }
    };

    if (sidebarOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [sidebarOpen, setSidebarOpen]);

  // Cerrar con ESC
  useEffect(() => {
    const handleEsc = (event) => { if (event.keyCode === 27) setSidebarOpen(false); };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [setSidebarOpen]);

  // Función para manejar el logout
  const handleLogout = () => {
    console.log("🔄 Ejecutando logout...");
    
    // Primero cerrar el sidebar
    setSidebarOpen(false);
    
    // Luego ejecutar la función de logout
    logout();
    
    // Redirigir al login (esto funcionará tanto en la app real como en Storybook)
    setTimeout(() => {
      navigate("/login");
    }, 100);
  };

  return (
    <>
      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className={`fixed left-0 top-0 h-screen w-72 bg-gray-800 text-white transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        style={{ zIndex: 50 }}
      >
        {/* Header */}
        <div className="sidebar-header flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex-1 flex justify-center">
            <NavLink
              to="/admin"
              className="flex items-center justify-center"
              onClick={() => setSidebarOpen(false)}
            >
              <RadarLogo />
            </NavLink>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden absolute right-4 top-4"
            style={{
              width: "40px",
              height: "40px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              zIndex: 60,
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

        {/* User Info */}
        <div className="user-info flex items-center gap-3 p-4 border-b border-gray-700">
          <div className="user-avatar">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
              {user?.email?.charAt(0).toUpperCase() || 'A'}
            </div>
          </div>
          <div className="user-details flex-1 min-w-0">
            <p className="user-email font-medium truncate">{user?.email || "admin@gmail.com"}</p>
            <p className="user-role text-sm text-gray-400">Administrador</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav flex-1 overflow-y-auto p-4">
          <h3 className="nav-section-title text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            ADMINISTRACIÓN
          </h3>

          <ul className="nav-menu space-y-1">
            {[
              { to: "/admin", icon: "📊", text: "Panel de Control", end: true },
              { to: "/admin/usuarios", icon: "👥", text: "Gestionar Usuarios" },
              { to: "/admin/plcs", icon: "⚙️", text: "Gestionar PLCs" },
              { to: "/admin/sensores", icon: "🌡️", text: "Gestionar Sensores" },
              { to: "/admin/motores", icon: "🧰", text: "Gestionar Motores" },
              { to: "/admin/clima", icon: "🌤️", text: "Monitoreo Clima" },
              { to: "/admin/reportes", icon: "📄", text: "Reportes" },
              { to: "/admin/logs", icon: "📋", text: "Ver Logs" },
            ].map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center px-3 py-3 rounded-lg transition-colors text-sm lg:text-base ${
                      isActive
                        ? "bg-gray-700 text-white border-l-4 border-green-500"
                        : "text-gray-300 hover:bg-gray-700 hover:text-white"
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
        </nav>

        {/* Footer */}
        <div className="sidebar-footer p-4 border-t border-gray-700">
          <ul className="nav-menu space-y-2">
            <li>
              <button
                onClick={handleLogout}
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

export default AdminSidebar;