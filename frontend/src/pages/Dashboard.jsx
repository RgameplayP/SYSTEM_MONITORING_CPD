// src/pages/Dashboard.jsx
import React, { useState, useEffect, Suspense, lazy, useMemo } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import apiV1 from "../utils/apiV1";
import WeatherWidget from "../components/WeatherWidget";
import UserSidebar from "../components/UserSidebar";
import "./ClimateMonitor.css";
import "./Dashboard.css";

// ⚡ Lazy load de Recharts (muy importante)
const LazyLineChart = lazy(() => import("../components/OptimizedLineChart"));

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [climateData, setClimateData] = useState([]);
  const [sensorsData, setSensorsData] = useState({});
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hiddenLines, setHiddenLines] = useState({});
  const [currentTheme, setCurrentTheme] = useState("dark");

  // ================================
  // ⚡ OPTIMIZACIÓN 1 - Tema
  // ================================
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setCurrentTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    setCurrentTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // ================================
  // ⚡ OPTIMIZACIÓN 2 - Fetch ligero
  // ================================
  useEffect(() => {
    const fetchData = () => {
      apiV1.get("/climate/data").then((res) => {
        const transformed = res.data.data.map((item, index) => {
          const t = new Date();
          t.setMinutes(t.getMinutes() - (9 - index));
          return {
            ...item,
            time: t.toLocaleTimeString("es-BO", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
              .replace("a. m.", "AM")
              .replace("p. m.", "PM"),
          };
        });
        setClimateData(transformed);
      });

      apiV1.get("/sensors/data").then((res) => {
        const transformed = {};
        Object.keys(res.data).forEach((sensorName) => {
          const sensor = res.data[sensorName];
          const readings = sensor.readings.map((item, index) => {
            const t = new Date();
            t.setMinutes(t.getMinutes() - (9 - index));

            return {
              time: t.toLocaleTimeString("es-BO", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
                .replace("a. m.", "AM")
                .replace("p. m.", "PM"),
              temperature: item.value1 || item.temperature || item.value,
              humidity: item.value2 || item.humidity || item.value,
              value: item.value,
            };
          });

          transformed[sensorName] = {
            ...sensor,
            readings,
          };
        });

        setSensorsData(transformed);
      });
    };

    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrentTime = () =>
    currentTime
      .toLocaleTimeString("es-BO", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
      .replace("a. m.", "AM")
      .replace("p. m.", "PM");

  // ================================
  // ⚡ OPTIMIZACIÓN 3 - Memoización
  // ================================
  const memoClimateData = useMemo(() => climateData, [climateData]);

  const memoSensorsData = useMemo(() => sensorsData, [sensorsData]);

  // ================================
  // ⚡ OPTIMIZACIÓN 4 - Toggle
  // ================================
  const toggleLineVisibility = (sensorName, lineType) => {
    setHiddenLines((prev) => ({
      ...prev,
      [`${sensorName}-${lineType}`]: !prev[`${sensorName}-${lineType}`],
    }));
  };

  // ================================
  // 🔥 INTERFACE
  // ================================
  return (
    <div className="dashboard-layout">
      <UserSidebar />

      {/* contenedor */}
      <div className="main-content-wrapper with-sidebar">
        <header className="dashboard-header">
          <h1 className="header-title">Climate Control Dashboard</h1>

          <div className="header-actions">
            <span className="user-welcome">Usuario: {user?.email}</span>
            <span className="update-time">
              Última actualización: {formatCurrentTime()}
            </span>
          </div>
        </header>

        <main className="dashboard-main-content">
          <div className="climate-container">
            <div className="status-section">
              <h2 className="section-title">Estado del Sistema</h2>

              {/* tarjetas */}
              <div className="status-cards">
                <div className="status-card">
                  <h3>Temperatura</h3>
                  <span className="status-badge normal">Normal</span>
                  <span className="reading-value">
                    {memoClimateData[memoClimateData.length - 1]?.temperature ||
                      "--"}
                    °C
                  </span>
                </div>

                <div className="status-card">
                  <h3>Humedad</h3>
                  <span className="status-badge normal">Normal</span>
                  <span className="reading-value">
                    {memoClimateData[memoClimateData.length - 1]?.humidity ||
                      "--"}
                    %
                  </span>
                </div>

                <div className="status-card">
                  <h3>Sensores Activos</h3>
                  <span className="reading-value">
                    {Object.values(memoSensorsData).filter(
                      (s) => s.sensor_info?.active
                    ).length}
                  </span>
                </div>
              </div>

              {/* climate widget */}
              <WeatherWidget />

              {/* ================================ */}
              {/* 🔥 Lazy load de las gráficas */}
              {/* ================================ */}
              <div className="charts-wrapper">
                <Suspense fallback={<div>Cargando gráficas...</div>}>
                  <LazyLineChart
                    title="Temperatura General - Últimos 10 minutos"
                    data={memoClimateData}
                    dataKey="temperature"
                    unit="°C"
                    color="#ff7300"
                  />

                  <LazyLineChart
                    title="Humedad General - Últimos 10 minutos"
                    data={memoClimateData}
                    dataKey="humidity"
                    unit="%"
                    color="#007bff"
                  />
                </Suspense>
              </div>

              {/* sensores individuales */}
              <div className="sensors-section">
                <h2 className="sensors-title">📡 Monitoreo Individual</h2>

                <Suspense fallback={<div>Cargando sensores...</div>}>
                  {Object.keys(memoSensorsData).map((sensorName) => {
                    const sensor = memoSensorsData[sensorName];
                    if (!sensor.sensor_info?.active) return null;

                    const type = sensor.sensor_info.type;

                    return (
                      <LazyLineChart
                        key={sensorName}
                        title={sensor.sensor_info.name}
                        data={sensor.readings}
                        dataKey={type === "HUM" ? "humidity" : "temperature"}
                        unit={type === "HUM" ? "%" : "°C"}
                        color={type === "HUM" ? "#007bff" : "#ff7300"}
                      />
                    );
                  })}
                </Suspense>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* botón theme */}
      <button className="theme-toggle" onClick={toggleTheme}>
        {currentTheme === "dark" ? "☀️" : "🌙"}
      </button>
    </div>
  );
}
