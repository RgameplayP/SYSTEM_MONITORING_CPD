import React, { useState, useEffect } from "react";
import apiV1 from "../utils/apiV1";
import BB8ThemeToggle from "../components/BB8ThemeToggle";
import "./SystemLogs.css";

const SystemLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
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

  useEffect(() => {
    fetchLogs();
    
    // Actualizar logs automáticamente cada 30 segundos
    const interval = setInterval(() => {
      fetchLogs();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await apiV1.get("/logs");
      
      if (response.data) {
        setLogs(response.data);
      }
    } catch (error) {
      console.error("Error al obtener logs:", error);
      if (logs.length === 0) {
        setLogs(generateSampleLogs());
      }
    } finally {
      setLoading(false);
    }
  };

  const generateSampleLogs = () => {
    const sampleLogs = [
      {
        id: 1,
        timestamp: new Date().toISOString(),
        level: "INFO",
        module: "AUTH",
        message: "Usuario admin@empresa.com inició sesión exitosamente",
        user: "admin@empresa.com",
        ip: "192.168.1.100"
      },
      {
        id: 2,
        timestamp: new Date(Date.now() - 300000).toISOString(),
        level: "INFO",
        module: "CLIMATE",
        message: "Gráficas de clima generadas exitosamente",
        user: "system",
        ip: "127.0.0.1"
      },
      {
        id: 3,
        timestamp: new Date(Date.now() - 600000).toISOString(),
        level: "WARNING",
        module: "SENSORS",
        message: "Sensor TEMP_001 reportando valores fuera de rango",
        user: "system",
        ip: "127.0.0.1"
      },
      {
        id: 4,
        timestamp: new Date(Date.now() - 900000).toISOString(),
        level: "ERROR",
        module: "API",
        message: "Error de conexión con base de datos",
        user: "system",
        ip: "127.0.0.1"
      }
    ];
    return sampleLogs;
  };

  const filteredLogs = logs.filter(log => {
    const matchesFilter = filter === "all" || log.level === filter.toUpperCase();
    const matchesSearch = 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getLevelColor = (level) => {
    switch (level) {
      case "ERROR": return "level-error";
      case "WARNING": return "level-warning";
      case "INFO": return "level-info";
      case "DEBUG": return "level-debug";
      default: return "level-default";
    }
  };

  const getLevelIcon = (level) => {
    switch (level) {
      case "ERROR": return "❌";
      case "WARNING": return "⚠️";
      case "INFO": return "ℹ️";
      case "DEBUG": return "🐛";
      default: return "📝";
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('es-BO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const clearLogs = async () => {
    if (window.confirm("¿Estás seguro de que deseas limpiar todos los logs? Esta acción no se puede deshacer.")) {
      try {
        await apiV1.delete("/logs");
        setLogs([]);
        alert("✅ Todos los logs han sido eliminados");
      } catch (error) {
        console.error("Error al limpiar logs:", error);
        alert("❌ Error al limpiar los logs");
      }
    }
  };

  const exportLogs = () => {
    const csvContent = [
      ["Nivel", "Fecha/Hora", "Módulo", "Mensaje", "Usuario", "IP"],
      ...filteredLogs.map(log => [
        log.level,
        formatTimestamp(log.timestamp),
        log.module,
        `"${log.message.replace(/"/g, '""')}"`,
        log.user,
        log.ip
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logs-sistema-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="system-logs-page">
      <div className="logs-container">
        {/* Header */}
        <div className="logs-header">
          <div className="header-content">
            <div className="header-text">
              <h1 className="logs-title">📋 Logs del Sistema</h1>
              <p className="logs-subtitle">
                Registro de actividades • {filteredLogs.length} logs • 
                <span className="auto-update"> Actualización cada 30s</span>
              </p>
            </div>
            
            <div className="header-actions">
              <button 
                onClick={fetchLogs}
                className="action-btn refresh-btn"
                disabled={loading}
              >
                {loading ? "⏳" : "🔄"}
                <span className="btn-text">Actualizar</span>
              </button>
              
              <button 
                onClick={exportLogs}
                className="action-btn export-btn"
                disabled={filteredLogs.length === 0}
              >
                📥<span className="btn-text">Exportar</span>
              </button>
              
              <button 
                onClick={clearLogs}
                className="action-btn clear-btn"
              >
                🗑️<span className="btn-text">Limpiar</span>
              </button>
              
              <BB8ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
          </div>
        </div>

        {/* Filtros y Búsqueda */}
        <div className="filters-section">
          <div className="search-container">
            <div className="search-box">
              <input
                type="text"
                placeholder="Buscar en logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
          </div>
          
          <div className="filters-container">
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                onClick={() => setFilter("all")}
              >
                <span className="filter-text">Todos</span>
                <span className="count-badge">{logs.length}</span>
              </button>
              
              <button 
                className={`filter-btn ${filter === "error" ? "active" : ""}`}
                onClick={() => setFilter("error")}
              >
                <span className="filter-text">❌ Errores</span>
                <span className="count-badge">{logs.filter(l => l.level === "ERROR").length}</span>
              </button>
              
              <button 
                className={`filter-btn ${filter === "warning" ? "active" : ""}`}
                onClick={() => setFilter("warning")}
              >
                <span className="filter-text">⚠️ Advertencias</span>
                <span className="count-badge">{logs.filter(l => l.level === "WARNING").length}</span>
              </button>
              
              <button 
                className={`filter-btn ${filter === "info" ? "active" : ""}`}
                onClick={() => setFilter("info")}
              >
                <span className="filter-text">ℹ️ Info</span>
                <span className="count-badge">{logs.filter(l => l.level === "INFO").length}</span>
              </button>
              
              <button 
                className={`filter-btn ${filter === "debug" ? "active" : ""}`}
                onClick={() => setFilter("debug")}
              >
                <span className="filter-text">🐛 Debug</span>
                <span className="count-badge">{logs.filter(l => l.level === "DEBUG").length}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabla de Logs - COMPLETAMENTE RESPONSIVA */}
        <div className="logs-content">
          {loading && logs.length === 0 ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Cargando logs del sistema...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No hay logs para mostrar</h3>
              <p>No se encontraron registros con los filtros aplicados.</p>
            </div>
          ) : (
            <div className="responsive-table-container">
              {/* Vista de escritorio - Tabla completa */}
              <div className="desktop-view">
                <div className="table-scroll">
                  <table className="logs-table">
                    <thead>
                      <tr>
                        <th className="col-level">Nivel</th>
                        <th className="col-time">Fecha/Hora</th>
                        <th className="col-module">Módulo</th>
                        <th className="col-message">Mensaje</th>
                        <th className="col-user">Usuario</th>
                        <th className="col-ip">IP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLogs.map((log) => (
                        <tr key={log.id} className="log-row">
                          <td className="level-cell">
                            <span className={`level-badge ${getLevelColor(log.level)}`}>
                              {getLevelIcon(log.level)} <span className="level-text">{log.level}</span>
                            </span>
                          </td>
                          <td className="timestamp-cell">
                            <span className="timestamp-text">{formatTimestamp(log.timestamp)}</span>
                          </td>
                          <td className="module-cell">
                            <span className="module-tag">{log.module}</span>
                          </td>
                          <td className="message-cell">
                            <span className="message-text">{log.message}</span>
                          </td>
                          <td className="user-cell">
                            <span className="user-text">{log.user}</span>
                          </td>
                          <td className="ip-cell">
                            <span className="ip-text">{log.ip}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Vista móvil - Cards responsivas */}
              <div className="mobile-view">
                <div className="logs-cards">
                  {filteredLogs.map((log) => (
                    <div key={log.id} className="log-card">
                      <div className="card-header">
                        <div className="card-level">
                          <span className={`level-badge ${getLevelColor(log.level)}`}>
                            {getLevelIcon(log.level)} {log.level}
                          </span>
                        </div>
                        <div className="card-time">
                          <span className="timestamp-text">{formatTimestamp(log.timestamp)}</span>
                        </div>
                      </div>
                      
                      <div className="card-body">
                        <div className="card-message">
                          <span className="message-text">{log.message}</span>
                        </div>
                        
                        <div className="card-details">
                          <div className="detail-item">
                            <span className="detail-label">Módulo:</span>
                            <span className="detail-value module-tag">{log.module}</span>
                          </div>
                          
                          <div className="detail-item">
                            <span className="detail-label">Usuario:</span>
                            <span className="detail-value">{log.user}</span>
                          </div>
                          
                          <div className="detail-item">
                            <span className="detail-label">IP:</span>
                            <span className="detail-value ip-text">{log.ip}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Información adicional */}
        <div className="stats-section">
          <div className="stats-card">
            <h3 className="stats-title">📊 Estadísticas</h3>
            <div className="stats-grid">
              <div className="stat-item error-stat">
                <span className="stat-value">{logs.filter(l => l.level === "ERROR").length}</span>
                <span className="stat-label">Errores</span>
              </div>
              <div className="stat-item warning-stat">
                <span className="stat-value">{logs.filter(l => l.level === "WARNING").length}</span>
                <span className="stat-label">Advertencias</span>
              </div>
              <div className="stat-item info-stat">
                <span className="stat-value">{logs.filter(l => l.level === "INFO").length}</span>
                <span className="stat-label">Información</span>
              </div>
              <div className="stat-item debug-stat">
                <span className="stat-value">{logs.filter(l => l.level === "DEBUG").length}</span>
                <span className="stat-label">Debug</span>
              </div>
              <div className="stat-item total-stat">
                <span className="stat-value">{logs.length}</span>
                <span className="stat-label">Total</span>
              </div>
            </div>
          </div>
          
          <div className="info-card">
            <h3 className="info-title">📈 Actividad</h3>
            <div className="activity-info">
              <div className="activity-item">
                <span className="activity-label">Última actualización:</span>
                <span className="activity-value">{new Date().toLocaleTimeString('es-BO')}</span>
              </div>
              <div className="activity-item">
                <span className="activity-label">Logs mostrados:</span>
                <span className="activity-value">{filteredLogs.length} de {logs.length}</span>
              </div>
              <div className="activity-item auto-update-info">
                <span className="activity-icon">🔄</span>
                <span className="activity-text">Actualización automática activada</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemLogs;