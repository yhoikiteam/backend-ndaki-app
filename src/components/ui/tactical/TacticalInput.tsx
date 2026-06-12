"use client";

import React from "react";

interface TacticalInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  prefixIcon?: string;
}

export const TacticalInput = React.forwardRef<HTMLInputElement, TacticalInputProps>(
  ({ label, error, prefixIcon, className = "", ...props }, ref) => {
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-on-surface-variant">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefixIcon && (
            <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-base select-none">
              {prefixIcon}
            </span>
          )}
          <input
            ref={ref}
            className={`w-full bg-surface-container border font-mono text-xs text-white p-3 rounded-none outline-none transition-all duration-200 placeholder:text-on-surface-variant/40 ${
              prefixIcon ? "pl-10" : "pl-3"
            } ${
              error
                ? "border-orange-safety/50 focus:border-orange-safety focus:ring-1 focus:ring-orange-safety/20"
                : "border-outline-variant/30 focus:border-gps-lime/50 focus:ring-1 focus:ring-gps-lime/15"
            } ${className}`}
            {...props}
          />
        </div>
        {error && (
          <p className="text-[10px] font-mono text-orange-safety uppercase tracking-wider">
            [ERROR] {error}
          </p>
        )}
      </div>
    );
  }
);

TacticalInput.displayName = "TacticalInput";

interface TacticalSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
}

export const TacticalSelect = React.forwardRef<HTMLSelectElement, TacticalSelectProps>(
  ({ label, error, options, className = "", ...props }, ref) => {
    return (
      <div className="space-y-1.5 w-full font-mono">
        {label && (
          <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={`w-full bg-surface-container border text-xs text-white p-3 rounded-none outline-none appearance-none cursor-pointer transition-all duration-200 ${
              error
                ? "border-orange-safety/50 focus:border-orange-safety"
                : "border-outline-variant/30 focus:border-gps-lime/50"
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-surface-container-high text-white">
                {opt.label}
              </option>
            ))}
          </select>
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-base">
            arrow_drop_down
          </span>
        </div>
        {error && (
          <p className="text-[10px] text-orange-safety uppercase tracking-wider">
            [ERROR] {error}
          </p>
        )}
      </div>
    );
  }
);

TacticalSelect.displayName = "TacticalSelect";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
}

export function ToggleSwitch({ checked, onChange, label, description }: ToggleSwitchProps) {
  return (
    <div className="flex items-center justify-between p-3.5 bg-surface-container-high/30 border border-outline-variant/10">
      <div className="space-y-0.5">
        {label && (
          <span className="block text-xs font-mono font-bold text-white uppercase tracking-wider">
            {label}
          </span>
        )}
        {description && (
          <span className="block text-[10px] font-mono text-on-surface-variant uppercase tracking-wider">
            {description}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-12 h-6 flex items-center p-0.5 transition-colors duration-250 cursor-pointer ${
          checked ? "bg-gps-lime/25 border border-gps-lime/40" : "bg-surface-variant border border-outline-variant/20"
        }`}
      >
        <div
          className={`w-4 h-4 shadow-md transition-transform duration-200 ${
            checked ? "translate-x-6 bg-gps-lime" : "bg-outline"
          }`}
        />
      </button>
    </div>
  );
}
