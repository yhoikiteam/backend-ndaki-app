import Link from "next/link";
import { LoginForm } from "@/src/components/auth/LoginForm";
import { OAuthButtons } from "@/src/components/auth/OAuthButtons";

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold font-space-grotesk tracking-tighter">LOGIN ACCOUNT</h2>
        <p className="text-on-surface-variant text-sm font-medium">Masuk untuk melanjutkan pendakian.</p>
      </div>

      <LoginForm />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-outline-variant" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
          <span className="bg-surface-container px-2 text-on-surface-variant">Secure Gate</span>
        </div>
      </div>

      <OAuthButtons />

      <div className="pt-4 text-center">
        <p className="text-sm text-on-surface-variant">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="text-gps-lime font-bold hover:underline decoration-2 underline-offset-4"
          >
            Daftar Disini!
          </Link>
        </p>
      </div>
    </div>
  );
}
