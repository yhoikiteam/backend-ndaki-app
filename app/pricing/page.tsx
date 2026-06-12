"use client";

import React from "react";
import Navbar from "@/src/components/views/Landing/Navbar/Navbar";
import Footer from "@/src/components/views/Landing/Footer/Footer";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { usePricing } from "@/src/hooks/usePricing";

export default function PricingPage() {
  const { billingCycle, packages, handleSelectPackage, toggleBillingCycle } = usePricing();

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col font-sans selection:bg-gps-lime selection:text-black">
      <Navbar />

      <main className="flex-1 pt-24 pb-20 px-margin-mobile md:px-margin-desktop container mx-auto">
        {/* Decorative Grid Grid background elements */}
        <div className="absolute inset-0 pointer-events-none opacity-5 bg-[radial-gradient(ellipse_at_center,_var(--color-gps-lime)_0%,_transparent_75%)] -z-10 h-[50vh]"></div>

        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto space-y-6 mb-16">
          <div className="inline-block border border-outline px-3 py-1 font-data-mono text-[10px] text-gps-lime bg-primary-container/30">
            SYSTEM PARAMETERS: LICENSING CONTROL
          </div>
          <h1 className="font-headline-lg text-4xl sm:text-5xl tracking-tighter uppercase text-white leading-none">
            Upgrade Sistem Keselamatan Anda
          </h1>
          <p className="text-on-surface-variant font-data-mono text-xs sm:text-sm max-w-xl mx-auto uppercase tracking-wide">
            Pilih tingkat protokol pertahanan penjelajahan Anda. Dari navigasi solo hingga komando ekspedisi penuh.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="flex items-center justify-center gap-4 pt-6">
            <span className={`font-mono text-xs uppercase tracking-widest transition-colors ${billingCycle === "monthly" ? "text-gps-lime font-bold" : "text-on-surface-variant"}`}>
              [ TAGIHAN_BULANAN ]
            </span>
            <button
              onClick={toggleBillingCycle}
              className="w-16 h-8 bg-surface-container border border-outline-variant/30 rounded-full p-1 cursor-pointer flex items-center transition-all duration-300 relative"
              aria-label="Toggle billing cycle"
            >
              <div
                className={`w-6 h-6 rounded-full transition-all duration-300 ${
                  billingCycle === "yearly" ? "translate-x-8 bg-gps-lime" : "bg-outline"
                }`}
              />
            </button>
            <span className={`font-mono text-xs uppercase tracking-widest transition-colors flex items-center gap-2 ${billingCycle === "yearly" ? "text-gps-lime font-bold" : "text-on-surface-variant"}`}>
              [ TAGIHAN_TAHUNAN ]
              <span className="bg-orange-safety/15 border border-orange-safety/30 text-orange-safety text-[9px] font-bold px-1.5 py-0.5 rounded-sm animate-pulse uppercase">
                Hemat ~20%
              </span>
            </span>
          </div>
        </div>

        {/* Tactical Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto items-stretch">
          {packages.map((pkg) => {
            const price = billingCycle === "monthly" ? pkg.priceMonthly : pkg.priceYearly;
            const effectivePrice = billingCycle === "monthly" ? pkg.priceMonthly : Math.round(pkg.priceYearly / 12);

            return (
              <BracketCard
                key={pkg.id}
                title={pkg.name}
                subtitle={pkg.subtitle}
                glow={pkg.id === "sentinel_pro"}
                className={`flex flex-col h-full bg-surface-container/60 hover:bg-surface-container-high/30 border border-outline-variant/15 hover:border-gps-lime/30 transition-all duration-300`}
                headerAction={
                  <span className={`material-symbols-outlined text-2xl ${pkg.accentColor.split(" ")[1]}`}>
                    {pkg.icon}
                  </span>
                }
              >
                <div className="flex-1 flex flex-col justify-between space-y-8">
                  {/* Badge & Description */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className={`border text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 uppercase ${pkg.badgeColor}`}>
                        {pkg.badgeText}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant min-h-[48px] leading-relaxed">
                      {pkg.description}
                    </p>
                  </div>

                  {/* Price Matrix */}
                  <div className="border-y border-outline-variant/10 py-6 space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-data-mono text-xs text-on-surface-variant font-bold">IDR</span>
                      <span className="text-4xl font-bold text-white font-space-grotesk tracking-tighter transition-all">
                        {price === 0 ? "0" : effectivePrice.toLocaleString("id-ID")}
                      </span>
                      {price > 0 && (
                        <span className="font-mono text-[10px] text-on-surface-variant">/ bulan</span>
                      )}
                    </div>
                    {billingCycle === "yearly" && price > 0 && (
                      <p className="font-data-mono text-[9px] text-gps-lime uppercase tracking-widest">
                        * Ditagih IDR {price.toLocaleString("id-ID")} per tahun
                      </p>
                    )}
                    {price === 0 && (
                      <p className="font-data-mono text-[9px] text-on-surface-variant/60 uppercase tracking-widest">
                        * Lisensi gratis selamanya
                      </p>
                    )}
                  </div>

                  {/* Benefit Checklist */}
                  <div className="space-y-6 flex-1">
                    <div className="space-y-3">
                      <p className="font-data-mono text-[9px] text-primary uppercase tracking-widest font-bold">
                        Fitur Operasional Terpasang:
                      </p>
                      <ul className="space-y-2.5">
                        {pkg.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-on-surface">
                            <span className="material-symbols-outlined text-gps-lime text-base flex-shrink-0 mt-0.5 select-none font-bold">
                              check
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}

                        {/* Disabled Features */}
                        {pkg.notIncluded && pkg.notIncluded.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-on-surface-variant/40 line-through">
                            <span className="material-symbols-outlined text-outline text-base flex-shrink-0 mt-0.5 select-none opacity-40">
                              close
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-6 mt-auto">
                    <button
                      onClick={() => handleSelectPackage(pkg)}
                      className={`w-full h-12 flex items-center justify-center text-[10px] font-data-mono text-label-caps font-bold tracking-[0.2em] uppercase cursor-pointer transition-all duration-300 rounded-sm ${pkg.btnStyle}`}
                    >
                      {pkg.btnText}
                    </button>
                  </div>
                </div>
              </BracketCard>
            );
          })}
        </div>

        {/* Technical Specification Protocol Table */}
        <section className="mt-28 max-w-5xl mx-auto space-y-8">
          <div className="text-center md:text-left border-b border-outline-variant/15 pb-4">
            <h2 className="font-headline-md text-2xl text-white uppercase tracking-wider">
              Matriks Kapabilitas Sistem
            </h2>
            <p className="font-data-mono text-xs text-on-surface-variant uppercase tracking-widest">
              Komparasi mendalam arsitektur data & fungsionalitas offline
            </p>
          </div>

          <div className="border border-outline-variant/20 bg-surface-container/30 overflow-x-auto whitespace-nowrap">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-high/60 text-white font-bold uppercase tracking-wider">
                  <th className="p-4">PARAMETER TEKNIS</th>
                  <th className="p-4 text-center">RANGER CORE</th>
                  <th className="p-4 text-center text-gps-lime">SENTINEL PRO</th>
                  <th className="p-4 text-center text-glacier-blue">COMMANDER</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10 text-on-surface-variant">
                <tr>
                  <td className="p-4 font-bold text-white uppercase">PETA OFFLINE PRECISION</td>
                  <td className="p-4 text-center">1 GUNUNG CACHED</td>
                  <td className="p-4 text-center text-gps-lime font-bold">UNLIMITED VECTOR</td>
                  <td className="p-4 text-center">UNLIMITED + LIDAR</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-white uppercase">AI PREDIKSI BAHAYA (LOCAL)</td>
                  <td className="p-4 text-center">TIDAK TERPASANG</td>
                  <td className="p-4 text-center text-gps-lime font-bold">SENTINEL EDGE ACTIVE</td>
                  <td className="p-4 text-center">SENTINEL EDGE ACTIVE</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-white uppercase">BATTERY PROTOCOL</td>
                  <td className="p-4 text-center">STANDARD GPS</td>
                  <td className="p-4 text-center text-gps-lime font-bold">STEALTH-SYNC MODULATION</td>
                  <td className="p-4 text-center">STEALTH-SYNC MODULATION</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-white uppercase">SATELLITE & SMS GATEWAY</td>
                  <td className="p-4 text-center">TIDAK AKTIF</td>
                  <td className="p-4 text-center text-gps-lime font-bold">SMS / LoRa GATEWAY</td>
                  <td className="p-4 text-center">SMS / LoRa PRIORITY</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-white uppercase">CREW MONITORING SYSTEM</td>
                  <td className="p-4 text-center">SOLO ONLY</td>
                  <td className="p-4 text-center">SOLO ONLY</td>
                  <td className="p-4 text-center text-glacier-blue font-bold">BASECAMP CONSOLE (lg)</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-white uppercase">MANIFEST KEAMANAN</td>
                  <td className="p-4 text-center">STANDARD MANUAL</td>
                  <td className="p-4 text-center">STANDARD MANUAL</td>
                  <td className="p-4 text-center text-glacier-blue font-bold">AUTOMATED PDF REPORTS</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="mt-28 max-w-4xl mx-auto space-y-12">
          <h3 className="font-headline-md text-2xl text-center text-white uppercase tracking-wider">
            FAQ // PROTOKOL PERTANYAAN SISTEM
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-surface-container/40 border border-outline-variant/15 bracket-corner space-y-3">
              <h5 className="font-bold text-sm text-white font-space-grotesk tracking-tight uppercase">
                Apakah Edge-AI Sentinel membutuhkan koneksi internet?
              </h5>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Tidak. Algoritma Sentinel AI telah dipackage secara khusus agar dapat beroperasi secara lokal pada memori perangkat Anda. Algoritma ini menganalisis elevasi, koordinat GPS, dan pacing tanpa memanggil server cloud eksternal.
              </p>
            </div>
            <div className="p-6 bg-surface-container/40 border border-outline-variant/15 bracket-corner space-y-3">
              <h5 className="font-bold text-sm text-white font-space-grotesk tracking-tight uppercase">
                Bagaimana lisensi Commander membagikan kursi operator?
              </h5>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Pemegang lisensi Commander dapat mendaftarkan operator lapangan atau ranger tambahan melalui panel User Admin di dashboard Basecamp. Anggota terdaftar akan langsung mendapatkan akses monitoring terenkripsi.
              </p>
            </div>
            <div className="p-6 bg-surface-container/40 border border-outline-variant/15 bracket-corner space-y-3">
              <h5 className="font-bold text-sm text-white font-space-grotesk tracking-tight uppercase">
                Apakah saya bisa membatalkan langganan kapan saja?
              </h5>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Tentu saja. Anda dapat meningkatkan, menurunkan, atau membatalkan paket lisensi Sentinel Pro atau Commander kapan saja langsung melalui menu pengaturan subskripsi di dashboard profil Anda tanpa biaya tambahan.
              </p>
            </div>
            <div className="p-6 bg-surface-container/40 border border-outline-variant/15 bracket-corner space-y-3">
              <h5 className="font-bold text-sm text-white font-space-grotesk tracking-tight uppercase">
                Bagaimana cara kerja sinkronisasi offline SOS?
              </h5>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Saat sinyal seluler terputus total, mesin GPS kami secara otomatis mengemas data koordinat SOS Anda ke dalam format biner SMS minimalis yang terenkripsi untuk dipancarkan ke satelit darurat terdekat atau radio LoRa tim terdekat.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
