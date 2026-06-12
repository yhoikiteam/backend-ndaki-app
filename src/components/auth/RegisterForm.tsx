"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthButton } from "./AuthButton";

export function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message || "Gagal mendaftar. Silakan coba lagi.");
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-gps-lime/20 border border-gps-lime rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-gps-lime text-3xl">check</span>
        </div>
        <h3 className="text-xl font-bold font-space-grotesk">REGISTRATION SUCCESS</h3>
        <p className="text-on-surface-variant text-sm leading-relaxed">
          Pendaftaran berhasil. Silakan periksa email Anda untuk verifikasi akun sebelum masuk ke sistem.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-mono text-gps-lime uppercase tracking-widest block" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="pendaki@id.com"
          required
          className="w-full bg-surface-variant border border-outline-variant p-3 text-on-surface focus:outline-none focus:border-gps-lime transition-colors placeholder:text-on-surface-variant/30"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-mono text-gps-lime uppercase tracking-widest block" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 Characters"
          required
          className="w-full bg-surface-variant border border-outline-variant p-3 text-on-surface focus:outline-none focus:border-gps-lime transition-colors placeholder:text-on-surface-variant/30"
        />
      </div>

      {error && (
        <div className="p-3 bg-error-container/20 border border-error/50 text-error text-xs font-mono uppercase tracking-tight">
          {error}
        </div>
      )}

      <AuthButton type="submit" isLoading={isLoading}>
        DAFTAR
      </AuthButton>
    </form>
  );
}
