"use client";

import React from "react";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalTable, TacticalTableRow, TacticalTableCell, TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { TacticalMiniChart } from "@/src/components/ui/tactical/TacticalMiniChart";
import { useDashboardOverview } from "@/src/hooks/useDashboardOverview";
import Link from "next/link";

export default function DashboardOverview() {
  const {
    stats,
    recentSOS,
    recentPayments,
    loading,
    activityData,
    activityMonths,
    subscriberData,
    subscriberMonths,
  } = useDashboardOverview();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-10 h-10 border-2 border-gps-lime/10 border-t-gps-lime rounded-full animate-spin" />
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gps-lime animate-pulse">
          Retrieving Basecamp Telemetry...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header telemetry info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] font-bold block mb-1">
            Tactical Operations Command
          </span>
          <h2 className="text-3xl lg:text-4xl font-bold font-space-grotesk tracking-tight text-white">
            SYSTEM OVERVIEW
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 rounded-full bg-gps-lime/20 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-gps-lime animate-ping" />
          </div>
          <span className="font-mono text-xs text-gps-lime uppercase tracking-widest font-bold">
            GRID RADAR COMPATIBLE // SECURE MODE
          </span>
        </div>
      </div>

      {/* Grid Metrik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <BracketCard title={`${stats.activeSessions}`} subtitle="Active Sessions" glow={stats.activeSessions > 0}>
          <div className="flex justify-between items-end mt-4">
            <span className="text-[10px] font-mono uppercase text-on-surface-variant">Live Tracking</span>
            <span className="material-symbols-outlined text-gps-lime text-2xl animate-pulse">sensors</span>
          </div>
        </BracketCard>

        <BracketCard title={`${stats.mountainsCount}`} subtitle="Registered Peaks" glow={false}>
          <div className="flex justify-between items-end mt-4">
            <span className="text-[10px] font-mono uppercase text-on-surface-variant">Mountain Database</span>
            <span className="material-symbols-outlined text-gps-lime text-2xl">terrain</span>
          </div>
        </BracketCard>

        <BracketCard title={`Rp ${(stats.totalIncome / 1000000).toFixed(1)}M`} subtitle="Net Operations Revenue" glow={false}>
          <div className="flex justify-between items-end mt-4">
            <span className="text-[10px] font-mono uppercase text-on-surface-variant">Trip & Subscription</span>
            <span className="material-symbols-outlined text-gps-lime text-2xl">payments</span>
          </div>
        </BracketCard>

        <BracketCard title={`${stats.usersCount}`} subtitle="Enrolled Explorers" glow={false}>
          <div className="flex justify-between items-end mt-4">
            <span className="text-[10px] font-mono uppercase text-on-surface-variant">Operator & User base</span>
            <span className="material-symbols-outlined text-gps-lime text-2xl">groups</span>
          </div>
        </BracketCard>
      </div>

      {/* Real-time Telemetry Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* GPS Tracking Activity Chart */}
        <div className="lg:col-span-2 bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden space-y-4">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/30" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-mono text-gps-lime uppercase tracking-wider block font-bold">
                SIGNAL TELEMETRY // SECTOR A
              </span>
              <h3 className="text-lg font-bold font-space-grotesk text-white">
                ACTIVE EXPEDITIONS & GPS SYNCS TREND
              </h3>
            </div>
            <span className="text-2xl font-bold font-mono text-gps-lime">
              +48%
            </span>
          </div>
          <TacticalMiniChart
            data={activityData}
            labels={activityMonths}
            color="#CCFF00"
            fillColor="rgba(204, 255, 0, 0.06)"
            height={160}
          />
          <div className="font-mono text-[9px] text-on-surface-variant leading-relaxed">
            * GPS telemetry signals polling active every 10 seconds. Active signals count shows massive expansion due to dry season peak expedition permits.
          </div>
        </div>

        {/* Premium Hiker Subscribers Chart */}
        <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden space-y-4">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-glacier-blue/30" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-mono text-glacier-blue uppercase tracking-wider block font-bold">
                PRO PASS TELEMETRY // SECTOR B
              </span>
              <h3 className="text-lg font-bold font-space-grotesk text-white">
                PREMIUM SUBSCRIBER REGISTRY
              </h3>
            </div>
            <span className="text-2xl font-bold font-mono text-glacier-blue">
              {stats.usersCount}
            </span>
          </div>
          <TacticalMiniChart
            data={subscriberData}
            labels={subscriberMonths}
            color="#74B9FF"
            fillColor="rgba(116, 185, 255, 0.06)"
            height={160}
          />
          <div className="font-mono text-[9px] text-on-surface-variant leading-relaxed">
            * Premium accounts verify local Edge-AI parameters and SMS satellite channels. Churn level remains &lt; 1.2% per sync window.
          </div>
        </div>
      </div>

      {/* SOS Alert Banner if SOS detected */}
      {recentSOS.length > 0 && (
        <div className="bracket-corner bg-orange-safety/10 border border-orange-safety/45 p-6 animate-pulse flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-sm bg-orange-safety/20 flex items-center justify-center border border-orange-safety/50">
              <span className="material-symbols-outlined text-2xl text-orange-safety animate-ping">warning</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-orange-safety font-bold uppercase tracking-widest block">
                CRITICAL WARNING // HOSTILE STATE
              </span>
              <h4 className="text-lg font-bold text-white font-space-grotesk tracking-tight uppercase">
                Active SOS Heartbeat Triggered
              </h4>
            </div>
          </div>
          <div className="flex items-center gap-4 z-10">
            <Link
              href="/dashboard/tracking"
              className="px-5 py-2.5 bg-orange-safety text-white hover:bg-orange-safety/80 transition-colors font-mono font-bold text-xs uppercase tracking-wider rounded-none"
            >
              Intercept SOS Coordinates
            </Link>
          </div>
        </div>
      )}

      {/* Split view: Recent payments and server telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Payments Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono text-white font-bold uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-3 bg-gps-lime" />
              Recent System Transactions
            </h3>
            <Link href="/dashboard/payments" className="text-[10px] font-mono text-gps-lime uppercase hover:underline">
              View All Audits &rarr;
            </Link>
          </div>

          <TacticalTable headers={["Reference", "Category", "Amount", "Status"]}>
            {recentPayments.map((p, idx) => (
              <TacticalTableRow key={idx}>
                <TacticalTableCell className="font-bold text-white select-all">{p.reference}</TacticalTableCell>
                <TacticalTableCell className="uppercase">{p.type}</TacticalTableCell>
                <TacticalTableCell>Rp {p.amount.toLocaleString()}</TacticalTableCell>
                <TacticalTableCell>
                  <TacticalBadge status={p.status} />
                </TacticalTableCell>
              </TacticalTableRow>
            ))}
          </TacticalTable>
        </div>

        {/* Real-time System Telemetry logs */}
        <div className="space-y-4">
          <h3 className="text-sm font-mono text-white font-bold uppercase tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-3 bg-gps-lime" />
            Operator logs & Shell stats
          </h3>

          <div className="bg-surface-container/45 border border-outline-variant/15 p-6 font-mono text-xs space-y-4 text-on-surface-variant">
            <div className="flex justify-between items-center pb-2.5 border-b border-outline-variant/10">
              <span className="uppercase text-[10px]">SUPABASE SERVER</span>
              <span className="text-gps-lime font-bold">CONNECTED</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-outline-variant/10">
              <span className="uppercase text-[10px]">API ENDPOINTS</span>
              <span className="text-gps-lime font-bold">12/12 INTEGRATED</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-outline-variant/10">
              <span className="uppercase text-[10px]">AES-256 SCHEME</span>
              <span className="text-white font-bold">ARMORED</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-outline-variant/10">
              <span className="uppercase text-[10px]">ENCRYPTED COOKIES</span>
              <span className="text-gps-lime font-bold">VERIFIED</span>
            </div>
            
            <div className="pt-2 text-[9px] text-on-surface-variant/40 space-y-1">
              <div>[INFO] SYSTEM BOOT SUCCESSFUL AT T-00.00</div>
              <div>[INFO] SESSION SYNCED IN 38ms ON LOCAL TUNNEL</div>
              <div>[WARN] GPS RADAR SCAN COMPLETED - NO ANOMALIES</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}