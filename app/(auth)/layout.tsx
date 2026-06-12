import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-surface text-on-surface selection:bg-gps-lime selection:text-black">
      {/* Visual Section - Hidden on mobile */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/auth_bg.png"
            alt="Climber on mountain"
            fill
            className="object-cover brightness-50"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-60" />
        </div>

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-gps-lime text-3xl">terrain</span>
            <span className="text-2xl font-bold tracking-tighter font-space-grotesk text-white">NDAKI</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-5xl font-bold font-space-grotesk text-white mb-6 leading-tight">
            TAKHLUKKAN <span className="text-gps-lime italic">PUNCAK</span> IMPIANMU.
          </h2>
          <p className="text-on-surface-variant text-lg leading-relaxed border-l-2 border-gps-lime pl-6">
            Rencanakan, catat, dan bagikan setiap langkah pendakianmu bersama komunitas pendaki Indonesia.
          </p>
        </div>

        <div className="relative z-10 flex gap-8">
          <div className="flex flex-col">
            <span className="text-gps-lime font-mono text-sm uppercase tracking-widest">Altitude</span>
            <span className="text-white text-2xl font-bold font-mono tracking-tighter">4.884M</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gps-lime font-mono text-sm uppercase tracking-widest">Temperature</span>
            <span className="text-white text-2xl font-bold font-mono tracking-tighter">-5°C</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gps-lime font-mono text-sm uppercase tracking-widest">Status</span>
            <span className="text-white text-2xl font-bold font-mono tracking-tighter">READY TO CLIMB</span>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex flex-col items-center justify-center p-8 lg:p-24 relative overflow-hidden bg-surface-container-lowest">
        {/* Subtle scanline effect for that tactical feel */}
        <div className="absolute inset-0 pointer-events-none opacity-5 scanline-effect" />
        
        <div className="w-full max-w-sm relative z-10">
          <div className="lg:hidden mb-8 text-center">
             <Link href="/" className="inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-gps-lime text-3xl">terrain</span>
              <span className="text-xl font-bold tracking-tighter font-space-grotesk">NDAKI</span>
            </Link>
          </div>
          
          <div className="bracket-corner p-8 bg-surface-container shadow-2xl border border-outline-variant/10">
            {children}
          </div>
          
          <p className="mt-8 text-center text-xs text-on-surface-variant font-mono uppercase tracking-widest">
            &copy; {new Date().getFullYear()} NDAKI PRO-SYSTEM v1.0.4
          </p>
        </div>
      </div>
    </div>
  );
}
