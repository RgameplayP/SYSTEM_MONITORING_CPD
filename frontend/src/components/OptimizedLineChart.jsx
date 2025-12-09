import React from "react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

export default function OptimizedLineChart({
  title,
  data,
  dataKey,
  unit,
  color
}) {
  return (
    <div className="chart-card">
      <h3>{title}</h3>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: color }}
          />

          <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />

          <XAxis dataKey="time" />
          <YAxis />

          <Tooltip formatter={(v) => `${v}${unit}`} />
          <Legend />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
