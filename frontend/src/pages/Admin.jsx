import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import apiV1 from "../utils/apiV1";
import WeatherWidget, { useWeather } from "../components/WeatherWidget";
import "./Admin.css";

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState("light");
  const [loading, setLoading] = useState(true);
  const { weatherData, currentTime } = useWeather();
  const [systemStats, setSystemStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalSensors: 0,
    activeSensors: 0,
    totalPLCs: 0,
    activePLCs: 0,
    totalMotors: 0,
    activeMotors: 0
  });
  const [climateData, setClimateData] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [generatingExcel, setGeneratingExcel] = useState(false);

  const fetchSystemClimateData = async () => {
    try {
      const response = await apiV1.get("/climate/data");
      if (response.data && response.data.data) {
        setClimateData(response.data.data);
        console.log("🌡️ Datos del clima del sistema cargados:", response.data.data);
      }
    } catch (error) {
      console.warn("No se pudieron cargar los datos del clima del sistema:", error);
    }
  };

  const generateSystemAlerts = (stats, climateData) => {
    const alerts = [];
    
    if (stats.totalUsers === 0) {
      alerts.push({ type: 'warning', message: '⚠️ No hay usuarios registrados en el sistema' });
    }

    if (stats.totalSensors === 0) {
      alerts.push({ type: 'warning', message: '⚠️ No hay sensores configurados' });
    } else if (stats.activeSensors < stats.totalSensors) {
      const inactiveSensors = stats.totalSensors - stats.activeSensors;
      alerts.push({ type: 'warning', message: `⚠️ ${inactiveSensors} sensor(es) inactivo(s)` });
    }

    if (stats.totalPLCs === 0) {
      alerts.push({ type: 'warning', message: '⚠️ No hay PLCs configurados' });
    } else if (stats.activePLCs < stats.totalPLCs) {
      const inactivePLCs = stats.totalPLCs - stats.activePLCs;
      alerts.push({ type: 'warning', message: `⚠️ ${inactivePLCs} PLC(s) desconectado(s)` });
    }

    if (stats.totalMotors === 0) {
      alerts.push({ type: 'info', message: 'ℹ️ No hay motores registrados' });
    } else if (stats.activeMotors < stats.totalMotors) {
      const inactiveMotors = stats.totalMotors - stats.activeMotors;
      alerts.push({ type: 'warning', message: `⚠️ ${inactiveMotors} motor(es) inactivo(s)` });
    }

    if (climateData && climateData.length > 0) {
      const latestData = climateData[climateData.length - 1];
      const currentTemp = latestData.temperature;
      const currentHumidity = latestData.humidity;

      console.log(`🌡️ Datos del sistema - Temp: ${currentTemp}°C, Hum: ${currentHumidity}%`);

      if (currentTemp >= 35) {
        alerts.push({ 
          type: 'danger', 
          message: `🔥 ALERTA CRÍTICA: Temperatura del CPD EXTREMA - ${currentTemp}°C - Riesgo de daño a equipos` 
        });
      } else if (currentTemp >= 30) {
        alerts.push({ 
          type: 'warning', 
          message: `🌡️ Alerta: Temperatura del CPD ALTA - ${currentTemp}°C - Verificar sistemas de refrigeración` 
        });
      } else if (currentTemp >= 25) {
        alerts.push({ 
          type: 'info', 
          message: `⚠️ Aviso: Temperatura del CPD en aumento - ${currentTemp}°C - Monitorear` 
        });
      } else if (currentTemp <= 15) {
        alerts.push({ 
          type: 'info', 
          message: `❄️ Aviso: Temperatura del CPD BAJA - ${currentTemp}°C - Verificar calefacción` 
        });
      } else if (currentTemp >= 22 && currentTemp <= 24) {
        alerts.push({ 
          type: 'success', 
          message: `✅ Temperatura del CPD ÓPTIMA - ${currentTemp}°C - Condiciones ideales` 
        });
      } else {
        alerts.push({ 
          type: 'info', 
          message: `🌡️ Temperatura del CPD: ${currentTemp}°C - Dentro de parámetros normales` 
        });
      }

      if (currentHumidity >= 80) {
        alerts.push({ 
          type: 'danger', 
          message: `💧 ALERTA CRÍTICA: Humedad del CPD EXTREMA - ${currentHumidity}% - Riesgo de condensación` 
        });
      } else if (currentHumidity >= 70) {
        alerts.push({ 
          type: 'warning', 
          message: `💦 Alerta: Humedad del CPD ALTA - ${currentHumidity}% - Riesgo de humedad` 
        });
      } else if (currentHumidity >= 60) {
        alerts.push({ 
          type: 'info', 
          message: `💧 Aviso: Humedad del CPD en aumento - ${currentHumidity}% - Monitorear` 
        });
      } else if (currentHumidity <= 30) {
        alerts.push({ 
          type: 'warning', 
          message: `🏜️ Alerta: Humedad del CPD MUY BAJA - ${currentHumidity}% - Riesgo de estática` 
        });
      } else if (currentHumidity <= 40) {
        alerts.push({ 
          type: 'info', 
          message: `🌵 Aviso: Humedad del CPD BAJA - ${currentHumidity}% - Considerar humidificador` 
        });
      } else if (currentHumidity >= 40 && currentHumidity <= 60) {
        alerts.push({ 
          type: 'success', 
          message: `✅ Humedad del CPD ÓPTIMA - ${currentHumidity}% - Condiciones ideales` 
        });
      } else {
        alerts.push({ 
          type: 'info', 
          message: `💧 Humedad del CPD: ${currentHumidity}% - Dentro de parámetros normales` 
        });
      }

      if (climateData.length >= 2) {
        const previousData = climateData[climateData.length - 2];
        const tempChange = Math.abs(currentTemp - previousData.temperature);
        
        if (tempChange >= 5) {
          alerts.push({ 
            type: 'danger', 
            message: `📈 ALERTA: Cambio BRUSCO de temperatura - ${tempChange.toFixed(1)}°C en 2 minutos` 
          });
        } else if (tempChange >= 3) {
          alerts.push({ 
            type: 'warning', 
            message: `📊 Aviso: Cambio significativo de temperatura - ${tempChange.toFixed(1)}°C en 2 minutos` 
          });
        }
      }

      alerts.push({ 
        type: 'info', 
        message: `📊 Estado CPD: ${currentTemp}°C | ${currentHumidity}% - Monitoreo activo` 
      });
      
    } else {
      alerts.push({ 
        type: 'warning', 
        message: '📡 No hay datos del clima del sistema - Verificar sensores del CPD' 
      });
    }

    return alerts;
  };

  const updateAlerts = (stats, climateData) => {
    const allAlerts = generateSystemAlerts(stats, climateData);

    const hasCriticalAlerts = allAlerts.some(alert => 
      alert.type === 'danger' || alert.type === 'warning'
    );
    
    if (!hasCriticalAlerts && allAlerts.filter(a => 
      a.type === 'success' || a.type === 'info' && !a.message.includes('actualizado')
    ).length === 0) {
      allAlerts.push({ type: 'success', message: '✅ Todos los sistemas operando normalmente' });
    }

    if (allAlerts.length < 8) {
      allAlerts.push({ type: 'info', message: 'ℹ️ Sistema actualizado correctamente' });
    }

    setRecentAlerts(allAlerts);
  };

  const generateReport = async () => {
    try {
      setGeneratingReport(true);

      const reportData = {
        weather_condition: weatherData?.description || "Datos no disponibles",
        temperature: weatherData?.temp || 0,
        location: weatherData?.city || "Ubicación no disponible",
        humidity: weatherData?.humidity || 0,
        wind_speed: weatherData?.windSpeed || 0,
        feels_like: weatherData?.feelsLike || weatherData?.temp || 0,
        current_time: currentTime,
        system_temperature: climateData.length > 0 ? climateData[climateData.length - 1].temperature : 0,
        system_humidity: climateData.length > 0 ? climateData[climateData.length - 1].humidity : 0
      };

      console.log("Enviando datos al reporte:", reportData);

      const response = await apiV1.post(
        "/reports/generate-system-report", 
        reportData,
        {
          responseType: "blob",
        }
      );

      const file = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;

      const header = response.headers["content-disposition"];
      let filename = "system_report.pdf";

      if (header) {
        const match = header.match(/filename="?(.+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      alert("✅ Reporte generado y descargado correctamente");
    } catch (error) {
      console.error("Error generando PDF:", error);
      alert("❌ Error generando reporte");
    } finally {
      setGeneratingReport(false);
    }
  };

  const generateExcelReport = async () => {
    try {
      setGeneratingExcel(true);

      const reportData = {
        weather_condition: weatherData?.description || "Datos no disponibles",
        temperature: weatherData?.temp || 0,
        location: weatherData?.city || "Ubicación no disponible",
        humidity: weatherData?.humidity || 0,
        wind_speed: weatherData?.windSpeed || 0,
        feels_like: weatherData?.feelsLike || weatherData?.temp || 0,
        current_time: currentTime,
        system_temperature: climateData.length > 0 ? climateData[climateData.length - 1].temperature : 0,
        system_humidity: climateData.length > 0 ? climateData[climateData.length - 1].humidity : 0
      };

      console.log("Enviando datos al reporte Excel:", reportData);

      const response = await apiV1.post(
        "/reports/generate-excel-report", 
        reportData,
        {
          responseType: "blob",
        }
      );

      const file = new Blob([response.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = window.URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;

      const header = response.headers["content-disposition"];
      let filename = "system_report.xlsx";

      if (header) {
        const match = header.match(/filename="?(.+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      alert("✅ Reporte Excel generado y descargado correctamente");
    } catch (error) {
      console.error("Error generando Excel:", error);
      alert("❌ Error generando reporte Excel");
    } finally {
      setGeneratingExcel(false);
    }
  };

  useEffect(() => {
    console.log("✅ Componente Admin montado");
    
    const fetchSystemData = async () => {
      try {
        setLoading(true);
        
        const usersRes = await apiV1.get("/users");
        let users = [];
        if (Array.isArray(usersRes.data)) users = usersRes.data;
        else if (Array.isArray(usersRes.data.users)) users = usersRes.data.users;
        else if (Array.isArray(usersRes.data.data)) users = usersRes.data.data;
        else if (Array.isArray(usersRes.data.users_with_roles)) users = usersRes.data.users_with_roles;

        const activeUsers = users.filter(user => user.is_active).length;

        let sensors = [];
        try {
          const sensorsRes = await apiV1.get("/sensors");
          if (Array.isArray(sensorsRes.data)) sensors = sensorsRes.data;
          else if (Array.isArray(sensorsRes.data.sensors)) sensors = sensorsRes.data.sensors;
          else if (Array.isArray(sensorsRes.data.data)) sensors = sensorsRes.data.data;
        } catch (sensorError) {
          console.warn("No se pudieron cargar los sensores:", sensorError);
        }

        const activeSensors = sensors.filter(sensor => sensor.active !== false).length;

        let plcs = [];
        try {
          const plcsRes = await apiV1.get("/plcs");
          if (Array.isArray(plcsRes.data)) plcs = plcsRes.data;
          else if (Array.isArray(plcsRes.data.plcs)) plcs = plcsRes.data.plcs;
          else if (Array.isArray(plcsRes.data.data)) plcs = plcsRes.data.data;
        } catch (plcError) {
          console.warn("No se pudieron cargar los PLCs:", plcError);
        }

        const activePLCs = plcs.filter(plc => plc.status === 'active' || plc.is_active).length;

        let motors = [];
        try {
          const motorsRes = await apiV1.get("/motors");
          if (Array.isArray(motorsRes.data)) motors = motorsRes.data;
          else if (Array.isArray(motorsRes.data.motors)) motors = motorsRes.data.motors;
          else if (Array.isArray(motorsRes.data.data)) motors = motorsRes.data.data;
        } catch (motorError) {
          console.warn("No se pudieron cargar los motores:", motorError);
        }

        const activeMotors = motors.filter(motor => motor.status === 'running' || motor.is_active).length;

        const newStats = {
          totalUsers: users.length,
          activeUsers,
          totalSensors: sensors.length,
          activeSensors,
          totalPLCs: plcs.length,
          activePLCs,
          totalMotors: motors.length,
          activeMotors
        };
        
        setSystemStats(newStats);

        await fetchSystemClimateData();

      } catch (error) {
        console.error("Error cargando datos del sistema:", error);
        alert("❌ Error al cargar los datos del sistema");
      } finally {
        setLoading(false);
      }
    };

    fetchSystemData();

    const interval = setInterval(() => {
      fetchSystemClimateData();
      console.log("🔄 Actualizando datos del sistema...");
    }, 120000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    console.log("🌡️ Datos del sistema actualizados, generando alertas...");
    updateAlerts(systemStats, climateData);
  }, [climateData, systemStats]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <div className="admin-container min-h-screen">
      <div className="admin-background"></div>

      <div className="admin-content relative z-10">
        <div className="max-w-7xl mx-auto p-4 sm:p-6">
          {/* Header Principal */}
          <div className="bg-base-100 rounded-lg p-4 sm:p-6 mb-6 shadow-sm border border-base-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-base-content mb-2 truncate">
                  Panel de Control Principal
                </h1>
                <p className="text-sm sm:text-base text-base-content opacity-70 mb-3 sm:mb-4">
                  Sistema de Monitoreo Climático y IoT 
                </p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto justify-end">
                <button 
                  onClick={() => handleNavigate("/users")}
                  className="btn btn-outline btn-sm flex-1 sm:flex-none"
                >
                </button>
                <button 
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm flex-1 sm:flex-none"
                >
                </button>
              </div>
            </div>
          </div>

          {/* Widget de Clima Externo */}
          <div className="mb-6">
            <WeatherWidget />
          </div>

          {/* Estado del Clima del Sistema */}
          {climateData.length > 0 && (
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 sm:p-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-xl sm:text-2xl">🌡️</span>
                <div>
                  <h3 className="font-semibold text-primary text-sm sm:text-base">Estado del Clima del CPD</h3>
                  <p className="text-xs sm:text-sm text-primary opacity-80">
                    Temperatura: <strong>{climateData[climateData.length - 1].temperature}°C</strong> • 
                    Humedad: <strong>{climateData[climateData.length - 1].humidity}%</strong>
                  </p>
                  <p className="text-xs text-primary opacity-60 mt-1">
                    Última actualización: {new Date().toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Alertas del Sistema */}
          <div className="bg-base-100 rounded-lg p-4 sm:p-5 shadow-sm border border-base-300 mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-base-content mb-4">Alertas del Sistema</h2>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {recentAlerts.length > 0 ? (
                recentAlerts.map((alert, index) => (
                  <div 
                    key={index} 
                    className={`
                      p-2 sm:p-3 rounded-lg border shadow-sm flex items-start gap-2 text-xs sm:text-sm
                      ${alert.type === 'success' 
                        ? 'bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400' 
                        : alert.type === 'warning' 
                        ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                        : alert.type === 'danger'
                        ? 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
                        : 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
                      }
                    `}
                  >
                    <span className="font-medium break-words">{alert.message}</span>
                  </div>
                ))
              ) : (
                <div className="p-2 sm:p-3 rounded-lg border border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400 shadow-sm">
                  <span className="text-xs sm:text-sm font-medium">✅ No hay alertas activas - Todo funciona correctamente</span>
                </div>
              )}
            </div>
          </div>

          {/* Resumen de Actividad */}
          <div className="bg-base-100 rounded-lg p-4 sm:p-5 shadow-sm border border-base-300 mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-base-content mb-4">Resumen de Actividad</h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-primary text-primary-content rounded border border-primary">
                <div className="text-base sm:text-lg font-bold">{systemStats.totalUsers}</div>
                <div className="text-xs">Usuarios</div>
              </div>
              <div className="p-3 bg-secondary text-secondary-content rounded border border-secondary">
                <div className="text-base sm:text-lg font-bold">{systemStats.totalSensors}</div>
                <div className="text-xs">Sensores</div>
              </div>
              <div className="p-3 bg-accent text-accent-content rounded border border-accent">
                <div className="text-base sm:text-lg font-bold">{systemStats.totalPLCs}</div>
                <div className="text-xs">PLCs</div>
              </div>
              <div className="p-3 bg-neutral text-neutral-content rounded border border-neutral">
                <div className="text-base sm:text-lg font-bold">{systemStats.totalMotors}</div>
                <div className="text-xs">Motores</div>
              </div>
            </div>
          </div>

          {/* Generar Reportes */}
          <div className="bg-base-100 rounded-lg p-4 sm:p-6 shadow-sm border border-base-300">
            <h2 className="text-lg sm:text-xl font-bold text-base-content mb-4">📊 Generar Reportes del Sistema</h2>
            <div className="flex flex-col lg:flex-row items-start justify-between gap-4 sm:gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-base-content opacity-70 mb-4 text-sm sm:text-base">
                  Genera reportes completos con toda la información del sistema en diferentes formatos:
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
                  {/* Reporte PDF */}
                  <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 sm:p-4">
                    <h3 className="font-semibold text-base-content mb-2 text-sm sm:text-base">📄 Reporte PDF</h3>
                    <ul className="text-xs sm:text-sm text-base-content opacity-80 space-y-1">
                      <li>• Formato profesional</li>
                      <li>• Gráficas y análisis</li>
                      <li>• Ideal ejecutivo</li>
                    </ul>
                  </div>
                  
                  {/* Reporte Excel */}
                  <div className="bg-success/10 border border-success/20 rounded-lg p-3 sm:p-4">
                    <h3 className="font-semibold text-base-content mb-2 text-sm sm:text-base">📊 Reporte Excel</h3>
                    <ul className="text-xs sm:text-sm text-base-content opacity-80 space-y-1">
                      <li>• Datos estructurados</li>
                      <li>• Ideal para análisis</li>
                      <li>• Fácil de procesar</li>
                    </ul>
                  </div>
                </div>

                {weatherData && (
                  <div className="mt-3 p-2 sm:p-3 bg-info/10 rounded border border-info/20">
                    <p className="text-xs sm:text-sm text-info font-medium">
                      📍 Incluye datos climáticos: {weatherData.city} - {weatherData.temp}°C
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-2 sm:gap-3 w-full sm:w-auto">
                {/* Botón PDF */}
                <button
                  onClick={generateReport}
                  disabled={generatingReport || !weatherData}
                  className="btn btn-primary btn-sm sm:btn-lg flex items-center gap-2 w-full sm:min-w-[180px] justify-center"
                >
                  {generatingReport ? (
                    <>
                      <span className="loading loading-spinner loading-xs sm:loading-sm"></span>
                      <span className="text-xs sm:text-sm">Generando PDF...</span>
                    </>
                  ) : (
                    <>
                      <span>📄</span>
                      <span className="text-xs sm:text-sm">Generar PDF</span>
                    </>
                  )}
                </button>
                
                {/* Botón Excel */}
                <button
                  onClick={generateExcelReport}
                  disabled={generatingExcel || !weatherData}
                  className="btn btn-success btn-sm sm:btn-lg flex items-center gap-2 w-full sm:min-w-[180px] justify-center"
                >
                  {generatingExcel ? (
                    <>
                      <span className="loading loading-spinner loading-xs sm:loading-sm"></span>
                      <span className="text-xs sm:text-sm">Generando Excel...</span>
                    </>
                  ) : (
                    <>
                      <span>📊</span>
                      <span className="text-xs sm:text-sm">Generar Excel</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {/* Información adicional */}
            <div className="mt-4 p-2 sm:p-3 bg-warning/10 rounded border border-warning/20">
              <p className="text-xs sm:text-sm text-warning">
                💡 <strong>Recomendación:</strong> PDF para presentaciones, Excel para análisis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}