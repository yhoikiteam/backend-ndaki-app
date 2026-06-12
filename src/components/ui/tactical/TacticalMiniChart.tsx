"use client";

import React from "react";

interface TacticalMiniChartProps {
  data: number[];
  labels: string[];
  height?: number;
  color?: string;
  fillColor?: string;
}

export function TacticalMiniChart({
  data,
  labels,
  height = 160,
  color = "#CCFF00", // GPS Lime
  fillColor = "rgba(204, 255, 0, 0.08)",
}: TacticalMiniChartProps) {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data, 100);
  const minVal = 0;
  const range = maxVal - minVal;

  const width = 500;
  const paddingX = 40;
  const paddingY = 20;

  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Calculate points
  const points = data.map((val, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * chartWidth;
    const y = paddingY + chartHeight - ((val - minVal) / range) * chartHeight;
    return { x, y, value: val, label: labels[idx] };
  });

  // Construct SVG Path
  const pathD = points.reduce(
    (acc, p, idx) => (idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
    ""
  );

  // Construct closed area path for the gradient fill
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : "";

  return (
    <div className="w-full bg-surface-container/30 border border-outline-variant/10 p-4 relative font-mono text-[9px] uppercase tracking-wider text-on-surface-variant">
      {/* Chart Grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(204,255,0,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(204,255,0,0.015)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

      <div className="flex justify-between items-center mb-3 text-xs text-white font-bold border-b border-outline-variant/15 pb-2">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-gps-lime animate-pulse" />
          Tactical Income Wave
        </span>
        <span className="text-[10px] text-gps-lime">Telemetry Active</span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible relative z-10">
        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingY + chartHeight * ratio;
          return (
            <line
              key={idx}
              x1={paddingX}
              y1={y}
              x2={width - paddingX}
              y2={y}
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Gradient fill */}
        {areaD && (
          <path
            d={areaD}
            fill={fillColor}
            className="transition-all duration-500 ease-in-out"
          />
        )}

        {/* Line Path */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2"
          className="transition-all duration-500 ease-in-out"
          style={{ filter: "drop-shadow(0px 0px 4px rgba(204, 255, 0, 0.4))" }}
        />

        {/* Data points */}
        {points.map((p, idx) => (
          <g key={idx} className="group/point">
            <circle
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#131412"
              stroke={color}
              strokeWidth="2"
              className="cursor-pointer transition-transform hover:scale-150"
            />
            {/* Tooltip on hover */}
            <rect
              x={p.x - 30}
              y={p.y - 26}
              width="60"
              height="16"
              fill="#1f201f"
              stroke="rgba(204, 255, 0, 0.3)"
              strokeWidth="1"
              rx="2"
              className="opacity-0 group-hover/point:opacity-100 transition-opacity pointer-events-none"
            />
            <text
              x={p.x}
              y={p.y - 15}
              textAnchor="middle"
              fill="#fff"
              className="opacity-0 group-hover/point:opacity-100 transition-opacity font-bold text-[8px] pointer-events-none"
            >
              {p.value.toLocaleString()}
            </text>
          </g>
        ))}

        {/* Labels X-axis */}
        {points.map((p, idx) => (
          <text
            key={idx}
            x={p.x}
            y={height - 4}
            textAnchor="middle"
            fill="rgba(228, 226, 224, 0.6)"
            className="text-[8px] font-mono"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
