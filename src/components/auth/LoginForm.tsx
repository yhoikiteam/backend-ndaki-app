"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthButton } from "./AuthButton";
import { createClient } from "@/src/utils/supabase/client";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message || "Gagal masuk. Silakan periksa kembali email dan password Anda.");
      } else {
        if (result.session) {
          await supabase.auth.setSession({
            access_token: result.session.access_token,
            refresh_token: result.session.refresh_token,
          });
        }
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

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
        <div className="flex justify-between items-center">
          <label className="text-xs font-mono text-gps-lime uppercase tracking-widest block" htmlFor="password">
            Password
          </label>
          <Link href="/forgot-password" title="Forgot Password" className="text-[10px] text-on-surface-variant hover:text-gps-lime transition-colors uppercase tracking-widest">
            Lupa Password?
          </Link>
        </div>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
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
        Masuk
      </AuthButton>
    </form>
  );
}
