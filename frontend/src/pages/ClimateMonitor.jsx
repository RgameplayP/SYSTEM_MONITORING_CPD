import React, { useState, useEffect, useCallback } from "react";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import apiV1 from "../utils/apiV1";
import WeatherWidget from "../components/WeatherWidget";
import "./ClimateMonitor.css";

export default function ClimateMonitor() {
  const [climateData, setClimateData] = useState([]);
  const [sensorsData, setSensorsData] = useState({});
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hiddenLines, setHiddenLines] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Memoizar funciones para evitar re-renders innecesarios
  const fetchClimateData = useCallback(async () => {
    try {
      const res = await apiV1.get("/climate/data");
      const transformedData = res.data.data.map((item, index) => {
        const itemTime = new Date(currentTime);
        const minutesAgo = 9 - index;
        itemTime.setMinutes(itemTime.getMinutes() - minutesAgo);
        
        return {
          ...item,
          time: itemTime.toLocaleTimeString('es-BO', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
          }).replace('a. m.', 'AM').replace('p. m.', 'PM'),
          actualTimestamp: itemTime.getTime()
        };
      });
      
      // Transición suave al actualizar datos
      setClimateData(prevData => {
        if (JSON.stringify(prevData) !== JSON.stringify(transformedData)) {
          return transformedData;
        }
        return prevData;
      });
    } catch (err) {
      console.error("Error al obtener clima:", err);
    }
  }, [currentTime]);

  const fetchSensorsData = useCallback(async () => {
    try {
      const res = await apiV1.get("/sensors/data");
      const transformedSensorsData = {};
      
      Object.keys(res.data).forEach(sensorName => {
        const sensorData = res.data[sensorName];
        
        if (sensorData.sensor_info?.type === "HYBRID") {
          transformedSensorsData[sensorName] = {
            ...sensorData,
            readings: sensorData.readings.map((item, index) => {
              const itemTime = new Date(currentTime);
              const minutesAgo = 9 - index;
              itemTime.setMinutes(itemTime.getMinutes() - minutesAgo);
              
              return {
                time: itemTime.toLocaleTimeString('es-BO', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: true 
                }).replace('a. m.', 'AM').replace('p. m.', 'PM'),
                temperature: item.value1 || item.temperature || item.value,
                humidity: item.value2 || item.humidity || item.value,
                temperatureFormatted: `${(item.value1 || item.temperature || item.value)}°C`,
                humidityFormatted: `${(item.value2 || item.humidity || item.value)}%`,
                actualTimestamp: itemTime.getTime()
              };
            })
          };
        } else {
          transformedSensorsData[sensorName] = {
            ...sensorData,
            readings: sensorData.readings.map((item, index) => {
              const itemTime = new Date(currentTime);
              const minutesAgo = 9 - index;
              itemTime.setMinutes(itemTime.getMinutes() - minutesAgo);
              
              const value = item.value || item.reading || 0;
              let formattedValue = value;
              
              if (sensorData.sensor_info?.type === "TEMP") {
                formattedValue = `${value}°C`;
              } else if (sensorData.sensor_info?.type === "HUM") {
                formattedValue = `${value}%`;
              }
              
              return {
                ...item,
                time: itemTime.toLocaleTimeString('es-BO', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: true 
                }).replace('a. m.', 'AM').replace('p. m.', 'PM'),
                valueFormatted: formattedValue,
                actualTimestamp: itemTime.getTime()
              };
            })
          };
        }
      });
      
      // Actualización suave sin re-render completo
      setSensorsData(prevData => {
        if (JSON.stringify(prevData) !== JSON.stringify(transformedSensorsData)) {
          return transformedSensorsData;
        }
        return prevData;
      });
    } catch (err) {
      console.error("Error al obtener datos de sensores:", err);
    }
  }, [currentTime]);

  const fetchAllData = useCallback(async () => {
    if (initialLoad) {
      setInitialLoad(false);
    }
    
    await Promise.all([
      fetchClimateData(),
      fetchSensorsData()
    ]);
    
    setIsRefreshing(false);
  }, [fetchClimateData, fetchSensorsData, initialLoad]);

  useEffect(() => {
    fetchAllData();
    
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      fetchAllData();
    }, 60000);

    return () => clearInterval(interval);
  }, [fetchAllData]);

  const formatCurrentTime = useCallback(() => {
    return currentTime.toLocaleTimeString('es-BO', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    }).replace('a. m.', 'AM').replace('p. m.', 'PM');
  }, [currentTime]);

  // Función optimizada para actualizar datos
  const refreshData = useCallback(async () => {
    setIsRefreshing(true);
    setCurrentTime(new Date());
    
    // Pequeño delay para mostrar feedback visual
    setTimeout(() => {
      fetchAllData();
    }, 300);
  }, [fetchAllData]);

  const toggleLineVisibility = useCallback((sensorName, lineType) => {
    setHiddenLines(prev => ({
      ...prev,
      [`${sensorName}-${lineType}`]: !prev[`${sensorName}-${lineType}`]
    }));
  }, []);

  // Memoizar el renderizado de gráficas de sensores
  const renderSensorCharts = useCallback(() => {
    const sensorCharts = [];
    
    if (Object.keys(sensorsData).length === 0) {
      return (
        <div className="no-sensors-message">
          <h3>📡 No hay sensores activos registrados</h3>
          <p>Ve a la sección de Gestión de Sensores para registrar nuevos sensores.</p>
        </div>
      );
    }
    
    Object.keys(sensorsData).forEach(sensorName => {
      const sensor = sensorsData[sensorName];
      const sensorInfo = sensor.sensor_info;
      const readings = sensor.readings;
      
      if (!sensorInfo.active) return;
      
      if (sensorInfo.type === "TEMP") {
        sensorCharts.push(
          <div key={`${sensorName}-temp`} className="chart-card">
            <h3>🌡️ {sensorInfo.name} - Temperatura</h3>
            <p className="sensor-info">
              Tipo: {sensorInfo.type} • Tag: {sensorInfo.tag} • Ubicación: {sensorInfo.location}
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={readings}>
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#ff7300" 
                  strokeWidth={3}
                  dot={{ fill: '#ff7300', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#ff3300' }}
                  name="Temperatura"
                  isAnimationActive={!isRefreshing}
                  animationDuration={500}
                />
                <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  label={{ value: '°C', angle: -90, position: 'insideLeft' }}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  formatter={(value, name) => {
                    return [`${value}°C`, name];
                  }}
                  labelFormatter={(label) => `Hora: ${label}`}
                />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      }
      else if (sensorInfo.type === "HUM") {
        sensorCharts.push(
          <div key={`${sensorName}-hum`} className="chart-card">
            <h3>💧 {sensorInfo.name} - Humedad</h3>
            <p className="sensor-info">
              Tipo: {sensorInfo.type} • Tag: {sensorInfo.tag} • Ubicación: {sensorInfo.location}
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={readings}>
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#007bff" 
                  strokeWidth={3}
                  dot={{ fill: '#007bff', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#0056b3' }}
                  name="Humedad"
                  isAnimationActive={!isRefreshing}
                  animationDuration={500}
                />
                <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  label={{ value: '%', angle: -90, position: 'insideLeft' }}
                  tick={{ fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  formatter={(value, name) => {
                    return [`${value}%`, name];
                  }}
                  labelFormatter={(label) => `Hora: ${label}`}
                />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      }
      else if (sensorInfo.type === "HYBRID") {
        const isTempHidden = hiddenLines[`${sensorName}-temperature`];
        const isHumHidden = hiddenLines[`${sensorName}-humidity`];
        
        sensorCharts.push(
          <div key={`${sensorName}-hybrid`} className="chart-card">
            <h3>🌡️💧 {sensorInfo.name} - Temperatura y Humedad</h3>
            <p className="sensor-info">
              Tipo: {sensorInfo.type} • Tag: {sensorInfo.tag} • Ubicación: {sensorInfo.location}
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={readings}>
                {!isTempHidden && (
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#ff7300" 
                    strokeWidth={3}
                    dot={{ fill: '#ff7300', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#ff3300' }}
                    name="Temperatura"
                    isAnimationActive={!isRefreshing}
                    animationDuration={500}
                  />
                )}
                {!isHumHidden && (
                  <Line 
                    type="monotone" 
                    dataKey="humidity" 
                    stroke="#007bff" 
                    strokeWidth={3}
                    dot={{ fill: '#007bff', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#0056b3' }}
                    name="Humedad"
                    isAnimationActive={!isRefreshing}
                    animationDuration={500}
                  />
                )}
                <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'Temperatura') {
                      return [`${value}°C`, name];
                    } else if (name === 'Humedad') {
                      return [`${value}%`, name];
                    }
                    return [value, name];
                  }}
                  labelFormatter={(label) => `Hora: ${label}`}
                />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
            
            <div className="hybrid-controls">
              <button 
                className={`control-btn ${isTempHidden ? 'btn-hidden' : 'btn-visible'}`}
                onClick={() => toggleLineVisibility(sensorName, 'temperature')}
              >
                {isTempHidden ? 'Mostrar Temperatura' : 'Ocultar Temperatura'}
              </button>
              <button 
                className={`control-btn ${isHumHidden ? 'btn-hidden' : 'btn-visible'}`}
                onClick={() => toggleLineVisibility(sensorName, 'humidity')}
              >
                {isTempHidden ? 'Mostrar Humedad' : 'Ocultar Humedad'}
              </button>
            </div>
          </div>
        );
      }
    });
    
    return sensorCharts;
  }, [sensorsData, hiddenLines, isRefreshing, toggleLineVisibility]);

  return (
    <div className={`clima-admin-page ${isRefreshing ? 'refreshing' : ''}`}>
      <div className="climate-container">
        {/* 🔹 Header con estado de actualización */}
        <div className="climate-header">
          <div className="header-content">
            <h2 className="climate-title">🌤️ Monitoreo del Clima del CPD</h2>
            <p className="climate-subtitle">
              Gráficas en tiempo real — Temperatura y Humedad • Última actualización: {formatCurrentTime()}
              {isRefreshing && <span className="refreshing-indicator"> 🔄 Actualizando...</span>}
            </p>
          </div>
          <button 
            onClick={refreshData}
            className={`refresh-data-btn ${isRefreshing ? 'refreshing' : ''}`}
            disabled={isRefreshing}
            title="Actualizar datos ahora"
          >
            {isRefreshing ? '⏳ Actualizando...' : '🔄 Actualizar'}
          </button>
        </div>

        {/* 🔹 Widget de Clima */}
        <div className="weather-widget-wrapper">
          <WeatherWidget />
        </div>

        {/* 🔹 Gráficas Principales con transiciones suaves */}
        <div className="charts-section">
          <h3 className="section-title">📊 Gráficas Generales del Sistema</h3>
          <div className="charts-wrapper">
            <div className="chart-card">
              <h4>🌡️ Temperatura General - Últimos 10 minutos</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={climateData}>
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#ff7300" 
                    strokeWidth={3}
                    dot={{ fill: '#ff7300', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#ff3300' }}
                    name="Temperatura"
                    isAnimationActive={!isRefreshing}
                    animationDuration={500}
                  />
                  <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    label={{ value: '°C', angle: -90, position: 'insideLeft' }}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value, name) => {
                      return [`${value}°C`, name];
                    }}
                    labelFormatter={(label) => `Hora: ${label}`}
                  />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h4>💧 Humedad General - Últimos 10 minutos</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={climateData}>
                  <Line 
                    type="monotone" 
                    dataKey="humidity" 
                    stroke="#007bff" 
                    strokeWidth={3}
                    dot={{ fill: '#007bff', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#0056b3' }}
                    name="Humedad"
                    isAnimationActive={!isRefreshing}
                    animationDuration={500}
                  />
                  <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    label={{ value: '%', angle: -90, position: 'insideLeft' }}
                    tick={{ fontSize: 12 }}
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    formatter={(value, name) => {
                      return [`${value}%`, name];
                    }}
                    labelFormatter={(label) => `Hora: ${label}`}
                  />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 🔹 Sensores Individuales */}
        <div className="sensors-section">
          <div className="section-header">
            <h3 className="sensors-title">📡 Monitoreo de Sensores Individuales</h3>
            <p className="sensors-subtitle">
              Datos en tiempo real de cada sensor registrado • Última actualización: {formatCurrentTime()}
            </p>
          </div>
          
          <div className="sensors-charts-wrapper">
            {renderSensorCharts()}
          </div>
        </div>
      </div>
    </div>
  );
}