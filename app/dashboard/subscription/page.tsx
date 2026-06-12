"use client";

import React from "react";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalTable, TacticalTableRow, TacticalTableCell, TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { useSubscriptionConsole } from "@/src/hooks/useSubscriptionConsole";
import Link from "next/link";

export default function SubscriptionConsole() {
  const { activePlan, invoices } = useSubscriptionConsole();

  return (
    <div className="space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] font-bold block mb-1">
            Tactical Subscription & Security Tiers
          </span>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white">
            PREMIUM LICENSE CENTER
          </h2>
        </div>
        <Link
          href="/pricing"
          className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(204,255,0,0.15)] transition-all duration-200"
        >
          <span className="material-symbols-outlined text-sm font-bold">upgrade</span>
          Lihat Skema Harga
        </Link>
      </div>

      {/* Subscription Metrics Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Current Active Plan Status Card */}
        <div className="lg:col-span-8">
          <BracketCard
            title="SISTEM LISENSI AKTIF"
            subtitle="CURRENT_OPS_TIER"
            glow={activePlan.id === "sentinel_pro"}
            className="border-gps-lime/20"
          >
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-surface-dim border border-outline-variant/10 p-6 relative overflow-hidden">
                {/* Tactical glowing corner accent */}
                <div className="absolute top-0 right-0 w-2 h-full bg-gps-lime" />

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-3xl text-gps-lime animate-pulse">
                      shield_with_heart
                    </span>
                    <div>
                      <span className="font-mono text-[9px] text-gps-lime/75 uppercase tracking-widest block">
                        ACTIVE SYSTEM PROTOCOL //
                      </span>
                      <h4 className="text-2xl font-bold font-space-grotesk text-white">
                        {activePlan.name}
                      </h4>
                    </div>
                  </div>

                  <p className="text-xs text-on-surface-variant max-w-lg leading-relaxed font-sans">
                    Edge-AI Sentinel Engine aktif secara lokal. Keakuratan GPS ditingkatkan hingga 3 meter, dan cache peta topografi tak terbatas diaktifkan di seluruh sektor.
                  </p>
                </div>

                <div className="flex flex-col items-start sm:items-end justify-between font-mono space-y-1.5 min-w-[150px]">
                  <span className="text-[10px] text-on-surface-variant uppercase">STATUS LISENSI:</span>
                  <span className="bg-gps-lime/10 border border-gps-lime/30 text-gps-lime text-[10px] font-bold px-2 py-0.5 uppercase tracking-widest rounded-sm">
                    {activePlan.status}
                  </span>
                  <span className="text-[10px] text-on-surface-variant uppercase mt-3">ID LISENSI:</span>
                  <span className="text-white text-xs font-bold tracking-widest">
                    {activePlan.licenseCode}
                  </span>
                </div>
              </div>

              {/* Advanced System Parameters metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
                <div className="p-4 border border-outline-variant/15 bg-surface-container-high/40">
                  <span className="text-[9px] font-mono text-on-surface-variant/80 uppercase block mb-1">
                    Telemetry Uptime
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-gps-lime rounded-full animate-ping" />
                    <span className="text-base font-bold font-mono text-white">100% OPERATIONAL</span>
                  </div>
                </div>

                <div className="p-4 border border-outline-variant/15 bg-surface-container-high/40">
                  <span className="text-[9px] font-mono text-on-surface-variant/80 uppercase block mb-1">
                    Berikutnya Ditagih
                  </span>
                  <span className="text-base font-bold font-mono text-white">
                    {new Date(activePlan.nextBillingDate).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="p-4 border border-outline-variant/15 bg-surface-container-high/40">
                  <span className="text-[9px] font-mono text-on-surface-variant/80 uppercase block mb-1">
                    Tarif Tagihan
                  </span>
                  <span className="text-base font-bold font-mono text-white">
                    Rp {activePlan.price.toLocaleString("id-ID")} <span className="text-[10px] text-on-surface-variant">/ bln</span>
                  </span>
                </div>
              </div>
            </div>
          </BracketCard>
        </div>

        {/* Feature status telemetry indicators */}
        <div className="lg:col-span-4">
          <BracketCard title="TELEMETRI PREMIUM" subtitle="SYS_SECURITY_LOGS" className="h-full border-outline-variant/20">
            <div className="space-y-6 font-mono text-xs">
              <div className="space-y-3">
                <div className="flex justify-between border-b border-outline-variant/10 pb-2">
                  <span>VECTOR MAPS:</span>
                  <span className="text-gps-lime font-bold">UNLIMITED ACCESS</span>
                </div>
                <div className="flex justify-between border-b border-outline-variant/10 pb-2">
                  <span>EDGE-AI ENGINE:</span>
                  <span className="text-gps-lime font-bold">SENTINEL_ACTIVE</span>
                </div>
                <div className="flex justify-between border-b border-outline-variant/10 pb-2">
                  <span>BATTERY PROTOCOL:</span>
                  <span className="text-gps-lime font-bold">STEALTH-SYNC MOD</span>
                </div>
                <div className="flex justify-between border-b border-outline-variant/10 pb-2">
                  <span>SMS/LoRa GATEWAY:</span>
                  <span className="text-gps-lime font-bold">ENABLED</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span>GPS ACCURACY:</span>
                  <span className="text-gps-lime font-bold">&lt; 3 METERS</span>
                </div>
              </div>

              <div className="bg-surface-dim border border-outline-variant/15 p-4 rounded-sm text-[10px] text-on-surface-variant leading-relaxed uppercase">
                LISENSI INI MENJAMIN KESELAMATAN EKSPEDISI SECARA MAKSIMAL. EDGE-AI SENSOR TELAH SINKRON DENGAN HARDWARE GPS.
              </div>
            </div>
          </BracketCard>
        </div>
      </div>

      {/* Subscription Invoice Ledger */}
      <div className="pt-4">
        <TacticalTable
          headers={["Nomor Referensi", "Lisensi Paket Premium", "Nominal Tagihan", "Metode Pembayaran", "Tanggal Transaksi", "Status Sync"]}
          title={`Arsip Invoice Langganan (${invoices.length} Item Terdaftar)`}
        >
          {invoices.length > 0 ? (
            invoices.map((inv) => (
              <TacticalTableRow key={inv.reference}>
                <TacticalTableCell className="font-bold text-gps-lime tracking-widest select-all">
                  {inv.reference}
                </TacticalTableCell>
                <TacticalTableCell className="font-space-grotesk font-bold text-sm text-white">
                  {inv.packageName}
                </TacticalTableCell>
                <TacticalTableCell className="font-bold text-white font-mono">
                  Rp {inv.amount.toLocaleString("id-ID")}
                </TacticalTableCell>
                <TacticalTableCell className="font-bold font-mono text-[10px] text-on-surface-variant">
                  {inv.paymentMethod}
                </TacticalTableCell>
                <TacticalTableCell className="text-[10px] font-mono text-on-surface-variant">
                  {new Date(inv.date).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </TacticalTableCell>
                <TacticalTableCell>
                  <TacticalBadge
                    status={inv.status === "paid" ? "active" : inv.status === "pending" ? "pending" : "ended"}
                    label={inv.status === "paid" ? "PAID (VERIFIED)" : inv.status.toUpperCase()}
                  />
                </TacticalTableCell>
              </TacticalTableRow>
            ))
          ) : (
            <TacticalTableRow>
              <TacticalTableCell colSpan={6} className="text-center py-10 text-on-surface-variant font-mono uppercase">
                TIDAK ADA DATA PEMBAYARAN LANGGANAN YANG TERCATAT
              </TacticalTableCell>
            </TacticalTableRow>
          )}
        </TacticalTable>
      </div>
    </div>
  );
}
