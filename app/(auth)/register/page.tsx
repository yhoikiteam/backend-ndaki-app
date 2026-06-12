import Link from "next/link";
import { RegisterForm } from "@/src/components/auth/RegisterForm";
import { OAuthButtons } from "@/src/components/auth/OAuthButtons";

export default function RegisterPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold font-space-grotesk tracking-tighter text-gps-lime">CREATE ACCOUNT</h2>
        <p className="text-on-surface-variant text-sm font-medium">Buat akun untuk memulai ekspedisi.</p>
      </div>

      <RegisterForm />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-outline-variant" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
          <span className="bg-surface-container px-2 text-on-surface-variant">Fast Track</span>
        </div>
      </div>

      <OAuthButtons />

      <div className="pt-4 text-center">
        <p className="text-sm text-on-surface-variant">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="text-white font-bold hover:underline decoration-2 underline-offset-4"
          >
            Masuk Disini!
          </Link>
        </p>
      </div>
    </div>
  );
}
