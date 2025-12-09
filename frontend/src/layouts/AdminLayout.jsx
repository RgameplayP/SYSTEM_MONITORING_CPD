// src/layouts/AdminLayout.jsx
import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import { useSidebar } from "../hooks/useSidebar";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { sidebarOpen, setSidebarOpen } = useSidebar();

  const goBack = () => {
    try {
      navigate(-1);
    } catch {
      window.history.back();
    }
  };

  const goForward = () => {
    try {
      navigate(1);
    } catch {
      window.history.forward();
    }
  };

  const goHome = () => {
    navigate("/");
  };

  const handleOpenSidebar = () => {
    setSidebarOpen(true);
  };

  return (
    <div className="admin-layout min-h-screen flex">
      <AdminSidebar 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
      />

      <div className="flex-1 flex flex-col lg:ml-72">
        <header className="admin-topbar bg-base-200 p-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenSidebar}
              className="btn btn-ghost lg:hidden text-xl p-2"
              title="Abrir menú"
            >
              ☰
            </button>

            <button onClick={goBack} className="btn btn-ghost btn-sm" title="Atrás">
              ←
            </button>
            <button onClick={goForward} className="btn btn-ghost btn-sm" title="Adelante">
              →
            </button>

            <button onClick={goHome} className="btn btn-ghost btn-sm ml-2" title="Ir al Home">
              🏠 Home
            </button>

            <span className="ml-3 font-semibold">Administración</span>
          </div>

          <div></div>
        </header>

        <main className="main-content p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}