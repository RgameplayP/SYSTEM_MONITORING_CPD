import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { useWeather } from "../components/WeatherWidget";
import { useAuth } from "../contexts/AuthContext";
import BB8ThemeToggle from "../components/BB8ThemeToggle";
import "./ReportsPage.css";

function ReportsPage() {
  const [loading, setLoading] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const { weatherData, currentTime } = useWeather();
  const { user } = useAuth();
  const [theme, setTheme] = useState("dark");

  // Inicializar tema
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // Cargar reportes recientes desde la API al montar el componente
  useEffect(() => {
    loadRecentReports();
  }, []);

  const loadRecentReports = async () => {
    try {
      const response = await api.get("/api/v1/reports/history");
      setRecentReports(response.data);
    } catch (error) {
      console.error("Error cargando reportes recientes:", error);
      // Fallback a localStorage solo para desarrollo
      const stored = localStorage.getItem('recentReports');
      if (stored) {
        setRecentReports(JSON.parse(stored));
      } else {
        // Cargar reportes de ejemplo solo si no hay nada
        const defaultReports = [
          {
            id: 1,
            report_type: "system",
            report_name: "Reporte Completo del Sistema",
            icon: "📄",
            generated_at: new Date().toISOString(),
            filename: `reporte_completo_${new Date().toISOString().slice(0, 10)}.pdf`
          },
          {
            id: 2,
            report_type: "weather",
            report_name: "Condiciones Climáticas",
            icon: "🌡️",
            generated_at: new Date(Date.now() - 86400000).toISOString(),
            filename: `reporte_climatico_${new Date(Date.now() - 86400000).toISOString().slice(0, 10)}.pdf`
          }
        ];
        setRecentReports(defaultReports);
      }
    }
  };

  // Función para guardar reporte en la base de datos
  const saveReportToDatabase = async (reportData) => {
    try {
      await api.post("/api/v1/reports/history", reportData);
    } catch (error) {
      console.error("Error guardando reporte en historial:", error);
      // Fallback a localStorage
      const stored = localStorage.getItem('recentReports') || '[]';
      const reports = JSON.parse(stored);
      reports.unshift({
        id: Date.now(),
        ...reportData,
        generated_at: new Date().toISOString()
      });
      localStorage.setItem('recentReports', JSON.stringify(reports.slice(0, 10)));
    }
  };

  // Función para el reporte de clima
  const generateWeatherReport = async () => {
    setLoading('weather');
    try {
      const reportData = {
        emoji: weatherData?.emoji || "☁️",
        description: weatherData?.description || "Datos no disponibles",
        temperature: weatherData?.temp || 0,
        location: weatherData?.city || "La Paz, Bolivia",
        humidity: weatherData?.humidity || 0,
        wind_speed: weatherData?.windSpeed || 0,
        feels_like: weatherData?.feelsLike || weatherData?.temp || 0,
        current_time: currentTime || new Date().toLocaleTimeString('es-BO', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: true 
        }).replace('a. m.', 'a. m.').replace('p. m.', 'p. m.'),
        system_temperature: 0,
        system_humidity: 0
      };

      console.log("📤 Enviando datos EXACTOS del WeatherWidget:", reportData);

      const response = await api.post(
        "/api/v1/reports/weather",
        reportData,
        { responseType: "blob" }
      );

      // Crear blob y descargar
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const timestamp = new Date().toISOString().slice(0, 10);
      const filename = `reporte_climatico_${timestamp}.pdf`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Agregar a reportes recientes en la base de datos
      await addToRecentReports('weather', 'Condiciones Climáticas', '🌡️', filename);
      
      alert("✅ Reporte climático generado y descargado correctamente");
    } catch (error) {
      console.error("Error generando reporte climático:", error);
      alert(`Error al generar el reporte: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(null);
    }
  };

  // Función para el reporte de alertas
  const generateAlertsReport = async () => {
    setLoading('alerts');
    try {
      const climateResponse = await api.get("/api/v1/climate/data");
      const climateData = climateResponse.data?.data || [];
      
      const reportData = {
        system_temperature: climateData.length > 0 ? climateData[climateData.length - 1].temperature : 0,
        system_humidity: climateData.length > 0 ? climateData[climateData.length - 1].humidity : 0
      };

      console.log("📤 Enviando datos para alertas:", reportData);

      const response = await api.post(
        "/api/v1/reports/alerts",
        reportData,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const timestamp = new Date().toISOString().slice(0, 10);
      const filename = `alertas_sistema_${timestamp}.pdf`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      await addToRecentReports('alerts', 'Alertas del Sistema CPD', '⚠️', filename);
      
      alert("✅ Reporte de alertas generado y descargado correctamente");
    } catch (error) {
      console.error("Error generando reporte de alertas:", error);
      alert(`Error al generar el reporte: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(null);
    }
  };

  // Función genérica para otros reportes
  const generateReport = async (reportType, reportName, reportIcon) => {
    setLoading(reportType);
    try {
      const response = await api.post(
        `/api/v1/reports/${reportType}`,
        {},
        { responseType: 'blob' }
      );
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().slice(0, 10);
      const filename = `${reportName.toLowerCase().replace(/\s+/g, '_')}_${timestamp}.pdf`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      await addToRecentReports(reportType, reportName, reportIcon, filename);
      
    } catch (error) {
      console.error(`Error generando reporte ${reportType}:`, error);
      alert(`Error al generar el reporte: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(null);
    }
  };

  // Función para agregar reportes recientes
  const addToRecentReports = async (type, name, icon, filename) => {
    const reportData = {
      report_type: type,
      report_name: name,
      icon: icon,
      filename: filename
    };
    
    // Guardar en base de datos
    await saveReportToDatabase(reportData);
    
    // Actualizar UI localmente
    const newReport = {
      id: Date.now(),
      report_type: type,
      report_name: name,
      icon: icon,
      generated_at: new Date().toISOString(),
      filename: filename
    };
    
    setRecentReports(prev => [newReport, ...prev.slice(0, 9)]); // Mantener 10 más recientes
  };

  // Función para descargar reporte reciente
  const downloadRecentReport = async (report) => {
    try {
      if (report.report_type === 'weather') {
        await generateWeatherReport();
      } else if (report.report_type === 'alerts') {
        await generateAlertsReport();
      } else {
        await generateReport(report.report_type, report.report_name, report.icon);
      }
    } catch (error) {
      console.error("Error descargando reporte:", error);
      alert("Error al descargar el reporte");
    }
  };

  // Función para limpiar historial (solo localStorage)
  const clearLocalHistory = () => {
    if (window.confirm("¿Estás seguro de que quieres limpiar el historial local?")) {
      localStorage.removeItem('recentReports');
      // Recargar reportes desde la base de datos
      loadRecentReports();
      alert("Historial local limpiado");
    }
  };

  const reportCategories = [
    {
      title: "🌤️ Reportes Climáticos",
      description: "Reportes de condiciones climáticas actuales",
      reports: [
        {
          type: "weather",
          name: "Condiciones Climáticas Actuales",
          description: "Estado actual del clima y condiciones ambientales",
          icon: "🌡️",
          gradient: "gradient-blue",
          customFunction: generateWeatherReport
        }
      ]
    },
    {
      title: "📈 Reportes Ejecutivos",
      description: "Resúmenes ejecutivos del sistema",
      reports: [
        {
          type: "executive",
          name: "Resumen Ejecutivo",
          description: "Resumen general del estado del sistema",
          icon: "📊",
          gradient: "gradient-green"
        }
      ]
    },
    {
      title: "🚨 Reportes de Seguridad",
      description: "Alertas y monitoreo del CPD",
      reports: [
        {
          type: "alerts",
          name: "Alertas del Sistema CPD",
          description: "Estado de alertas de temperatura y humedad del CPD",
          icon: "⚠️",
          gradient: "gradient-red",
          customFunction: generateAlertsReport
        },
        {
          type: "logs",
          name: "Logs del Sistema",
          description: "Registro de eventos y actividades del sistema",
          icon: "📋",
          gradient: "gradient-orange"
        }
      ]
    },
    {
      title: "📊 Reportes Gráficos",
      description: "Gráficas y visualizaciones del sistema",
      reports: [
        {
          type: "charts",
          name: "Gráficas del Sistema",
          description: "Gráficas generales e individuales de sensores",
          icon: "📈",
          gradient: "gradient-purple"
        }
      ]
    },
    {
      title: "👥 Reportes de Usuarios",
      description: "Información de usuarios del sistema",
      reports: [
        {
          type: "users",
          name: "Usuarios del Sistema",
          description: "Listado detallado de usuarios con información completa",
          icon: "👤",
          gradient: "gradient-indigo"
        }
      ]
    },
    {
      title: "⚙️ Reportes de Dispositivos",
      description: "Información de PLCs y sensores",
      reports: [
        {
          type: "plcs",
          name: "Dispositivos PLC",
          description: "Estado y configuración de dispositivos PLC",
          icon: "🔧",
          gradient: "gradient-cyan"
        },
        {
          type: "sensors",
          name: "Sensores por Tipo",
          description: "Distribución y estado de sensores por categoría",
          icon: "🌡️",
          gradient: "gradient-teal"
        }
      ]
    },
  ];

  const handleReportClick = (report) => {
    if (report.customFunction) {
      report.customFunction();
    } else {
      generateReport(report.type, report.name, report.icon);
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('es-BO'),
      time: date.toLocaleTimeString('es-BO', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }).replace('a. m.', 'a.m.').replace('p. m.', 'p.m.')
    };
  };

  const getThemeClass = (baseClass) => {
    return `${baseClass}${theme === 'dark' ? '-dark' : '-light'}`;
  };

  return (
    <div className={`reports-container ${theme === "dark" ? "bg-gray-900" : "bg-gray-50"}`}>
      {/* 🔹 Barra superior con título y botón de tema */}
      <div className="reports-header">
        <div>
          <h1 className="text-2xl-mobile font-bold text-accent">
            📊 Reportes del Sistema
          </h1>
          <p className={`mt-2 text-sm-mobile ${getThemeClass('text-secondary')}`}>
            Genera y descarga reportes específicos del sistema de monitoreo
          </p>
        </div>
        <BB8ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>

      {/* 🔹 Categorías de Reportes */}
      <div className="space-y-6">
        {reportCategories.map((category, categoryIndex) => (
          <div key={categoryIndex} className={`reports-category ${getThemeClass('reports-category')}`}>
            <div className="mb-mobile">
              <h2 className="text-xl-mobile font-semibold text-accent">
                {category.title}
              </h2>
              <p className={`mt-1 text-sm-mobile ${getThemeClass('text-secondary')}`}>
                {category.description}
              </p>
            </div>

            <div className="reports-grid">
              {category.reports.map((report, reportIndex) => (
                <div 
                  key={reportIndex}
                  className={`report-card ${getThemeClass('report-card')}`}
                  onClick={() => handleReportClick(report)}
                >
                  <div className="flex items-start mb-3">
                    <div className={`report-icon ${report.gradient}`}>
                      <span className="text-white text-xl">{report.icon}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-semibold text-sm-mobile ${getThemeClass('text-primary')}`}>
                        {report.name}
                      </h3>
                    </div>
                  </div>
                  
                  <p className={`text-xs text-sm-mobile mb-4 ${getThemeClass('text-secondary')}`}>
                    {report.description}
                  </p>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReportClick(report);
                    }}
                    disabled={loading === report.type}
                    className={`generate-btn ${report.gradient}`}
                  >
                    {loading === report.type ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generando...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center">
                        📄 Generar PDF
                      </span>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 🔹 Reportes Recientes */}
      <div className={`recent-reports ${getThemeClass('recent-reports')}`}>
        <div className="flex-col-mobile justify-between items-start gap-4 mb-6">
          <h2 className="text-xl-mobile font-semibold text-accent">
            📋 Reportes Recientes
          </h2>
          {recentReports.length > 0 && (
            <button 
              onClick={clearLocalHistory}
              className="text-sm text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 font-medium px-3 py-2 rounded-lg border border-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-2 sm:mt-0"
              title="Limpiar historial local"
            >
              Limpiar Local
            </button>
          )}
        </div>
        <div className="space-y-3">
          {recentReports.length > 0 ? (
            recentReports.map((report) => {
              const { date, time } = formatDateTime(report.generated_at);
              return (
                <div key={report.id} className={`recent-report-item ${getThemeClass('recent-report-item')}`}>
                  <div className="flex items-center">
                    <span className="text-2xl mr-4">{report.icon}</span>
                    <div>
                      <h4 className={`font-medium text-sm-mobile ${getThemeClass('text-primary')}`}>
                        {report.report_name}
                      </h4>
                      <p className={`text-xs ${getThemeClass('text-secondary')}`}>
                        Generado: {date} a las {time}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => downloadRecentReport(report)}
                    className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    ⬇️ Descargar
                  </button>
                </div>
              );
            })
          ) : (
            <div className={`empty-state ${getThemeClass('empty-state')}`}>
              <span className="text-4xl mb-2 block">📭</span>
              <p className="text-sm-mobile">No hay reportes recientes</p>
              <p className="text-xs mt-1">Genera tu primer reporte para verlo aquí</p>
            </div>
          )}
        </div>
      </div>

      {/* 🔹 Información de Uso */}
      <div className={`info-box ${getThemeClass('info-box')}`}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <span className="text-blue-500 text-lg">💡</span>
          </div>
          <div className="ml-3">
            <h3 className={`text-sm font-medium ${
              theme === "dark" ? "text-blue-300" : "text-blue-800"
            }`}>
              Tip de uso
            </h3>
            <p className={`text-sm mt-1 ${
              theme === "dark" ? "text-blue-400" : "text-blue-700"
            }`}>
              Cada reporte genera un PDF  con información detallada y organizada de esa sección particular del sistema,
              se pueden generar reportes para cualquier sección del sistema, es posible  descargarlos en cualquier momento y ademas
              se almacenan 10 reportes recientes en el historial.
              <br />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportsPage;