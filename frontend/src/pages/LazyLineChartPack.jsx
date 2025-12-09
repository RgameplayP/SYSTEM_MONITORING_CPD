import React from "react";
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

/**
 * Componente universal para mostrar gráficas con Recharts
 * Compatible con:
 * - TEMP
 * - HUM
 * - HYBRID
 * - Gráficas generales
 */
export default function LazyLineChartPack({
  general = false,
  chartKey,
  sensor,
  info,
  hidden = {},
  toggleLine,
  isRefreshing = false,
}) {
  const readings = sensor.readings || [];

  const isHybrid = info.type === "HYBRID";
  const hideTemp = hidden[`${chartKey}-temperature`];
  const hideHum = hidden[`${chartKey}-humidity`];

  return (
    <div className="chart-card">
      <h3>
        {info.type === "TEMP" && "🌡️ "}
        {info.type === "HUM" && "💧 "}
        {info.type === "HYBRID" && "🌡️💧 "}
        {info.name}
      </h3>

      {!general && (
        <p className="sensor-info">
          Tipo: {info.type} • Tag: {info.tag} • Ubicación: {info.location}
        </p>
      )}

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={readings}>
          {/* ------------------------------- */}
          {/* TEMPERATURA en HYBRID */}
          {/* ------------------------------- */}
          {isHybrid && !hideTemp && (
            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#ff7300"
              strokeWidth={3}
              dot={{ fill: "#ff7300", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#ff3300" }}
              name="Temperatura"
              isAnimationActive={!isRefreshing}
              animationDuration={500}
            />
          )}

          {/* ------------------------------- */}
          {/* HUMEDAD en HYBRID */}
          {/* ------------------------------- */}
          {isHybrid && !hideHum && (
            <Line
              type="monotone"
              dataKey="humidity"
              stroke="#007bff"
              strokeWidth={3}
              dot={{ fill: "#007bff", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#0056b3" }}
              name="Humedad"
              isAnimationActive={!isRefreshing}
              animationDuration={500}
            />
          )}

          {/* ------------------------------- */}
          {/* SENSOR SOLO TEMPERATURA */}
          {/* ------------------------------- */}
          {!isHybrid && info.type === "TEMP" && (
            <Line
              type="monotone"
              dataKey="temperature" // o value si viene así
              stroke="#ff7300"
              strokeWidth={3}
              dot={{ fill: "#ff7300", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#ff3300" }}
              name="Temperatura"
              isAnimationActive={!isRefreshing}
              animationDuration={500}
            />
          )}

          {/* ------------------------------- */}
          {/* SENSOR SOLO HUMEDAD */}
          {/* ------------------------------- */}
          {!isHybrid && info.type === "HUM" && (
            <Line
              type="monotone"
              dataKey="humidity" // o value si viene así
              stroke="#007bff"
              strokeWidth={3}
              dot={{ fill: "#007bff", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#0056b3" }}
              name="Humedad"
              isAnimationActive={!isRefreshing}
              animationDuration={500}
            />
          )}

          {/* ------------------------------- */}
          {/* LÍNEAS GENERALES (clima) */}
          {/* ------------------------------- */}
          {general && info.type === "TEMP" && (
            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#ff7300"
              strokeWidth={3}
              dot={{ fill: "#ff7300", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#ff3300" }}
              name="Temperatura"
              isAnimationActive={!isRefreshing}
              animationDuration={500}
            />
          )}

          {general && info.type === "HUM" && (
            <Line
              type="monotone"
              dataKey="humidity"
              stroke="#007bff"
              strokeWidth={3}
              dot={{ fill: "#007bff", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#0056b3" }}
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
            domain={info.type === "HUM" || general ? [0, 100] : undefined}
            label={{
              value: info.type === "HUM" ? "%" : "°C",
              angle: -90,
              position: "insideLeft",
            }}
          />

          <Tooltip
            formatter={(value, name) => {
              if (name === "Temperatura") return [`${value}°C`, name];
              if (name === "Humedad") return [`${value}%`, name];
              return [value, name];
            }}
            labelFormatter={(label) => `Hora: ${label}`}
          />

          <Legend />
        </LineChart>
      </ResponsiveContainer>

      {/* BOTONES DE HYBRID */}
      {isHybrid && (
        <div className="hybrid-controls">
          <button
            className={`control-btn ${hideTemp ? "btn-hidden" : "btn-visible"}`}
            onClick={() => toggleLine(chartKey, "temperature")}
          >
            {hideTemp ? "Mostrar Temperatura" : "Ocultar Temperatura"}
          </button>

          <button
            className={`control-btn ${hideHum ? "btn-hidden" : "btn-visible"}`}
            onClick={() => toggleLine(chartKey, "humidity")}
          >
            {hideHum ? "Mostrar Humedad" : "Ocultar Humedad"}
          </button>
        </div>
      )}
    </div>
  );
}
