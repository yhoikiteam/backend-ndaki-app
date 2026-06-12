"use client";

import React from "react";
import Link from "next/link";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalTable, TacticalTableRow, TacticalTableCell, TacticalBadge } from "@/src/components/ui/tactical/TacticalTable";
import { TacticalModal } from "@/src/components/ui/tactical/TacticalModal";
import { useTracking } from "@/src/hooks/useTracking";

export default function LiveTrackingSOS() {
  const {
    loading,
    isResolving,
    radarRotation,
    selectedClimber,
    setSelectedClimber,
    selectedSos,
    setSelectedSos,
    climbers,
    sosAlerts,
    centerLat,
    centerLng,
    zoomFactor,
    formatDMS,
    lockRadarTarget,
    handleResolveSos,
    selectedClimberStats,
    // Team Tracking Exports
    trackingMode,
    setTrackingMode,
    selectedTeamId,
    setSelectedTeamId,
    teams,
    activeTeam,
    activeTeamMembers,
    selectedTeamStats,
  } = useTracking();

  // Filter climbers to display in the table based on mode selection
  const displayedClimbers = trackingMode === "team" && activeTeam
    ? activeTeamMembers
    : climbers;

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] font-bold block mb-1">
            Global GPS Telemetry Link
          </span>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white">
            RADAR GPS & SOS RECEIVER
          </h2>
        </div>
        
        {/* SOS Alarm Indicator */}
        {sosAlerts.some(s => s.status === "active") ? (
          <div className="px-5 py-3 bg-orange-safety/10 border border-orange-safety text-orange-safety font-mono font-bold text-xs uppercase tracking-widest flex items-center gap-3 animate-pulse shadow-[0_0_20px_rgba(255,102,0,0.2)]">
            <span className="w-2.5 h-2.5 bg-orange-safety rounded-full animate-ping" />
            [CRITICAL SOS BEACON BROADCASTING]
          </div>
        ) : (
          <div className="px-5 py-3 bg-surface-container border border-outline-variant/30 text-on-surface-variant font-mono font-bold text-xs uppercase tracking-widest flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-gps-lime rounded-full" />
            Personnel Network Standby
          </div>
        )}
      </div>

      {/* Segmented Radar Mode Selector */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-surface-container/40 border border-outline-variant/15 p-4 rounded-sm">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-gps-lime">settings_input_antenna</span>
          <span className="font-mono text-xs text-white font-bold uppercase tracking-wider">SELECT RADAR MONITORING MODE:</span>
        </div>
        <div className="flex border border-outline-variant/30 rounded-sm overflow-hidden p-0.5 bg-surface-dim">
          <button
            onClick={() => setTrackingMode("global")}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${
              trackingMode === "global"
                ? "bg-gps-lime text-black font-bold"
                : "text-on-surface-variant hover:text-white"
            }`}
          >
            Global Radar [ALL]
          </button>
          <button
            onClick={() => setTrackingMode("team")}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${
              trackingMode === "team"
                ? "bg-gps-lime text-black font-bold"
                : "text-on-surface-variant hover:text-white"
            }`}
          >
            Team Link [SQUAD]
          </button>
        </div>
      </div>

      {/* Active Team Sub-Selection Buttons (rendered when Team mode is active) */}
      {trackingMode === "team" && (
        <div className="flex flex-wrap items-center gap-3 bg-surface-container/20 border-x border-b border-outline-variant/15 p-3 rounded-sm -mt-8 pt-4">
          <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider">MONITORED SQUADS:</span>
          {teams.map((t) => {
            const isSelected = selectedTeamId === t.id;
            const isTeamSos = climbers.some(c => c.team_name === t.name && (c.status === "sos" || sosAlerts.some(s => s.user_id === c.user_id && s.status === "active")));

            return (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedTeamId(t.id);
                  // Reset individual climber selection when switching teams
                  setSelectedClimber(null);
                }}
                className={`px-4 py-2 border font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                  isSelected
                    ? isTeamSos
                      ? "bg-orange-safety text-white border-orange-safety font-bold shadow-[0_0_10px_rgba(255,102,0,0.2)]"
                      : "bg-gps-lime text-black border-gps-lime font-bold shadow-[0_0_10px_rgba(204,255,0,0.2)]"
                    : isTeamSos
                      ? "border-orange-safety/50 text-orange-safety hover:bg-orange-safety/10"
                      : "border-outline-variant/40 text-on-surface-variant hover:text-white hover:border-outline-variant/60"
                }`}
              >
                {t.name} [{t.code}]
              </button>
            );
          })}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <BracketCard title="ACTIVE CLIMBERS">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono text-white">
              {loading ? "--" : climbers.length}
            </span>
            <span className="text-[10px] font-mono text-on-surface-variant">TRANSMITTERS</span>
          </div>
        </BracketCard>

        <BracketCard title="SOS ALERTS ACTIVE">
          <div className="flex items-baseline justify-between">
            <span className={`text-3xl font-bold font-mono ${sosAlerts.filter(s => s.status === "active").length > 0 ? "text-orange-safety animate-pulse" : "text-gps-lime"}`}>
              {loading ? "--" : sosAlerts.filter(s => s.status === "active").length}
            </span>
            <span className="text-[10px] font-mono text-on-surface-variant">BEACONS</span>
          </div>
        </BracketCard>

        <BracketCard title={trackingMode === "team" ? "SQUAD MEAN ALTITUDE" : "MEAN ELEVATION"}>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-glacier-blue">
              {loading ? "--" : trackingMode === "team" && selectedTeamStats ? `${selectedTeamStats.meanAltitude} m` : "3,163 m"}
            </span>
            <span className="text-[10px] font-mono text-glacier-blue/75">ALTITUDE</span>
          </div>
        </BracketCard>

        <BracketCard title={trackingMode === "team" ? "SQUAD COHESION" : "GPS SYNC STRENGTH"}>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono text-gps-lime">
              {trackingMode === "team" && selectedTeamStats
                ? selectedTeamStats.maxSpreadMeters > 150 ? "WARN" : "STABLE"
                : "99.9%"}
            </span>
            <span className="text-[10px] font-mono text-gps-lime/75">{trackingMode === "team" ? "SPREAD LINK" : "TELEMETRY"}</span>
          </div>
        </BracketCard>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Radar Map & Table Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden flex flex-col items-center">
            {/* Top border decoration */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/30" />
            
            <div className="w-full flex items-center justify-between font-mono text-[10px] text-on-surface-variant mb-4 border-b border-outline-variant/10 pb-2">
              <span>TACTICAL NAV RADAR // COORDINATE PLOT</span>
              <span>GRID RANGE: 100KM</span>
            </div>

            {/* Futuristic SVG Radar Container */}
            <div className="relative w-full max-w-[420px] aspect-square rounded-full border border-outline-variant/20 bg-surface-dim flex items-center justify-center p-4">
              
              {/* Concentric Circle Grid */}
              <div className="absolute inset-4 rounded-full border border-outline-variant/10 pointer-events-none" />
              <div className="absolute inset-16 rounded-full border border-outline-variant/10 pointer-events-none" />
              <div className="absolute inset-28 rounded-full border border-outline-variant/5 pointer-events-none" />
              <div className="absolute inset-40 rounded-full border border-outline-variant/5 pointer-events-none" />

              {/* Crosshair lines */}
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-outline-variant/10 pointer-events-none" />
              <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-outline-variant/10 pointer-events-none" />

              {/* Compass Labels */}
              <span className="absolute top-2 left-1/2 -translate-x-1/2 font-mono text-[9px] text-on-surface-variant/60 font-bold">N</span>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[9px] text-on-surface-variant/60 font-bold">S</span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-on-surface-variant/60 font-bold">W</span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-on-surface-variant/60 font-bold">E</span>

              {/* Dynamic SVG Tactical Lines connecting team members in Team Mode */}
              {trackingMode === "team" && activeTeamMembers.length >= 2 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {activeTeamMembers.map((member, index) => {
                    const nextMember = activeTeamMembers[(index + 1) % activeTeamMembers.length];
                    
                    const x1 = 50 + (member.lng - centerLng) * zoomFactor;
                    const y1 = 50 - (member.lat - centerLat) * zoomFactor;
                    const x2 = 50 + (nextMember.lng - centerLng) * zoomFactor;
                    const y2 = 50 - (nextMember.lat - centerLat) * zoomFactor;

                    const isTeamSos = activeTeamMembers.some(
                      m => m.status === "sos" || sosAlerts.some(s => s.user_id === m.user_id && s.status === "active")
                    );
                    const strokeColor = isTeamSos ? "#FF6600" : "#CCFF00";

                    return (
                      <line
                        key={`vector-${member.id}-${index}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={strokeColor}
                        strokeWidth="0.6"
                        strokeDasharray="2,2"
                        className="animate-pulse opacity-60"
                      />
                    );
                  })}
                </svg>
              )}

              {/* Rotating Sweep Beam */}
              <div 
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  transform: `rotate(${radarRotation}deg)`,
                  background: "conic-gradient(from 0deg, rgba(204,255,0,0.15) 0deg, rgba(204,255,0,0) 90deg)",
                  transition: "transform 0.03s linear"
                }}
              />

              {/* Climbers plotted on Radar */}
              {climbers.map((c) => {
                const isMemberOfSelectedTeam = activeTeamMembers.some((m) => m.id === c.id);
                
                // Dim down non-members when in team tracking mode
                if (trackingMode === "team" && !isMemberOfSelectedTeam) return null;

                // Calculate display offset from grid center
                const xOffset = 50 + (c.lng - centerLng) * zoomFactor;
                const yOffset = 50 - (c.lat - centerLat) * zoomFactor;

                const isSos = c.status === "sos" || sosAlerts.some(s => s.user_id === c.user_id && s.status === "active");
                const isSelected = selectedClimber?.id === c.id;

                return (
                  <button
                    key={c.id}
                    onClick={() => lockRadarTarget(c)}
                    className={`absolute w-4 h-4 rounded-full -translate-x-1/2 -translate-y-1/2 border cursor-pointer group flex items-center justify-center transition-all hover:scale-125 z-10 ${
                      isSos 
                        ? "bg-orange-safety/80 border-white shadow-[0_0_12px_#FF6600] animate-pulse" 
                        : "bg-gps-lime/80 border-black shadow-[0_0_8px_#CCFF00]"
                    } ${isSelected ? "ring-2 ring-white scale-125 border-dashed" : ""}`}
                    style={{ left: `${xOffset}%`, top: `${yOffset}%` }}
                    title={`${c.full_name} (${c.team_name})`}
                  >
                    {/* Visual target pointer rings if selected */}
                    {isSelected && (
                      <span className="absolute -inset-2.5 rounded-full border border-white/60 animate-ping pointer-events-none" />
                    )}
                    <span className="absolute top-5 left-1/2 -translate-x-1/2 font-mono text-[8px] bg-black/90 border border-outline-variant/20 text-white px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                      {c.full_name} // {c.altitude}m
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Legend Indicators */}
            <div className="w-full grid grid-cols-2 gap-4 mt-6 border-t border-outline-variant/10 pt-4 font-mono text-[10px] text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-gps-lime border border-black shadow-[0_0_6px_#CCFF00]" />
                <span>AUTHORIZED SYSTEM TRACKING</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-safety border border-white shadow-[0_0_8px_#FF6600] animate-pulse" />
                <span>EMERGENCY SOS SIGNAL ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Telemetry Log list */}
          <TacticalTable
            headers={["Transmitter ID", "Full Name", "Elevation", "Power", "Heartrate", "Status", "Telemetry Action"]}
            title={trackingMode === "team" && activeTeam ? `SQUAD PERSONNEL LOG // ${activeTeam.name.toUpperCase()}` : "SYSTEM PERSONNEL METRICS LOG"}
          >
            {displayedClimbers.map((c) => (
              <TacticalTableRow key={c.id} className={selectedClimber?.id === c.id ? "bg-gps-lime/5 border-l-2 border-l-gps-lime" : ""}>
                <TacticalTableCell className="font-bold text-gps-lime select-all">{c.id}</TacticalTableCell>
                <TacticalTableCell className="font-space-grotesk font-bold">{c.full_name}</TacticalTableCell>
                <TacticalTableCell className="font-bold text-white">{c.altitude} m</TacticalTableCell>
                <TacticalTableCell>
                  <span className={`font-bold ${c.battery < 20 ? "text-orange-safety" : "text-gps-lime"}`}>
                    {c.battery}%
                  </span>
                </TacticalTableCell>
                <TacticalTableCell className="font-mono">{c.heartrate} BPM</TacticalTableCell>
                <TacticalTableCell>
                  <TacticalBadge 
                    status={c.status === "sos" ? "failed" : "active"} 
                    label={c.status === "sos" ? "SOS ALERT" : c.status} 
                  />
                </TacticalTableCell>
                <TacticalTableCell>
                  <div className="flex gap-2">
                    <button
                      onClick={() => lockRadarTarget(c)}
                      className={`px-2 py-1 border text-[9px] uppercase tracking-wider font-mono cursor-pointer transition-colors ${
                        selectedClimber?.id === c.id 
                          ? "bg-gps-lime text-black border-gps-lime font-bold" 
                          : "bg-surface-container border-outline-variant/35 text-on-surface-variant hover:text-white"
                      }`}
                    >
                      Track
                    </button>
                    <button
                      onClick={() => setSelectedClimber(c)}
                      className="px-2 py-1 bg-surface-dim border border-outline-variant/20 text-[9px] uppercase tracking-wider font-mono text-on-surface-variant hover:text-white cursor-pointer"
                    >
                      Info
                    </button>
                  </div>
                </TacticalTableCell>
              </TacticalTableRow>
            ))}
          </TacticalTable>
        </div>

        {/* SOS Emergency Center & Hiker / Team Telemetry Statistics HUD */}
        <div className="space-y-6 flex flex-col">
          
          {/* SOS Emergency Center Panel */}
          <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative flex flex-col">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-orange-safety/50" />
            
            <h3 className="text-sm font-mono text-white font-bold uppercase tracking-[0.15em] flex items-center gap-2 border-b border-outline-variant/10 pb-3 mb-4">
              <span className="w-1.5 h-3 bg-orange-safety" />
              SOS ALERTS RECEIVER ({sosAlerts.filter(s => s.status === "active").length})
            </h3>

            {sosAlerts.filter(s => s.status === "active").length > 0 ? (
              <div className="space-y-4 max-h-[200px] overflow-y-auto pr-1">
                {sosAlerts.filter(s => s.status === "active").map((sos) => (
                  <div 
                    key={sos.id}
                    className="p-4 bg-orange-safety/5 border border-orange-safety/30 rounded-sm space-y-4 hover:border-orange-safety transition-all relative overflow-hidden"
                  >
                    {/* Pulsing indicator overlay */}
                    <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-orange-safety animate-pulse m-3 rounded-full" />

                    <div className="font-mono text-[9px] text-orange-safety font-bold uppercase tracking-wider">
                      BEACON CODE: {sos.id}
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white font-space-grotesk">{sos.full_name}</div>
                      <div className="text-[10px] text-on-surface-variant font-mono font-medium">{sos.team_name}</div>
                    </div>

                    <div className="bg-black/40 border border-outline-variant/15 p-2 font-mono text-[10px] text-orange-safety/90 leading-relaxed rounded-sm select-all">
                      {sos.message}
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono text-[9px] text-on-surface-variant border-t border-outline-variant/10 pt-3">
                      <div>LAT: <span className="text-white font-bold">{sos.latitude.toFixed(4)}</span></div>
                      <div>LNG: <span className="text-white font-bold">{sos.longitude.toFixed(4)}</span></div>
                      <div>ALT: <span className="text-white font-bold">{sos.altitude}m</span></div>
                      <div>TIME: <span className="text-white font-bold">
                        {new Date(sos.created_at).toLocaleTimeString("id-ID", { hour12: false })}
                      </span></div>
                    </div>

                    <div className="flex gap-2 border-t border-outline-variant/10 pt-3">
                      <button
                        onClick={() => setSelectedSos(sos)}
                        className="flex-1 py-2 border border-outline-variant/35 text-on-surface-variant hover:text-white font-mono text-[9px] uppercase tracking-widest font-bold cursor-pointer"
                      >
                        Inspect Node
                      </button>
                      <button
                        onClick={() => handleResolveSos(sos.id)}
                        disabled={isResolving}
                        className="flex-1 py-2 bg-orange-safety text-black hover:bg-orange-safety/90 font-mono text-[9px] uppercase tracking-widest font-bold cursor-pointer shadow-[0_0_10px_rgba(255,102,0,0.15)] disabled:opacity-50"
                      >
                        TANDAI SELESAI
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 border border-dashed border-outline-variant/20 rounded-sm">
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/40 mb-2 animate-pulse">radar</span>
                <div className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">
                  NO EMERGENCY SIGNALS BROADCASTING
                </div>
              </div>
            )}
          </div>

          {/* Combined HUD Console: Team HUD or Climber HUD based on active Mode */}
          {trackingMode === "team" && !selectedClimber ? (
            /* ==================== TEAM TELEMETRY HUD ==================== */
            <div className="flex-1 bg-surface-container/60 border border-outline-variant/15 p-6 relative flex flex-col min-h-[480px]">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/40" />
              
              {activeTeam && selectedTeamStats ? (
                <div className="flex flex-col h-full flex-1">
                  {/* HUD Header */}
                  <div className="border-b border-outline-variant/10 pb-4 mb-4">
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-mono border px-2 py-0.5 uppercase tracking-widest font-bold ${
                        selectedTeamStats.status === "sos" 
                          ? "bg-orange-safety/10 text-orange-safety border-orange-safety/30" 
                          : "bg-gps-lime/10 text-gps-lime border-gps-lime/30"
                      }`}>
                        SQUAD COHESION MONITOR
                      </span>
                      <span className="text-[9px] font-mono text-on-surface-variant select-all">
                        CODE: {activeTeam.code}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-space-grotesk text-white mt-2 select-all">
                      {activeTeam.name}
                    </h3>
                    <p className="text-[10px] font-mono text-on-surface-variant/80 uppercase">
                      MONITORING FIELD: {activeTeam.peak}
                    </p>
                  </div>

                  <div className="space-y-5 flex-1">
                    {/* Team Centroid Coordinates */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-mono text-gps-lime font-bold uppercase tracking-widest">
                        // SQUAD CENTROID POSITION
                      </h4>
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

                    {/* Squad Separation Distance Spread */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-gps-lime font-bold uppercase tracking-widest">// MAX MEMBER SQUAD SPREAD</span>
                        <span className={`font-bold select-all ${selectedTeamStats.maxSpreadMeters > 150 ? "text-orange-safety" : "text-white"}`}>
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
                          <span className="absolute right-2 font-mono text-[7px] text-white/40 uppercase font-bold">WARNING LIMIT: 150m</span>
                        </div>

                        {selectedTeamStats.maxSpreadMeters > 150 ? (
                          <div className="px-2.5 py-1.5 bg-orange-safety/10 border border-orange-safety/30 text-orange-safety font-mono text-[9px] uppercase tracking-wide flex items-center gap-2 animate-pulse rounded-sm">
                            <span className="w-1.5 h-1.5 bg-orange-safety rounded-full" />
                            ALERT: SQUAD SPREAD LIMIT EXCEEDED. MEMBERS OUT OF VISUAL SIGHT.
                          </div>
                        ) : (
                          <div className="px-2.5 py-1.5 bg-gps-lime/10 border border-gps-lime/30 text-gps-lime font-mono text-[9px] uppercase tracking-wide flex items-center gap-2 rounded-sm">
                            <span className="w-1.5 h-1.5 bg-gps-lime rounded-full" />
                            OK: UNIT COHESION AND LINE-OF-SIGHT MAINTAINED.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Squad Average Elevation Meter */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-gps-lime font-bold uppercase tracking-widest">// SQUAD MEAN ALTITUDE</span>
                        <span className="text-white font-bold select-all">{selectedTeamStats.meanAltitude} MDPL</span>
                      </div>
                      <div className="p-3 bg-black/30 border border-outline-variant/15 rounded-sm">
                        <div className="relative w-full h-4 bg-surface-dim border border-outline-variant/20 rounded-sm overflow-hidden flex items-center">
                          <div 
                            className="h-full bg-gradient-to-r from-gps-lime/30 to-gps-lime transition-all duration-1000 ease-out"
                            style={{ width: `${Math.min(100, (selectedTeamStats.meanAltitude / 3676) * 100)}%` }}
                          />
                          <span className="absolute right-2 font-mono text-[8px] text-white/50 uppercase font-bold">SUMMIT: 3676m</span>
                        </div>
                      </div>
                    </div>

                    {/* Team Members List */}
                    <div className="space-y-2 border-t border-outline-variant/10 pt-4">
                      <h4 className="text-[10px] font-mono text-glacier-blue font-bold uppercase tracking-widest">
                        // SQUAD MEMBERS METRICS
                      </h4>
                      <div className="space-y-2">
                        {activeTeamMembers.map((member) => (
                          <div 
                            key={member.id} 
                            onClick={() => setSelectedClimber(member)}
                            className="p-2.5 bg-black/30 border border-outline-variant/15 hover:border-gps-lime hover:bg-gps-lime/5 transition-all cursor-pointer rounded-sm flex items-center justify-between font-mono text-[10px]"
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                member.status === "sos" ? "bg-orange-safety animate-ping" : "bg-gps-lime"
                              }`} />
                              <span className="text-white font-bold font-space-grotesk">{member.full_name}</span>
                            </div>
                            <div className="flex items-center gap-3 text-on-surface-variant">
                              <span>{member.altitude}m</span>
                              <span>P: <span className={member.battery < 20 ? "text-orange-safety" : "text-white"}>{member.battery}%</span></span>
                              <span>H: <span className="text-white">{member.heartrate} bpm</span></span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Team Actions Panel */}
                  <div className="grid grid-cols-2 gap-3 mt-6 border-t border-outline-variant/10 pt-4">
                    <button
                      onClick={() => alert(`[PROTOCOL ACTION] Pinging all ${selectedTeamStats.memberCount} members of ${activeTeam.name} over Radio Link...`)}
                      className="py-2.5 bg-gps-lime text-black hover:bg-gps-lime/90 font-mono text-[10px] uppercase tracking-wider font-bold cursor-pointer transition-all shadow-[0_0_12px_rgba(204,255,0,0.15)] flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-xs">rss_feed</span>
                      PING ENTIRE TEAM
                    </button>
                    <button
                      onClick={() => alert(`[PROTOCOL ACTION] Broadcasting coordinates warning (Centroid: ${selectedTeamStats.centroidLat.toFixed(4)}, ${selectedTeamStats.centroidLng.toFixed(4)}) to Basecamp Teams.`)}
                      className="py-2.5 border border-orange-safety/50 text-orange-safety hover:bg-orange-safety/10 font-mono text-[10px] uppercase tracking-wider font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-xs">notification_important</span>
                      DISPATCH WARNING
                    </button>
                  </div>

                  {/* Detailed Squad Panel Shortcut */}
                  <Link
                    href={`/dashboard/tracking/team/${selectedTeamId}`}
                    className="py-2 bg-surface-container-high hover:bg-surface-container-high/80 text-white border border-outline-variant/30 text-center font-mono text-[10px] uppercase tracking-widest font-bold block rounded-sm mt-3"
                  >
                    OPEN FULL SQUAD PANEL
                  </Link>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-outline-variant/20 rounded-sm">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/30 mb-3 animate-pulse">groups</span>
                  <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">
                    SELECT ACTIVE SQUAD
                  </div>
                </div>
              )}
            </div>
          ) : selectedClimber ? (
            /* ==================== CLIMBER INDIVIDUAL TELEMETRY HUD ==================== */
            <div className="flex-1 bg-surface-container/60 border border-outline-variant/15 p-6 relative flex flex-col min-h-[480px]">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/40" />
              
              <div className="flex flex-col h-full flex-1">
                {/* HUD Header */}
                <div className="border-b border-outline-variant/10 pb-4 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono bg-gps-lime/10 text-gps-lime border border-gps-lime/30 px-2 py-0.5 uppercase tracking-widest font-bold">
                      GPS SIGNAL LOCKED
                    </span>
                    <div className="flex items-center gap-2">
                      {trackingMode === "team" && (
                        <button 
                          onClick={() => setSelectedClimber(null)}
                          className="text-[8px] font-mono text-gps-lime hover:underline uppercase mr-2"
                        >
                          [Back to Team HUD]
                        </button>
                      )}
                      <span className="text-[9px] font-mono text-on-surface-variant select-all">
                        ID: {selectedClimber.id}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold font-space-grotesk text-white mt-2 select-all">
                    {selectedClimber.full_name}
                  </h3>
                  <p className="text-[10px] font-mono text-on-surface-variant/80 uppercase">
                    {selectedClimber.team_name}
                  </p>
                </div>

                {/* Grid Content: Telemetry Specs & Hiker Stats */}
                <div className="space-y-5 flex-1">
                  
                  {/* Real-time GPS Coordinates */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-mono text-gps-lime font-bold uppercase tracking-widest">
                      // TARGET GPS COORDINATES
                    </h4>
                    <div className="p-3 bg-black/40 border border-outline-variant/15 rounded-sm grid grid-cols-2 gap-4 font-mono text-xs select-all">
                      <div>
                        <span className="text-[8px] block text-on-surface-variant/60 uppercase">DECIMAL LATITUDE:</span>
                        <span className="text-white font-bold">{selectedClimber.lat.toFixed(6)}°</span>
                      </div>
                      <div>
                        <span className="text-[8px] block text-on-surface-variant/60 uppercase">DECIMAL LONGITUDE:</span>
                        <span className="text-white font-bold">{selectedClimber.lng.toFixed(6)}°</span>
                      </div>
                      <div className="col-span-2 border-t border-outline-variant/10 pt-2 mt-1">
                        <span className="text-[8px] block text-on-surface-variant/60 uppercase">GPS DMS POSITION:</span>
                        <span className="text-glacier-blue font-bold tracking-wide">
                          {formatDMS(selectedClimber.lat, selectedClimber.lng).latDMS} / {formatDMS(selectedClimber.lat, selectedClimber.lng).lngDMS}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Elevation Profile Visual Meter */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-gps-lime font-bold uppercase tracking-widest">// ELEVATION MDPL PROFILE</span>
                      <span className="text-white font-bold select-all">{selectedClimber.altitude} MDPL</span>
                    </div>
                    
                    <div className="p-3 bg-black/30 border border-outline-variant/15 rounded-sm space-y-3">
                      <div className="relative w-full h-4 bg-surface-dim border border-outline-variant/20 rounded-sm overflow-hidden flex items-center">
                        <div 
                          className="h-full bg-gradient-to-r from-gps-lime/30 to-gps-lime shadow-[0_0_10px_rgba(204,255,0,0.4)] transition-all duration-1000 ease-out"
                          style={{ width: `${Math.min(100, (selectedClimber.altitude / 3676) * 100)}%` }}
                        />
                        <span className="absolute right-2 font-mono text-[8px] text-white/50 uppercase font-bold">SEMERU PEAK (3676m)</span>
                      </div>
                      <div className="flex justify-between font-mono text-[8px] text-on-surface-variant">
                        <span>BASE: 0m</span>
                        <span>TARGET AT {( ((selectedClimber.altitude / 3676) * 100).toFixed(0) )}% OF SUMMIT HEIGHT</span>
                      </div>
                    </div>
                  </div>

                  {/* Health Telemetry Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    
                    {/* Heart Rate Monitor with pulsing animation */}
                    <div className="p-3 bg-black/30 border border-outline-variant/15 rounded-sm flex items-center gap-3">
                      <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-orange-safety/10 text-orange-safety">
                        <span className="material-symbols-outlined text-lg animate-pulse" style={{ animationDuration: `${60 / selectedClimber.heartrate}s` }}>
                          favorite
                        </span>
                      </div>
                      <div>
                        <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">HEART RATE:</span>
                        <span className="text-sm font-bold font-mono text-white select-all">{selectedClimber.heartrate} <span className="text-[9px] text-on-surface-variant/80 font-normal">BPM</span></span>
                      </div>
                    </div>

                    {/* Battery telemetry */}
                    <div className="p-3 bg-black/30 border border-outline-variant/15 rounded-sm flex items-center gap-3">
                      <div className={`relative flex items-center justify-center w-8 h-8 rounded-full ${selectedClimber.battery < 20 ? "bg-orange-safety/10 text-orange-safety animate-pulse" : "bg-gps-lime/10 text-gps-lime"}`}>
                        <span className="material-symbols-outlined text-lg">
                          {selectedClimber.battery < 20 ? "battery_very_low" : "battery_5_bar"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[8px] font-mono block text-on-surface-variant/60 uppercase">BATTERY:</span>
                        <span className={`text-sm font-bold font-mono select-all ${selectedClimber.battery < 20 ? "text-orange-safety" : "text-white"}`}>
                          {selectedClimber.battery}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Historical Hiking Performance Statistics */}
                  {selectedClimberStats && (
                    <div className="space-y-3 border-t border-outline-variant/10 pt-3">
                      <h4 className="text-[10px] font-mono text-glacier-blue font-bold uppercase tracking-widest">
                        // LIFETIME HIKER PERFORMANCE STATS
                      </h4>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="p-2 bg-surface-dim/40 border border-outline-variant/10 rounded-sm text-center">
                          <span className="text-[7px] font-mono block text-on-surface-variant/60 uppercase">TOTAL HIKES:</span>
                          <span className="text-xs font-bold font-mono text-white">{selectedClimberStats.total_trip}</span>
                        </div>
                        <div className="p-2 bg-surface-dim/40 border border-outline-variant/10 rounded-sm text-center">
                          <span className="text-[7px] font-mono block text-on-surface-variant/60 uppercase">TREK DISTANCE:</span>
                          <span className="text-xs font-bold font-mono text-white">{selectedClimberStats.total_distance_km} <span className="text-[8px] text-on-surface-variant font-normal">km</span></span>
                        </div>
                        <div className="p-2 bg-surface-dim/40 border border-outline-variant/10 rounded-sm text-center">
                          <span className="text-[7px] font-mono block text-on-surface-variant/60 uppercase">TREK HOURS:</span>
                          <span className="text-xs font-bold font-mono text-white">{selectedClimberStats.total_trek_hours} <span className="text-[8px] text-on-surface-variant font-normal">hrs</span></span>
                        </div>
                        <div className="p-2 bg-surface-dim/40 border border-outline-variant/10 rounded-sm text-center">
                          <span className="text-[7px] font-mono block text-on-surface-variant/60 uppercase">VERT GAIN:</span>
                          <span className="text-xs font-bold font-mono text-white">{selectedClimberStats.total_elevation_gain} <span className="text-[8px] text-on-surface-variant font-normal">m</span></span>
                        </div>
                        <div className="p-2 bg-surface-dim/40 border border-outline-variant/10 rounded-sm text-center">
                          <span className="text-[7px] font-mono block text-on-surface-variant/60 uppercase">AVG PACE:</span>
                          <span className="text-xs font-bold font-mono text-white">{selectedClimberStats.avg_pace} <span className="text-[8px] text-on-surface-variant font-normal">km/h</span></span>
                        </div>
                        <div className="p-2 bg-surface-dim/40 border border-outline-variant/10 rounded-sm text-center">
                          <span className="text-[7px] font-mono block text-on-surface-variant/60 uppercase">CALORIES:</span>
                          <span className="text-xs font-bold font-mono text-white">{selectedClimberStats.estimated_calories} <span className="text-[8px] text-on-surface-variant font-normal">kcal</span></span>
                        </div>
                      </div>

                      {/* Hiker Level and Certification Credentials */}
                      <div className="p-2 bg-surface-container-high/80 border border-outline-variant/15 rounded-sm flex flex-col justify-between sm:flex-row gap-2 font-mono text-[9px] uppercase">
                        <div>
                          <span className="text-on-surface-variant/60 block">CERTIFIED LEVEL:</span>
                          <span className="text-gps-lime font-bold select-all">{selectedClimberStats.current_rank}</span>
                        </div>
                        <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-outline-variant/10 pt-2 sm:pt-0 sm:pl-3">
                          <span className="text-on-surface-variant/60 block">DIFFICULTY GRADE:</span>
                          <span className="text-glacier-blue font-bold select-all">{selectedClimberStats.grade}</span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* HUD Control Operations (Symmetric bottom alignment) */}
                <div className="grid grid-cols-2 gap-3 mt-6 border-t border-outline-variant/10 pt-4">
                  <button
                    onClick={() => lockRadarTarget(selectedClimber)}
                    className="py-2.5 bg-gps-lime text-black hover:bg-gps-lime/90 font-mono text-[10px] uppercase tracking-wider font-bold cursor-pointer transition-all shadow-[0_0_12px_rgba(204,255,0,0.15)] flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-xs">radar</span>
                    LOCK FOCUS
                  </button>
                  <button
                    onClick={() => {
                      alert(`[PROTOCOL ACTION] Dispatching warning coordinates to ${selectedClimber.full_name} (${formatDMS(selectedClimber.lat, selectedClimber.lng).latDMS})`);
                    }}
                    className="py-2.5 border border-orange-safety/50 text-orange-safety hover:bg-orange-safety/10 font-mono text-[10px] uppercase tracking-wider font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-xs">warning</span>
                    PING WARNING
                  </button>
                </div>

                {/* Detailed HUD Panel Shortcut */}
                <Link
                  href={`/dashboard/tracking/user/${selectedClimber.id}`}
                  className="py-2 bg-surface-container-high hover:bg-surface-container-high/80 text-white border border-outline-variant/30 text-center font-mono text-[10px] uppercase tracking-widest font-bold block rounded-sm mt-3"
                >
                  OPEN FULL HUD PANEL
                </Link>
              </div>
            </div>
          ) : (
            /* ==================== STANDBY STATE HUD ==================== */
            <div className="flex-1 bg-surface-container/60 border border-outline-variant/15 p-6 relative flex flex-col min-h-[480px]">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/40" />
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-outline-variant/20 rounded-sm">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/30 mb-3 animate-pulse">settings_remote</span>
                <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">
                  {trackingMode === "team" ? "SELECT TRACKING SQUAD" : "TACTICAL TELEMETRY DEPLOYED"}
                </div>
                <p className="text-[9px] font-mono text-on-surface-variant/60 mt-1 uppercase max-w-[220px] leading-relaxed">
                  {trackingMode === "team"
                    ? "Select an active squad from the bar above to monitor live squad centroids, altimetric spreads, and unit cohesion parameters."
                    : "Select any active climber on the radar plot or personnel table to intercept live telemetry and performance stats."}
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Climber Info Modal */}
      <TacticalModal
        isOpen={selectedClimber !== null && !selectedClimberStats} // show generic details if stats is not queried
        onClose={() => setSelectedClimber(null)}
        title="CLIMBER TELEMETRY DETAILS"
        subtitle={`Session ID: ${selectedClimber?.id}`}
        maxWidth="md"
      >
        {selectedClimber && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 font-mono text-xs text-on-surface-variant">
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Personnel Name:</span>
                <span className="text-white font-bold font-space-grotesk text-sm select-all">{selectedClimber.full_name}</span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Team Designation:</span>
                <span className="text-white font-bold uppercase select-all">{selectedClimber.team_name}</span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">GPS Latitude:</span>
                <span className="text-white font-bold select-all">{selectedClimber.lat.toFixed(5)}° S</span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">GPS Longitude:</span>
                <span className="text-white font-bold select-all">{selectedClimber.lng.toFixed(5)}° E</span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Battery Strength:</span>
                <span className={`font-bold select-all ${selectedClimber.battery < 20 ? "text-orange-safety animate-pulse" : "text-gps-lime"}`}>
                  {selectedClimber.battery}%
                </span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Heartrate Pulse:</span>
                <span className="text-white font-bold select-all">{selectedClimber.heartrate} BPM</span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-outline-variant/15">
              <button
                type="button"
                onClick={() => setSelectedClimber(null)}
                className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Close Logs
              </button>
            </div>
          </div>
        )}
      </TacticalModal>

      {/* SOS Info Modal */}
      <TacticalModal
        isOpen={selectedSos !== null}
        onClose={() => setSelectedSos(null)}
        title="EMERGENCY SOS BEACON INSPECT"
        subtitle={`Incident: ${selectedSos?.id}`}
        maxWidth="md"
      >
        {selectedSos && (
          <div className="space-y-6">
            <div className="bg-orange-safety/5 border border-orange-safety/20 p-4 font-mono text-xs text-on-surface-variant space-y-3">
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Distressed Personnel:</span>
                <span className="text-white font-bold font-space-grotesk text-sm select-all">{selectedSos.full_name}</span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Emergency Coordinates:</span>
                <span className="text-white font-bold select-all">
                  LAT: {selectedSos.latitude.toFixed(6)} | LNG: {selectedSos.longitude.toFixed(6)}
                </span>
              </div>
              <div>
                <span className="text-[9px] block text-on-surface-variant/60 uppercase">Distress Message Broadcasted:</span>
                <div className="bg-black/60 border border-outline-variant/20 p-3 mt-1.5 font-mono text-xs text-orange-safety select-all leading-relaxed rounded-sm">
                  {selectedSos.message}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/15">
              <button
                type="button"
                onClick={() => setSelectedSos(null)}
                className="px-5 py-3 border border-outline-variant/35 text-on-surface-variant hover:text-white font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Cancel Inspection
              </button>
              <button
                type="button"
                onClick={() => handleResolveSos(selectedSos.id)}
                disabled={isResolving}
                className="px-5 py-3 bg-orange-safety text-black hover:bg-orange-safety/90 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                Resolve distress signal
              </button>
            </div>
          </div>
        )}
      </TacticalModal>
    </div>
  );
}
