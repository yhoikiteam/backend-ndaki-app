"use client";

import React from "react";

interface BracketCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  glow?: boolean;
  headerAction?: React.ReactNode;
}

export function BracketCard({
  children,
  title,
  subtitle,
  glow = false,
  headerAction,
  className = "",
  ...props
}: BracketCardProps) {
  return (
    <div
      className={`bracket-corner bg-surface-container border border-outline-variant/15 p-6 shadow-xl relative overflow-hidden transition-all duration-300 group hover:border-gps-lime/30 flex flex-col ${
        glow ? "hover:shadow-[0_0_20px_rgba(204,255,0,0.1)]" : ""
      } ${className}`}
      {...props}
    >
      {/* Decorative tactical dots */}
      <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-outline-variant/30 rounded-full" />
      <div className="absolute bottom-2 left-2 w-1.5 h-1.5 bg-outline-variant/30 rounded-full" />
      
      {/* Header if title or subtitle is provided */}
      {(title || subtitle || headerAction) && (
        <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4 mb-5">
          <div>
            {subtitle && (
              <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] block mb-1">
                {subtitle}
              </span>
            )}
            {title && (
              <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">
                {title}
              </h3>
            )}
          </div>
          {headerAction && <div className="flex items-center">{headerAction}</div>}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 text-on-surface flex-1 flex flex-col">{children}</div>
    </div>
  );
}
