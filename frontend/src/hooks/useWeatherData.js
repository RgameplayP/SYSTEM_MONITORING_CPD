import { useState, useEffect } from 'react';

export const useWeatherData = () => {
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
    }).replace('a. m.', 'a. m.').replace('p. m.', 'p. m.');
  };

  return {
    weatherData,
    setWeatherData,
    currentTime: formatTime(currentTime)
  };
};