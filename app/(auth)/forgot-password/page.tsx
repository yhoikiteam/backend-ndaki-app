import Link from "next/link";
import { AuthButton } from "@/src/components/auth/AuthButton";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold font-space-grotesk tracking-tighter">RESTORE ACCESS</h2>
        <p className="text-on-surface-variant text-sm font-medium">Lupa kunci akses? Masukkan email Anda.</p>
      </div>

      <form className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-mono text-gps-lime uppercase tracking-widest block" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="pendaki@id.com"
            required
            className="w-full bg-surface-variant border border-outline-variant p-3 text-on-surface focus:outline-none focus:border-gps-lime transition-colors placeholder:text-on-surface-variant/30"
          />
        </div>

        <AuthButton type="submit">
          RESET PASSWORD
        </AuthButton>
      </form>

      <div className="pt-4 text-center">
        <Link
          href="/login"
          className="text-sm text-on-surface-variant hover:text-white transition-colors flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          KEMBALI
        </Link>
      </div>
    </div>
  );
}
