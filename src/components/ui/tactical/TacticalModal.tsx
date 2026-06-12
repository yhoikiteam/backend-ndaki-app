"use client";

import React, { useEffect } from "react";

interface TacticalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
}

export function TacticalModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = "md",
}: TacticalModalProps) {
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className={`bracket-corner w-full ${maxWidthClasses[maxWidth]} bg-surface-container border border-outline-variant/35 shadow-2xl relative flex flex-col max-h-[90vh] z-10 transition-all transform duration-300 animate-in fade-in-0 zoom-in-95`}
      >
        {/* Top Glow bar */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime" />

        {/* Modal Header */}
        <div className="flex items-start justify-between p-6 border-b border-outline-variant/15">
          <div className="space-y-1">
            {subtitle && (
              <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.2em] block">
                {subtitle}
              </span>
            )}
            <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-white transition-colors p-1"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto flex-1 text-on-surface scrollbar-thin scrollbar-thumb-outline-variant">
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="p-6 border-t border-outline-variant/15 bg-surface-container-high/40 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
