// ClimaAdminPage.stories.jsx
import React from "react";
import ClimaAdminPage from "../components/ClimaAdminPage";
import { WeatherProvider } from "../components/WeatherWidget";

export default {
  title: "Components/ClimaAdminPage",
  component: ClimaAdminPage,
};

/* ----------------------------------------------------
   Default
---------------------------------------------------- */
export const Default = () => (
  <WeatherProvider>
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-6">
      <ClimaAdminPage />
    </div>
  </WeatherProvider>
);

/* ----------------------------------------------------
   Dark Mode
---------------------------------------------------- */
export const DarkMode = () => (
  <WeatherProvider>
    <div className="dark bg-gray-900 min-h-screen p-6">
      <ClimaAdminPage />
    </div>
  </WeatherProvider>
);

/* ----------------------------------------------------
   Light Mode
---------------------------------------------------- */
export const LightMode = () => (
  <WeatherProvider>
    <div className="bg-gray-50 min-h-screen p-6">
      <ClimaAdminPage />
    </div>
  </WeatherProvider>
);

/* ----------------------------------------------------
   Mobile View
---------------------------------------------------- */
export const MobileView = () => (
  <WeatherProvider>
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-4">
      <div className="max-w-sm mx-auto">
        <ClimaAdminPage />
      </div>
    </div>
  </WeatherProvider>
);

/* ----------------------------------------------------
   Tablet View
---------------------------------------------------- */
export const TabletView = () => (
  <WeatherProvider>
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <ClimaAdminPage />
      </div>
    </div>
  </WeatherProvider>
);

/* ----------------------------------------------------
   With Dashboard Context
---------------------------------------------------- */
export const WithDashboardContext = () => (
  <WeatherProvider>
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            Panel de Administración
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Este es el contexto de un dashboard donde se integraría el widget del clima
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Estadísticas del Sistema
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-blue-700 dark:text-blue-300">
                    El widget de clima se integra en el panel de administración para monitoreo ambiental
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <ClimaAdminPage />
          </div>
        </div>
      </div>
    </div>
  </WeatherProvider>
);