"use client";

import React, { use } from "react";
import Link from "next/link";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { useTracking } from "@/src/hooks/useTracking";

export default function TeamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  // Initialize the tracking hook with the team ID
  const {
    loading,
    radarRotation,
    activeTeam,
    activeTeamMembers,
    selectedTeamStats,
    centerLat,
    centerLng,
    zoomFactor,
    formatDMS,
  } = useTracking(undefined, id);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-10 h-10 border-4 border-gps-lime/20 border-t-gps-lime rounded-full animate-spin" />
        <p className="text-xs font-mono text-gps-lime uppercase tracking-widest animate-pulse">
          Synchronizing Squad Satellites...
        </p>
      </div>
    );
  }

  if (!activeTeam || !selectedTeamStats) {
    return (
      <div className="space-y-6">
        <div className="p-8 border border-dashed border-error/30 bg-error/5 text-center rounded-sm">
          <span className="material-symbols-outlined text-4xl text-error mb-2 animate-bounce">warning</span>
          <h3 className="text-lg font-mono text-white font-bold uppercase tracking-wider">
            SQUAD OFFLINE // NOT FOUND
          </h3>
          <p className="text-xs font-mono text-on-surface-variant/80 mt-2">
            No active climbing team matches code ID: <span className="text-error font-bold">{id}</span>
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

  const isTeamSos = selectedTeamStats.status === "sos";

  return (
    <div className="space-y-8">
      {/* Header with Navigation Links */}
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
              SQUAD TRACKING
            </span>
          </div>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white mt-1">
            TEAM DETAIL MONITORING
          </h2>
        </div>

        <TacticalBadge 
          status={isTeamSos ? "failed" : "active"} 
          label={isTeamSos ? "WARNING: SOS BROADCAST ACTIVE" : "SQUAD STATUS SECURED"}
          pulse={isTeamSos}
        />
      </div>

      {/* Grid Layout: Team HUD Info, Roster, and Mini-radar Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Column 1: Team Telemetry Cohesion HUD */}
        <div className="space-y-6 lg:col-span-1">
          <BracketCard title="SQUAD COHESION TELEMETRY">
            <div className="space-y-6 flex-1 flex flex-col h-full">
              {/* Team ID & Identification */}
              <div className="border-b border-outline-variant/10 pb-4">
                <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">MONITORED SQUAD NAME:</span>
                <span className="text-xl font-bold text-white font-space-grotesk">{activeTeam.name}</span>
                <div className="flex items-center justify-between mt-2 font-mono text-[10px] text-on-surface-variant">
                  <span>CODE ID: <span className="text-white font-bold select-all">{activeTeam.code}</span></span>
                  <span>GEAR COMPLETENESS: <span className="text-gps-lime font-bold">{activeTeam.gear_readiness}%</span></span>
                </div>
              </div>

              {/* Dynamic Centroid Position */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gps-lime font-bold uppercase tracking-widest block">// SQUAD CENTROID POSITION</span>
                <div className="p-3 bg-black/40 border border-outline-variant/15 rounded-sm grid grid-cols-2 gap-4 font-mono text-xs select-all">
                  <div>
                    <span className="text-[8px] block text-on-surface-variant/60 uppercase">CENTROID LATITUDE:</span>
                    <span className="text-white font-bold">{selectedTeamStats.centroidLat.toFixed(6)}°</span>
                  </div>
                  <div>
                    <span className="text-[8px] block text-on-surface-variant/60 uppercase">CENTROID LONGITUDE:</span>
                    <span className="text-white font-bold">{selectedTeamStats.centroidLng.toFixed(6)}°</span>
                  </div>
                  <div className="col-span-2 border-t border-outline-variant/10 pt-2 mt-1">
                    <span className="text-[8px] block text-on-surface-variant/60 uppercase">CENTROID DMS LINK:</span>
                    <span className="text-glacier-blue font-bold tracking-wide">
                      {formatDMS(selectedTeamStats.centroidLat, selectedTeamStats.centroidLng).latDMS} / {formatDMS(selectedTeamStats.centroidLat, selectedTeamStats.centroidLng).lngDMS}
                    </span>
                  </div>
                </div>
              </div>

              {/* Haversine Maximum Spread Gauge */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gps-lime font-bold uppercase tracking-widest">// MAX MEMBER SEPARATION</span>
                  <span className={`font-bold select-all ${selectedTeamStats.maxSpreadMeters > 150 ? "text-orange-safety animate-pulse" : "text-white"}`}>
                    {selectedTeamStats.maxSpreadMeters} meters
                  </span>
                </div>
                <div className="p-3 bg-black/30 border border-outline-variant/15 rounded-sm space-y-3">
                  <div className="relative w-full h-3.5 bg-surface-dim border border-outline-variant/20 rounded-sm overflow-hidden flex items-center">
                    <div 
                      className={`h-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(204,255,0,0.3)] ${
                        selectedTeamStats.maxSpreadMeters > 150 
                          ? "bg-orange-safety shadow-[0_0_8px_rgba(255,102,0,0.4)]" 
                          : selectedTeamStats.maxSpreadMeters > 100
                            ? "bg-yellow-500"
                            : "bg-gps-lime"
                      }`}
                      style={{ width: `${Math.min(100, (selectedTeamStats.maxSpreadMeters / 200) * 100)}%` }}
                    />
                    <span className="absolute right-2 font-mono text-[7px] text-white/40 uppercase font-bold">LIMIT: 150m</span>
                  </div>

                  {selectedTeamStats.maxSpreadMeters > 150 ? (
                    <div className="px-2.5 py-1.5 bg-orange-safety/10 border border-orange-safety/30 text-orange-safety font-mono text-[9px] uppercase tracking-wide flex items-center gap-2 animate-pulse rounded-sm">
                      <span className="w-1.5 h-1.5 bg-orange-safety rounded-full" />
                      ALERT: SQUAD OUT OF SIGHT. LIMIT EXCEEDED.
                    </div>
                  ) : (
                    <div className="px-2.5 py-1.5 bg-gps-lime/10 border border-gps-lime/30 text-gps-lime font-mono text-[9px] uppercase tracking-wide flex items-center gap-2 rounded-sm">
                      <span className="w-1.5 h-1.5 bg-gps-lime rounded-full" />
                      OK: SIGHTLINE & LINK COHESION ESTABLISHED.
                    </div>
                  )}
                </div>
              </div>

              {/* Mean Altitude progress meter */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gps-lime font-bold uppercase tracking-widest">// SQUAD AVERAGE ALTITUDE</span>
                  <span className="text-white font-bold">{selectedTeamStats.meanAltitude} MDPL</span>
                </div>
                <div className="p-3 bg-black/30 border border-outline-variant/15 rounded-sm">
                  <div className="relative w-full h-4 bg-surface-dim border border-outline-variant/20 rounded-sm overflow-hidden flex items-center">
                    <div 
                      className="h-full bg-gradient-to-r from-gps-lime/30 to-gps-lime transition-all duration-1000 ease-out"
                      style={{ width: `${Math.min(100, (selectedTeamStats.meanAltitude / 3676) * 100)}%` }}
                    />
                    <span className="absolute right-2 font-mono text-[7px] text-white/50 uppercase font-bold">SEMERU: 3676m</span>
                  </div>
                </div>
              </div>
            </div>
          </BracketCard>
        </div>

        {/* Column 2: Squad Member list */}
        <div className="space-y-6 lg:col-span-1">
          <BracketCard title={`SQUAD ROSTER GRID (${activeTeamMembers.length})`}>
            <div className="space-y-4 flex-1 flex flex-col h-full justify-between">
              
              {/* Member checklist */}
              <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1">
                {activeTeamMembers.map((member) => (
                  <Link 
                    href={`/dashboard/tracking/user/${member.id}`}
                    key={member.id} 
                    className="p-3 bg-black/30 border border-outline-variant/15 hover:border-gps-lime hover:bg-gps-lime/5 transition-all cursor-pointer rounded-sm flex flex-col gap-2 font-mono text-xs block"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${
                          member.status === "sos" ? "bg-orange-safety animate-ping" : "bg-gps-lime"
                        }`} />
                        <span className="text-white font-bold font-space-grotesk">{member.full_name}</span>
                      </div>
                      <span className="text-[8px] text-on-surface-variant/80 select-all">{member.id}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[9px] text-on-surface-variant/90 border-t border-outline-variant/10 pt-2">
                      <div>ELEV: <span className="text-white font-bold">{member.altitude}m</span></div>
                      <div>CELL: <span className={member.battery < 20 ? "text-orange-safety font-bold animate-pulse" : "text-white font-bold"}>{member.battery}%</span></div>
                      <div>VITAL: <span className="text-white font-bold">{member.heartrate} bpm</span></div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Squad Control Operations Panel */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-outline-variant/10 mt-auto">
                <button
                  onClick={() => alert(`[OPERATOR RADIO] Pinging entire squad ${activeTeam.name}...`)}
                  className="py-2.5 bg-gps-lime text-black hover:bg-gps-lime/90 font-mono text-[9px] uppercase tracking-wider font-bold cursor-pointer transition-all shadow-[0_0_12px_rgba(204,255,0,0.15)] flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-xs">radio</span>
                  PING SQUAD
                </button>
                <button
                  onClick={() => alert(`[OPERATOR RADAR] Warning signals dispatched to all squad members.`)}
                  className="py-2.5 border border-orange-safety/50 text-orange-safety hover:bg-orange-safety/10 font-mono text-[9px] uppercase tracking-wider font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-xs">ring_volume</span>
                  WARN SQUAD
                </button>
              </div>

            </div>
          </BracketCard>
        </div>

        {/* Column 3: Focused Radar Screen Plot */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden flex flex-col items-center h-full min-h-[380px]">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/30" />
            
            <div className="w-full flex items-center justify-between font-mono text-[9px] text-on-surface-variant mb-4 border-b border-outline-variant/10 pb-2">
              <span>FOCUSED RADAR SATELLITE PLOT</span>
              <span>GRID: 25KM</span>
            </div>

            {/* Radar aspect circle */}
            <div className="relative w-full max-w-[280px] aspect-square rounded-full border border-outline-variant/20 bg-surface-dim flex items-center justify-center p-2 my-auto">
              
              {/* Concentric grids */}
              <div className="absolute inset-4 rounded-full border border-outline-variant/10 pointer-events-none" />
              <div className="absolute inset-16 rounded-full border border-outline-variant/10 pointer-events-none" />
              <div className="absolute inset-28 rounded-full border border-outline-variant/5 pointer-events-none" />

              {/* Crosshairs */}
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-outline-variant/10 pointer-events-none" />
              <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-outline-variant/10 pointer-events-none" />

              {/* Dynamic SVG connecting lines */}
              {activeTeamMembers.length >= 2 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {activeTeamMembers.map((member, index) => {
                    const nextMember = activeTeamMembers[(index + 1) % activeTeamMembers.length];
                    
                    const x1 = 50 + (member.lng - centerLng) * zoomFactor;
                    const y1 = 50 - (member.lat - centerLat) * zoomFactor;
                    const x2 = 50 + (nextMember.lng - centerLng) * zoomFactor;
                    const y2 = 50 - (nextMember.lat - centerLat) * zoomFactor;

                    return (
                      <line
                        key={`detail-vector-${index}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isTeamSos ? "#FF6600" : "#CCFF00"}
                        strokeWidth="0.8"
                        strokeDasharray="2,2"
                        className="animate-pulse"
                      />
                    );
                  })}
                </svg>
              )}

              {/* Radar sweep beam */}
              <div 
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  transform: `rotate(${radarRotation}deg)`,
                  background: "conic-gradient(from 0deg, rgba(204,255,0,0.1) 0deg, rgba(204,255,0,0) 90deg)",
                  transition: "transform 0.03s linear"
                }}
              />

              {/* Plot only this team's members */}
              {activeTeamMembers.map((c) => {
                const xOffset = 50 + (c.lng - centerLng) * zoomFactor;
                const yOffset = 50 - (c.lat - centerLat) * zoomFactor;
                const isSosMember = c.status === "sos";

                return (
                  <Link
                    key={c.id}
                    href={`/dashboard/tracking/user/${c.id}`}
                    className={`absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 -translate-y-1/2 border cursor-pointer group flex items-center justify-center transition-all hover:scale-125 z-10 ${
                      isSosMember 
                        ? "bg-orange-safety/80 border-white shadow-[0_0_10px_#FF6600] animate-pulse" 
                        : "bg-gps-lime/80 border-black shadow-[0_0_6px_#CCFF00]"
                    }`}
                    style={{ left: `${xOffset}%`, top: `${yOffset}%` }}
                    title={c.full_name}
                  >
                    <span className="absolute top-4 left-1/2 -translate-x-1/2 font-mono text-[7px] bg-black/90 border border-outline-variant/20 text-white px-1 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {c.full_name}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="w-full border-t border-outline-variant/10 pt-4 mt-4 font-mono text-[8px] text-on-surface-variant flex justify-between uppercase">
              <span>SATELLITE POSITION LINK: ACTIVE</span>
              <span>CALIBRATED TO SEMERU CENTER</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
