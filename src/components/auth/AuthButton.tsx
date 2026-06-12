import React from "react";

interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export function AuthButton({ children, isLoading, className = "", ...props }: AuthButtonProps) {
  return (
    <button
      disabled={isLoading || props.disabled}
      className={`
        w-full py-4 px-6 relative overflow-hidden group
        bg-gps-lime text-black font-bold uppercase tracking-widest text-sm
        transition-all duration-300 hover:bg-white active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      {...props}
    >
      <span className={`flex items-center justify-center gap-2 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
        {children}
      </span>
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
        </div>
      )}
      
      {/* Tactical border accents */}
      <div className="absolute top-0 left-0 w-1 h-1 bg-black/20" />
      <div className="absolute bottom-0 right-0 w-1 h-1 bg-black/20" />
    </button>
  );
}
