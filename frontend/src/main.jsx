import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { WeatherProvider } from "./components/WeatherWidget";
import "./index.css";

// ⚡ Lazy-load de TODAS las páginas pesadas
const App = lazy(() => import("./App"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ManageUsers = lazy(() => import("./pages/ManageUsers"));
const ManageSensors = lazy(() => import("./pages/ManageSensors"));
const ManageMotors = lazy(() => import("./pages/ManageMotors"));
const ClimateMonitor = lazy(() => import("./pages/ClimateMonitor"));
const ManagePLCs = lazy(() => import("./pages/ManagePLCs"));
const PLCList = lazy(() => import("./pages/PLCList"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const SystemLogs = lazy(() => import("./pages/SystemLogs"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));

// ⚡ Lazy-loading de componentes pesados
const ClimaAdminPage = lazy(() => import("./components/ClimaAdminPage"));

// =========================
// AUTH LÓGICA
// =========================
function PrivateRoute({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <div className="p-4">Cargando...</div>;
  return token ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { token, loading, user } = useAuth();
  if (loading) return <div className="p-4">Cargando...</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (!user?.roles?.includes("admin")) return <Navigate to="/dashboard" replace />;
  return children;
}

// =========================
// RENDER
// =========================
const root = document.getElementById("root");

createRoot(root).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <WeatherProvider>
          <Suspense fallback={<div className="p-4">Cargando...</div>}>
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/login" element={<Login />} />

              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<Admin />} />
                <Route path="usuarios" element={<ManageUsers />} />
                <Route path="plcs" element={<ManagePLCs />} />
                <Route path="sensores" element={<ManageSensors />} />
                <Route path="motores" element={<ManageMotors />} />
                <Route path="clima" element={<ClimateMonitor />} />
                <Route path="reportes" element={<ReportsPage />} />
                <Route path="logs" element={<SystemLogs />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </WeatherProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
