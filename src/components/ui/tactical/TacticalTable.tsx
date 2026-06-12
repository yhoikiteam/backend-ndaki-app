"use client";

import React from "react";

// Tactical Status Badge Component
interface TacticalBadgeProps {
  status: string;
  label?: string;
  pulse?: boolean;
}

export function TacticalBadge({ status, label, pulse = false }: TacticalBadgeProps) {
  const normalizedStatus = status.toLowerCase();
  
  let colorClasses = "bg-surface-variant text-on-surface-variant border-outline-variant/30";
  let dotClass = "bg-outline";

  switch (normalizedStatus) {
    case "active":
    case "success":
    case "success/verified":
    case "online":
    case "open":
    case "buka":
      colorClasses = "bg-gps-lime/10 text-gps-lime border-gps-lime/30";
      dotClass = "bg-gps-lime";
      break;
    case "sos":
    case "failed":
    case "danger":
    case "offline":
    case "tutup":
      colorClasses = "bg-orange-safety/10 text-orange-safety border-orange-safety/30";
      dotClass = "bg-orange-safety";
      break;
    case "pending":
    case "waiting":
    case "glacier":
      colorClasses = "bg-glacier-blue/10 text-glacier-blue border-glacier-blue/30";
      dotClass = "bg-glacier-blue";
      break;
    case "inactive":
    case "ended":
    case "closed":
      colorClasses = "bg-surface-variant text-on-surface-variant border-outline-variant/35";
      dotClass = "bg-outline";
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border rounded-sm ${colorClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass} ${pulse ? "animate-pulse" : ""}`} />
      {label || status}
    </span>
  );
}

// Tactical Table Component
interface TacticalTableProps {
  headers: string[];
  children: React.ReactNode;
  title?: string;
  action?: React.ReactNode;
}

export function TacticalTable({ headers, children, title, action }: TacticalTableProps) {
  return (
    <div className="w-full bg-surface-container/60 border border-outline-variant/15 shadow-xl relative overflow-hidden">
      {/* Table Header Overlay / Decorative scanner bar */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gps-lime/30" />
      
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border-b border-outline-variant/15 bg-surface-container/80">
          {title && (
            <h4 className="text-sm font-mono text-white font-bold uppercase tracking-[0.15em] flex items-center gap-2">
              <span className="w-1.5 h-3 bg-gps-lime" />
              {title}
            </h4>
          )}
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs text-on-surface-variant">
          <thead>
            <tr className="bg-surface-container-high/60 border-b border-outline-variant/20 text-[10px] uppercase tracking-wider text-on-surface-variant/80">
              {headers.map((header, idx) => (
                <th key={idx} className="py-3.5 px-4 font-bold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/10">
            {children}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface TacticalTableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
}

export function TacticalTableRow({ children, className = "", ...props }: TacticalTableRowProps) {
  return (
    <tr
      className={`hover:bg-surface-container-high/40 transition-colors group ${className}`}
      {...props}
    >
      {children}
    </tr>
  );
}

interface TacticalTableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
}

export function TacticalTableCell({ children, className = "", ...props }: TacticalTableCellProps) {
  return (
    <td className={`py-3.5 px-4 text-white/90 ${className}`} {...props}>
      {children}
    </td>
  );
}
