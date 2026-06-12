"use client";

import React, { use } from "react";
import Link from "next/link";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { useTracking } from "@/src/hooks/useTracking";

export default function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  // Initialize the tracking hook with the user/climber ID
  const {
    loading,
    selectedClimber,
    selectedClimberStats,
    formatDMS,
  } = useTracking(id);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-10 h-10 border-4 border-gps-lime/20 border-t-gps-lime rounded-full animate-spin" />
        <p className="text-xs font-mono text-gps-lime uppercase tracking-widest animate-pulse">
          Intercepting Target Telemetry Stream...
        </p>
      </div>
    );
  }

  if (!selectedClimber) {
    return (
      <div className="space-y-6">
        <div className="p-8 border border-dashed border-error/30 bg-error/5 text-center rounded-sm">
          <span className="material-symbols-outlined text-4xl text-error mb-2 animate-bounce">warning</span>
          <h3 className="text-lg font-mono text-white font-bold uppercase tracking-wider">
            TRANSMITTER OFFLINE // NOT FOUND
          </h3>
          <p className="text-xs font-mono text-on-surface-variant/80 mt-2">
            No active beacon matches signal ID: <span className="text-error font-bold">{id}</span>
          </p>
        </div>
        <div className="flex justify-center">
          <Link
            href="/dashboard/tracking"
            className="px-5 py-3 border border-outline-variant/35 text-on-surface-variant hover:text-white font-mono font-bold text-xs uppercase tracking-widest cursor-pointer"
          >
            Return to Radar
          </Link>
        </div>
      </div>
    );
  }

  const isSos = selectedClimber.status === "sos";

  return (
    <div className="space-y-8">
      {/* Header with Navigation Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/tracking"
              className="text-[10px] font-mono text-gps-lime hover:underline uppercase tracking-wider font-bold block"
            >
              &lt; RETURN TO MAIN RADAR
            </Link>
            <span className="text-on-surface-variant/40">/</span>
            <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider">
              TARGET INTERCEPT
            </span>
          </div>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white mt-1">
            CLIMBER DETAIL HUD
          </h2>
        </div>

        <TacticalBadge 
          status={isSos ? "failed" : "active"} 
          label={isSos ? "CRITICAL SOS ALERT" : "TELEMETRY LINK SECURED"}
          pulse={isSos}
        />
      </div>

      {/* Main Two-Column Console Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Column 1: Real-time Telemetry specs */}
        <div className="space-y-6">
          <BracketCard title="TARGET TELEMETRY PROFILE">
            <div className="space-y-6">
              {/* Personnel Identification */}
              <div className="grid grid-cols-2 gap-4 border-b border-outline-variant/10 pb-4">
                <div>
                  <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">PERSONNEL FULL NAME:</span>
                  <span className="text-base font-bold text-white font-space-grotesk">{selectedClimber.full_name}</span>
                </div>
                <div>
                  <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">TRANSMITTER CODE ID:</span>
                  <span className="text-base font-bold text-gps-lime font-mono select-all">{selectedClimber.id}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">SQUAD ASSIGNMENT:</span>
                  <span className="text-xs font-bold text-white uppercase">{selectedClimber.team_name}</span>
                </div>
              </div>

              {/* Coordinates Grid */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gps-lime font-bold uppercase tracking-widest block">// GPS POSITION METRICS</span>
                <div className="p-4 bg-black/40 border border-outline-variant/15 rounded-sm grid grid-cols-2 gap-4 font-mono text-xs select-all">
                  <div>
                    <span className="text-[8px] block text-on-surface-variant/60 uppercase">DECIMAL LATITUDE:</span>
                    <span className="text-white font-bold">{selectedClimber.lat.toFixed(6)}°</span>
                  </div>
                  <div>
                    <span className="text-[8px] block text-on-surface-variant/60 uppercase">DECIMAL LONGITUDE:</span>
                    <span className="text-white font-bold">{selectedClimber.lng.toFixed(6)}°</span>
                  </div>
                  <div className="col-span-2 border-t border-outline-variant/10 pt-2 mt-1">
                    <span className="text-[8px] block text-on-surface-variant/60 uppercase">DMS SAT-VIEW POSITION:</span>
                    <span className="text-glacier-blue font-bold tracking-wide">
                      {formatDMS(selectedClimber.lat, selectedClimber.lng).latDMS} / {formatDMS(selectedClimber.lat, selectedClimber.lng).lngDMS}
                    </span>
                  </div>
                </div>
              </div>

              {/* Altimetric Elevation Profile Meter */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gps-lime font-bold uppercase tracking-widest">// ALTIMETRIC HEIGHT</span>
                  <span className="text-white font-bold">{selectedClimber.altitude} MDPL</span>
                </div>
                <div className="p-4 bg-black/30 border border-outline-variant/15 rounded-sm space-y-3">
                  <div className="relative w-full h-5 bg-surface-dim border border-outline-variant/20 rounded-sm overflow-hidden flex items-center">
                    <div 
                      className="h-full bg-gradient-to-r from-gps-lime/30 to-gps-lime shadow-[0_0_12px_rgba(204,255,0,0.5)] transition-all duration-1000 ease-out"
                      style={{ width: `${Math.min(100, (selectedClimber.altitude / 3676) * 100)}%` }}
                    />
                    <span className="absolute right-2 font-mono text-[8px] text-white/50 uppercase font-bold">SEMERU SUMMIT (3,676m)</span>
                  </div>
                  <div className="flex justify-between font-mono text-[8px] text-on-surface-variant uppercase">
                    <span>Base Camp: 0m</span>
                    <span>Altitude ratio: {((selectedClimber.altitude / 3676) * 100).toFixed(1)}% of Peak</span>
                  </div>
                </div>
              </div>

              {/* Health and Vitality telemetry */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-black/30 border border-outline-variant/15 rounded-sm flex items-center gap-4">
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-orange-safety/10 text-orange-safety">
                    <span className="material-symbols-outlined text-xl animate-pulse" style={{ animationDuration: `${60 / selectedClimber.heartrate}s` }}>
                      favorite
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">CARDIAC RATE:</span>
                    <span className="text-base font-bold font-mono text-white select-all">
                      {selectedClimber.heartrate} <span className="text-[10px] text-on-surface-variant font-normal">BPM</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-black/30 border border-outline-variant/15 rounded-sm flex items-center gap-4">
                  <div className={`relative flex items-center justify-center w-10 h-10 rounded-full ${selectedClimber.battery < 20 ? "bg-orange-safety/10 text-orange-safety animate-pulse" : "bg-gps-lime/10 text-gps-lime"}`}>
                    <span className="material-symbols-outlined text-xl">
                      {selectedClimber.battery < 20 ? "battery_very_low" : "battery_5_bar"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">POWER CELL:</span>
                    <span className={`text-base font-bold font-mono select-all ${selectedClimber.battery < 20 ? "text-orange-safety" : "text-white"}`}>
                      {selectedClimber.battery}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Operations Console Controls */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-outline-variant/10">
                <button
                  onClick={() => alert(`[OPERATOR INCIDENT] Transmitting high-frequency target ping to ${selectedClimber.full_name}...`)}
                  className="py-3 bg-gps-lime text-black hover:bg-gps-lime/90 font-mono text-xs uppercase tracking-wider font-bold cursor-pointer transition-all shadow-[0_0_15px_rgba(204,255,0,0.15)] flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">wifi_tethering</span>
                  FORCE TRANS PING
                </button>
                <button
                  onClick={() => alert(`[OPERATOR ALERT] Remote alert tone triggered on node ${selectedClimber.id}.`)}
                  className="py-3 border border-orange-safety/50 text-orange-safety hover:bg-orange-safety/10 font-mono text-xs uppercase tracking-wider font-bold cursor-pointer transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">notifications_active</span>
                  TRIGGER REMOTE ALARM
                </button>
              </div>
            </div>
          </BracketCard>
        </div>

        {/* Column 2: Historical / Cumulative Statistics HUD */}
        <div className="space-y-6">
          {selectedClimberStats ? (
            <BracketCard title="LIFETIME HIKING STATISTICS">
              <div className="space-y-6 flex-1 flex flex-col h-full">
                
                {/* Visual Certification Badges */}
                <div className="p-4 bg-surface-container-high border border-outline-variant/15 rounded-sm flex items-center justify-between font-mono text-xs uppercase">
                  <div>
                    <span className="text-on-surface-variant/60 block text-[8px]">BASECAMP OFFICIAL RANK:</span>
                    <span className="text-gps-lime font-bold text-sm tracking-wide select-all">{selectedClimberStats.current_rank}</span>
                  </div>
                  <div className="text-right border-l border-outline-variant/10 pl-4">
                    <span className="text-on-surface-variant/60 block text-[8px]">TRAIL GRADE RATING:</span>
                    <span className="text-glacier-blue font-bold text-sm tracking-wide select-all">{selectedClimberStats.grade}</span>
                  </div>
                </div>

                {/* Primary Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-black/20 border border-outline-variant/10 rounded-sm">
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">TOTAL TRAILS SUMMITED:</span>
                    <span className="text-xl font-bold font-mono text-white select-all">{selectedClimberStats.total_trip} <span className="text-[10px] text-on-surface-variant font-normal">Exps</span></span>
                  </div>

                  <div className="p-4 bg-black/20 border border-outline-variant/10 rounded-sm">
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">CUMULATIVE TREK TIME:</span>
                    <span className="text-xl font-bold font-mono text-white select-all">{selectedClimberStats.total_trek_hours} <span className="text-[10px] text-on-surface-variant font-normal">hours</span></span>
                  </div>

                  <div className="p-4 bg-black/20 border border-outline-variant/10 rounded-sm">
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">CUMULATIVE TRAIL DISTANCE:</span>
                    <span className="text-xl font-bold font-mono text-white select-all">{selectedClimberStats.total_distance_km} <span className="text-[10px] text-on-surface-variant font-normal">km</span></span>
                  </div>

                  <div className="p-4 bg-black/20 border border-outline-variant/10 rounded-sm">
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">VERTICAL HEIGHT GAINED:</span>
                    <span className="text-xl font-bold font-mono text-white select-all">{selectedClimberStats.total_elevation_gain} <span className="text-[10px] text-on-surface-variant font-normal">m</span></span>
                  </div>

                  <div className="p-4 bg-black/20 border border-outline-variant/10 rounded-sm">
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">AVERAGE EXPEDITION PACE:</span>
                    <span className="text-xl font-bold font-mono text-white select-all">{selectedClimberStats.avg_pace} <span className="text-[10px] text-on-surface-variant font-normal">km/h</span></span>
                  </div>

                  <div className="p-4 bg-black/20 border border-outline-variant/10 rounded-sm">
                    <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">ESTIMATED ENERGY EXPENDED:</span>
                    <span className="text-xl font-bold font-mono text-white select-all">{selectedClimberStats.estimated_calories} <span className="text-[10px] text-on-surface-variant font-normal">kcal</span></span>
                  </div>
                </div>

                {/* Subspec records */}
                <div className="p-4 bg-black/30 border border-outline-variant/15 rounded-sm space-y-3 font-mono text-xs">
                  <div className="flex justify-between border-b border-outline-variant/10 pb-2">
                    <span className="text-on-surface-variant/75">LONGEST TRAIL HIKED:</span>
                    <span className="text-white font-bold select-all">{selectedClimberStats.longest_hike_km} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant/75">FASTEST SUMMIT TIME:</span>
                    <span className="text-white font-bold select-all">{selectedClimberStats.fastest_summit_hours} hrs</span>
                  </div>
                </div>

              </div>
            </BracketCard>
          ) : (
            <div className="bg-surface-container/60 border border-outline-variant/15 p-6 rounded-sm text-center flex flex-col items-center justify-center h-full min-h-[300px]">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">database_off</span>
              <p className="text-xs font-mono text-on-surface-variant uppercase tracking-widest font-bold">
                Lifetime database logs unavailable
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
