import React, { useState, useEffect, useCallback } from "react";
import BB8ThemeToggle from "./BB8ThemeToggle";
import "./WeatherWidget.css";

// Crear un contexto global para los datos del clima
const WeatherContext = React.createContext();

// Hook personalizado para acceder a los datos del clima
const useWeather = () => {
  const context = React.useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather debe ser usado dentro de un WeatherProvider');
  }
  return context;
};

// Provider component
const WeatherProvider = ({ children }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Actualizar la hora cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-BO', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    }).replace('a. m.', 'AM').replace('p. m.', 'PM');
  };

  const value = {
    weatherData,
    setWeatherData,
    currentTime: formatTime(currentTime),
    rawCurrentTime: currentTime
  };

  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  );
};

// Componente principal del WeatherWidget
const WeatherWidget = () => {
  const { weatherData, setWeatherData, currentTime } = useWeather();
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("dark");
  const [lastUpdate, setLastUpdate] = useState(null);
  const [apiSource, setApiSource] = useState("openmeteo");
  const [isNight, setIsNight] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Memoizar funciones para evitar re-renders
  const syncWithGlobalTheme = useCallback(() => {
    const globalTheme = localStorage.getItem("theme") || "dark";
    setTheme(globalTheme);
    document.documentElement.setAttribute("data-theme", globalTheme);
  }, []);

  // 🔹 Función para determinar si es de noche
  const checkIfNight = useCallback(() => {
    const now = new Date();
    const currentHour = now.getHours();
    // Consideramos noche entre 18:00 y 6:00
    setIsNight(currentHour >= 18 || currentHour < 6);
  }, []);

  // 🔹 Toggle tema claro/oscuro - Sincronizado con la app global
  const toggleTheme = useCallback(() => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    
    // Actualizar tema global
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    
    // También actualizar en el localStorage del widget por si acaso
    localStorage.setItem("weather-theme", newTheme);
  }, [theme]);

  // 🌍 Detectar ciudad por coordenadas (sin APIs externas)
  const getCityByCoordinates = useCallback((lat, lon) => {
    console.log("📍 Detectando ciudad por coordenadas:", lat, lon);
    
    // Coordenadas aproximadas de ciudades bolivianas
    const bolivianCities = [
      { name: "La Paz, Bolivia", lat: -16.4897, lon: -68.1193, radius: 0.5 },
      { name: "El Alto, Bolivia", lat: -16.5047, lon: -68.1633, radius: 0.3 },
      { name: "Cochabamba, Bolivia", lat: -17.3895, lon: -66.1568, radius: 0.5 },
      { name: "Santa Cruz, Bolivia", lat: -17.7833, lon: -63.1821, radius: 1.0 },
      { name: "Sucre, Bolivia", lat: -19.0196, lon: -65.2620, radius: 0.4 },
      { name: "Oruro, Bolivia", lat: -17.9833, lon: -67.1500, radius: 0.5 },
      { name: "Potosí, Bolivia", lat: -19.5833, lon: -65.7500, radius: 0.3 },
      { name: "Tarija, Bolivia", lat: -21.5355, lon: -64.7296, radius: 0.5 },
      { name: "Trinidad, Bolivia", lat: -14.8333, lon: -64.9000, radius: 0.5 }
    ];

    for (const city of bolivianCities) {
      const distance = Math.sqrt(
        Math.pow(lat - city.lat, 2) + Math.pow(lon - city.lon, 2)
      );
      
      if (distance <= city.radius) {
        console.log("🏙️ Ciudad detectada:", city.name);
        return city.name;
      }
    }

    // Si está en Bolivia pero no cerca de una ciudad principal
    if (lat > -22.9 && lat < -9.7 && lon > -69.6 && lon < -57.5) {
      console.log("🇧🇴 Ubicación en Bolivia");
      return "Bolivia";
    }

    console.log("🌍 Ubicación general");
    return "Tu ubicación";
  }, []);

  // 🌤️ API de OpenMeteo MEJORADA para datos más precisos
  const fetchOpenMeteo = useCallback(async (lat, lon, cityName) => {
    try {
      console.log("🌤️ Solicitando datos PRECISOS de OpenMeteo...");
      
      // URL mejorada con más parámetros para mayor precisión
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,rain,showers,apparent_temperature,pressure_msl,visibility,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&models=best_match`
      );
      
      if (!weatherRes.ok) throw new Error(`Error OpenMeteo: ${weatherRes.status}`);
      
      const weatherData = await weatherRes.json();
      console.log("✅ Datos PRECISOS recibidos de OpenMeteo:", weatherData);

      // Usar la información de is_day de la API en lugar de nuestra detección local
      const isCurrentlyDay = weatherData.current.is_day === 1;
      setIsNight(!isCurrentlyDay);

      // Mapeo mejorado de códigos climáticos - CON VERSIONES NOCTURNAS
      const code = weatherData.current.weather_code;
      
      // Descripciones para día y noche
      const descriptions = {
        0: isNight ? "Noche despejada" : "Cielo despejado", 
        1: isNight ? "Noche mayormente despejada" : "Mayormente despejado", 
        2: isNight ? "Noche parcialmente nublada" : "Parcialmente nublado", 
        3: "Nublado",
        45: "Neblina", 
        48: "Neblina con escarcha", 
        51: "Llovizna ligera", 
        53: "Llovizna moderada", 
        55: "Llovizna intensa",
        56: "Llovizna ligera helada", 
        57: "Llovizna intensa helada",
        61: "Lluvia ligera", 
        63: "Lluvia moderada", 
        65: "Lluvia intensa",
        66: "Lluvia ligera helada", 
        67: "Lluvia intensa helada",
        71: "Nieve ligera", 
        73: "Nieve moderada", 
        75: "Nieve intensa",
        77: "Granizo", 
        80: "Chubascos ligeros", 
        81: "Chubascos moderados", 
        82: "Chubascos fuertes",
        85: "Nevadas ligeras", 
        86: "Nevadas intensas", 
        95: "Tormenta eléctrica",
        96: "Tormenta con granizo ligero", 
        99: "Tormenta con granizo intenso"
      };

      // Emojis para día y noche
      const emojis = {
        // Día claro
        0: isNight ? "🌙" : "☀️", 
        1: isNight ? "🌙" : "🌤️", 
        2: isNight ? "☁️" : "⛅", 
        3: "☁️",
        
        // Atmosféricos (igual día/noche)
        45: "🌫️", 
        48: "🌫️",
        
        // Lluvia (igual día/noche)
        51: "🌦️", 
        53: "🌧️", 
        55: "🌧️", 
        56: "🌧️❄️", 
        57: "🌧️❄️",
        61: "🌧️", 
        63: "🌧️", 
        65: "⛈️", 
        66: "🌧️❄️", 
        67: "🌧️❄️",
        
        // Nieve (igual día/noche)
        71: "🌨️", 
        73: "🌨️", 
        75: "❄️", 
        77: "🌨️", 
        
        // Chubascos
        80: isNight ? "🌧️" : "🌦️", 
        81: "🌧️",
        82: "⛈️", 
        
        // Nevadas
        85: "🌨️", 
        86: "❄️", 
        
        // Tormentas (igual día/noche)
        95: "⛈️", 
        96: "⛈️", 
        99: "⛈️"
      };

      // Verificar si está lloviendo actualmente
      const currentRain = weatherData.current.rain || 0;
      const currentShowers = weatherData.current.showers || 0;
      
      let finalEmoji = emojis[code] || "🌍";
      let finalDesc = descriptions[code] || "Condición desconocida";

      // Si hay lluvia actual, sobreescribir el emoji y descripción
      if (currentRain > 0 || currentShowers > 0) {
        if (currentRain > 2 || currentShowers > 2) {
          finalEmoji = "⛈️";
          finalDesc = isNight ? "Lluvia intensa nocturna" : "Lluvia intensa";
        } else {
          finalEmoji = isNight ? "🌧️" : "🌧️";
          finalDesc = isNight ? "Lluvia nocturna" : "Lluvia";
        }
      }

      // Información adicional para condiciones nocturnas específicas
      if (isNight && [0, 1, 2].includes(code) && currentRain === 0 && currentShowers === 0) {
        // Condiciones despejadas nocturnas
        if (code === 0) {
          finalDesc = "Noche estrellada";
          finalEmoji = "✨";
        } else if (code === 1) {
          finalDesc = "Noche con algunas nubes";
        } else if (code === 2) {
          finalDesc = "Noche nublada parcial";
        }
      }

      // Información de lluvia si está disponible
      const rainInfo = currentRain > 0 ? ` (${currentRain}mm)` : "";

      return {
        temp: Math.round(weatherData.current.temperature_2m),
        description: finalDesc + rainInfo,
        emoji: finalEmoji,
        city: cityName,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: Math.round(weatherData.current.wind_speed_10m * 3.6), // Convertir a km/h
        feelsLike: Math.round(weatherData.current.apparent_temperature),
        pressure: Math.round(weatherData.current.pressure_msl),
        visibility: weatherData.current.visibility ? Math.round(weatherData.current.visibility / 1000) : null,
        apiSource: "openmeteo",
        isNight: isNight,
        daily: weatherData.daily ? {
          maxTemp: Math.round(weatherData.daily.temperature_2m_max[0]),
          minTemp: Math.round(weatherData.daily.temperature_2m_min[0])
        } : null,
        rawData: weatherData,
        coordinates: { lat: weatherData.latitude, lon: weatherData.longitude }
      };

    } catch (error) {
      console.error("❌ Error OpenMeteo:", error);
      throw error;
    }
  }, []);

  // 🔄 Función principal MEJORADA para obtener datos del clima
  const fetchWeatherData = useCallback(async (lat, lon, cityName) => {
    try {
      console.log("🔄 Obteniendo datos PRECISOS de OpenMeteo...");
      const weatherInfo = await fetchOpenMeteo(lat, lon, cityName);
      
      // Mostrar información de las coordenadas usadas
      console.log(`🎯 Coordenadas solicitadas: ${lat}, ${lon}`);
      console.log(`🎯 Coordenadas respuesta: ${weatherInfo.coordinates.lat}, ${weatherInfo.coordinates.lon}`);
      
      setWeatherData(weatherInfo);
      setApiSource("openmeteo");
      
    } catch (error) {
      console.error("❌ Error obteniendo datos del clima:", error);
      // Datos estáticos de último recurso basados en hora real
      const isNightNow = new Date().getHours() >= 18 || new Date().getHours() < 6;
      setWeatherData({
        temp: isNightNow ? 11 : 13, // Temperaturas más realistas para Potosí
        description: isNightNow ? "Noche despejada" : "Cielo despejado",
        emoji: isNightNow ? "🌙" : "☀️",
        city: cityName,
        humidity: 45,
        windSpeed: 8.5,
        feelsLike: isNightNow ? 10 : 12,
        pressure: 1013,
        visibility: 15,
        apiSource: "static",
        isNight: isNightNow
      });
    }
  }, [fetchOpenMeteo]);

  const fetchWeather = useCallback(async () => {
    setIsRefreshing(true);
    setLoading(true);

    // Verificar si el usuario ya tomó una decisión anteriormente
    const userLocationPreference = localStorage.getItem('locationPermission');
    
    // Si el usuario ya denegó la ubicación antes, usar La Paz directamente
    if (userLocationPreference === 'denied') {
      console.log("🚫 Usuario denegó ubicación anteriormente, usando La Paz");
      const cityName = getCityByCoordinates(-16.4897, -68.1193);
      await fetchWeatherData(-16.4897, -68.1193, cityName);
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    const getPosition = () =>
      new Promise((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error("Timeout geolocation")),
          5000
        );
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            clearTimeout(timeout);
            localStorage.setItem('locationPermission', 'granted');
            resolve(pos);
          },
          (err) => {
            clearTimeout(timeout);
            if (err.code === 1) {
              localStorage.setItem('locationPermission', 'denied');
            }
            reject(err);
          },
          { 
            enableHighAccuracy: true, // Mejor precisión
            timeout: 10000,
            maximumAge: 300000
          }
        );
      });

    try {
      const position = await getPosition();
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      console.log("📍 Coordenadas EXACTAS obtenidas:", latitude, longitude);

      // 📍 Detectar ciudad usando coordenadas (sin API externa)
      const cityName = getCityByCoordinates(latitude, longitude);
      console.log("🏙️ Ciudad detectada:", cityName);

      await fetchWeatherData(latitude, longitude, cityName);

    } catch (error) {
      console.error("❌ Error obteniendo clima:", error.message);
      
      if (error.message.includes("Timeout") || error.message.includes("denied") || error.message.includes("permission")) {
        console.log("🚫 Usuario no permitió ubicación, usando La Paz por defecto");
        const cityName = getCityByCoordinates(-16.4897, -68.1193);
        await fetchWeatherData(-16.4897, -68.1193, cityName);
      } else {
        const cityName = getCityByCoordinates(-19.5833, -65.75);
        await fetchWeatherData(-19.5833, -65.75, cityName);
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
      setLastUpdate(new Date());
    }
  }, [getCityByCoordinates, fetchWeatherData]);

  // Función para resetear la preferencia
  const resetLocationPreference = useCallback(() => {
    localStorage.removeItem('locationPermission');
    window.location.reload();
  }, []);

  // Forzar actualización manual
  const forceRefresh = useCallback(() => {
    fetchWeather();
  }, [fetchWeather]);

  const formatLastUpdate = useCallback((date) => {
    if (!date) return "";
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Ahora mismo";
    if (diffMins === 1) return "Hace 1 min";
    return `Hace ${diffMins} mins`;
  }, []);

  useEffect(() => {
    fetchWeather();
    
    // Actualizar cada 5 minutos para datos más frescos
    const weatherInterval = setInterval(() => {
      fetchWeather();
    }, 5 * 60 * 1000);

    // Sincronizar inmediatamente
    syncWithGlobalTheme();

    // Sincronizar cada 500ms por si cambia en otro componente
    const themeSyncInterval = setInterval(syncWithGlobalTheme, 500);

    return () => {
      clearInterval(weatherInterval);
      clearInterval(themeSyncInterval);
    };
  }, [syncWithGlobalTheme, fetchWeather]);

  if (loading) {
    return (
      <div className="weather-widget-horizontal">
        <div className="horizontal-card">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <p>🔄 Obteniendo clima en tiempo real...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!weatherData) {
    return (
      <div className="weather-widget-horizontal">
        <div className="horizontal-card">
          <div className="error-content">
            <p>❌ No se pudo obtener clima.</p>
            <button onClick={forceRefresh} className="refresh-btn">
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="weather-widget-horizontal">
      <div className="horizontal-card">
        {/* Botones en la esquina superior derecha */}
        <div className="buttons-container">
          <BB8ThemeToggle theme={theme} onToggle={toggleTheme} />
          
          {/* Botón de actualización */}
          <button 
            onClick={forceRefresh}
            className={`refresh-btn ${isRefreshing ? 'refreshing' : ''}`}
            disabled={isRefreshing}
            title="Actualizar clima"
          >
            {isRefreshing ? '⏳' : '🔄'}
          </button>
          
          {/* Botón para resetear preferencia */}
          {localStorage.getItem('locationPermission') === 'denied' && (
            <button 
              onClick={resetLocationPreference}
              className="location-btn-horizontal"
            >
              Permitir ubicación
            </button>
          )}
        </div>

        {/* Temperatura y ubicación */}
        <div className="temp-section">
          <div className="temp-emoji">{weatherData.emoji}</div>
          <div className="temp-main">
            <div className="temp-value">{weatherData.temp}°</div>
            <div className="location">
              <span className="location-icon">📍</span>
              {weatherData.city}
              {weatherData.isNight && <span className="night-indicator"> 🌙</span>}
            </div>
            <div className="weather-desc">{weatherData.description}</div>
            <div className="update-info">
              {formatLastUpdate(lastUpdate)} • {apiSource}
              {weatherData.isNight && " • Nocturno"}
              {weatherData.coordinates && ` • ${weatherData.coordinates.lat.toFixed(3)}, ${weatherData.coordinates.lon.toFixed(3)}`}
            </div>
          </div>
        </div>

        {/* Información adicional en línea */}
        <div className="info-section">
          <div className="info-item">
            <span className="info-icon">💧</span>
            <div className="info-content">
              <div className="info-label">Humedad</div>
              <div className="info-value">{weatherData.humidity}%</div>
            </div>
          </div>

          <div className="info-item">
            <span className="info-icon">🌬️</span>
            <div className="info-content">
              <div className="info-label">Viento</div>
              <div className="info-value">{weatherData.windSpeed} km/h</div>
            </div>
          </div>

          <div className="info-item">
            <span className="info-icon">🕒</span>
            <div className="info-content">
              <div className="info-label">Hora</div>
              <div className="info-value">
                {currentTime}
                {weatherData.isNight && " 🌙"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Exportaciones nombradas para el contexto
export { WeatherProvider, useWeather };

// Exportación por defecto para el componente principal
export default WeatherWidget;