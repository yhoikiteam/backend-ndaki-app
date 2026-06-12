"use client";

import { useEffect, useState } from "react";

export interface Climber {
  id: string;
  user_id: string;
  full_name: string;
  team_name: string;
  lat: number;
  lng: number;
  altitude: number;
  battery: number;
  heartrate: number;
  status: string;
  last_seen: string;
}

export interface SosAlert {
  id: string;
  user_id: string;
  full_name: string;
  team_name: string;
  latitude: number;
  longitude: number;
  altitude: number;
  message: string;
  status: string;
  created_at: string;
}

export interface ClimberStats {
  total_trip: number;
  total_distance_km: number;
  total_trek_hours: number;
  total_elevation_gain: number;
  avg_pace: number;
  fastest_summit_hours: number;
  longest_hike_km: number;
  estimated_calories: number;
  current_rank: string;
  grade: string;
}

export interface Team {
  id: string;
  code: string;
  name: string;
  peak: string;
  gear_readiness: number;
  status: string;
}

export interface TeamStats {
  centroidLat: number;
  centroidLng: number;
  meanAltitude: number;
  maxSpreadMeters: number;
  memberCount: number;
  status: string;
}

export function useTracking(initialClimberId?: string, initialTeamId?: string) {
  const [loading, setLoading] = useState(true);
  const [isResolving, setIsResolving] = useState(false);
  const [radarRotation, setRadarRotation] = useState(0);
  const [selectedClimber, setSelectedClimber] = useState<Climber | null>(null);
  const [selectedSos, setSelectedSos] = useState<SosAlert | null>(null);

  // New tracking mode state: 'global' | 'team'
  const [trackingMode, setTrackingMode] = useState<"global" | "team">("global");
  // Selected team state
  const [selectedTeamId, setSelectedTeamId] = useState<string>("team-alfa");

  // Default Climbers (Dynamic State)
  const [climbers, setClimbers] = useState<Climber[]>([]);
  // Default SOS Alerts (Dynamic State)
  const [sosAlerts, setSosAlerts] = useState<SosAlert[]>([]);

  // Radar positioning configurations
  const centerLat = -8.0;
  const centerLng = 114.5;
  const zoomFactor = 120; // coordinate scale factor for UI positioning

  // Dynamic Teams Metadata
  const teams: Team[] = [
    {
      id: "team-alfa",
      code: "ESA-441",
      name: "Ekspedisi Semeru Alfa",
      peak: "Mount Semeru",
      gear_readiness: 94,
      status: "tracking"
    },
    {
      id: "team-bravo",
      code: "RTB-009",
      name: "Rescue Team Bravo",
      peak: "Mount Semeru",
      gear_readiness: 100,
      status: "sos"
    },
    {
      id: "team-solo",
      code: "RST-771",
      name: "Ranger Solo Team",
      peak: "Mount Semeru",
      gear_readiness: 88,
      status: "tracking"
    }
  ];

  // Hiker Lifetime / Historical statistics dictionary associated by user_id
  const climberStatsMap: Record<string, ClimberStats> = {
    "usr-03": {
      total_trip: 14,
      total_distance_km: 112.50,
      total_trek_hours: 48,
      total_elevation_gain: 12450,
      avg_pace: 2.34,
      fastest_summit_hours: 6.2,
      longest_hike_km: 18.40,
      estimated_calories: 7312,
      current_rank: "VETERAN MOUNTAINEER",
      grade: "CLASS IV"
    },
    "usr-05": {
      total_trip: 9,
      total_distance_km: 68.20,
      total_trek_hours: 32,
      total_elevation_gain: 7890,
      avg_pace: 2.13,
      fastest_summit_hours: 7.8,
      longest_hike_km: 12.10,
      estimated_calories: 4433,
      current_rank: "EXPERIENCED TRAILBLAZER",
      grade: "CLASS III"
    },
    "usr-09": {
      total_trip: 8,
      total_distance_km: 55.40,
      total_trek_hours: 26,
      total_elevation_gain: 6200,
      avg_pace: 2.13,
      fastest_summit_hours: 8.5,
      longest_hike_km: 10.50,
      estimated_calories: 3601,
      current_rank: "ACTIVE MOUNTAINEER",
      grade: "CLASS III"
    },
    "usr-06": {
      total_trip: 22,
      total_distance_km: 245.80,
      total_trek_hours: 94,
      total_elevation_gain: 21600,
      avg_pace: 2.61,
      fastest_summit_hours: 5.1,
      longest_hike_km: 26.50,
      estimated_calories: 15977,
      current_rank: "ELITE SUMMIT RANGER",
      grade: "CLASS V"
    },
    "usr-07": {
      total_trip: 18,
      total_distance_km: 189.40,
      total_trek_hours: 76,
      total_elevation_gain: 16500,
      avg_pace: 2.49,
      fastest_summit_hours: 5.8,
      longest_hike_km: 22.00,
      estimated_calories: 12311,
      current_rank: "SEARCH & RESCUE LEAD",
      grade: "CLASS IV"
    },
    "usr-08": {
      total_trip: 12,
      total_distance_km: 110.20,
      total_trek_hours: 46,
      total_elevation_gain: 9800,
      avg_pace: 2.39,
      fastest_summit_hours: 6.0,
      longest_hike_km: 15.20,
      estimated_calories: 7163,
      current_rank: "EXPERIENCED RESCUER",
      grade: "CLASS IV"
    }
  };

  // Convert decimal coordinates into DMS (Degrees, Minutes, Seconds) representation
  const formatDMS = (latitude: number, longitude: number) => {
    const toDMS = (val: number, isLongitude: boolean) => {
      const absolute = Math.abs(val);
      const degrees = Math.floor(absolute);
      const minutesNotTruncated = (absolute - degrees) * 60;
      const minutes = Math.floor(minutesNotTruncated);
      const seconds = Math.round((minutesNotTruncated - minutes) * 60);

      let direction = "";
      if (isLongitude) {
        direction = val >= 0 ? "E" : "W";
      } else {
        direction = val >= 0 ? "N" : "S";
      }

      return `${degrees}°${minutes}'${seconds}" ${direction}`;
    };

    return {
      latDMS: toDMS(latitude, false),
      lngDMS: toDMS(longitude, true),
    };
  };

  // Lock target focus: updates state and simulated ping alerts
  const lockRadarTarget = (climber: Climber) => {
    setSelectedClimber(climber);
    console.log(`[RADAR TRACKING] Locked onto node ${climber.id} - GPS: ${climber.lat}, ${climber.lng}`);
  };

  // Initialize data sets on mount
  useEffect(() => {
    const defaultClimbers = [
      {
        id: "CL-109",
        user_id: "usr-03",
        full_name: "Rian Hidayat",
        team_name: "Ekspedisi Semeru Alfa",
        lat: -8.0125,
        lng: 114.5021,
        altitude: 3120,
        battery: 84,
        heartrate: 92,
        status: "tracking",
        last_seen: new Date().toISOString(),
      },
      {
        id: "CL-204",
        user_id: "usr-05",
        full_name: "Larasati Putri",
        team_name: "Ekspedisi Semeru Alfa",
        lat: -8.0130,
        lng: 114.5015,
        altitude: 3115,
        battery: 79,
        heartrate: 88,
        status: "tracking",
        last_seen: new Date().toISOString(),
      },
      {
        id: "CL-445",
        user_id: "usr-09",
        full_name: "Dewi Lestari",
        team_name: "Ekspedisi Semeru Alfa",
        lat: -8.0142,
        lng: 114.5009,
        altitude: 3102,
        battery: 91,
        heartrate: 79,
        status: "tracking",
        last_seen: new Date().toISOString(),
      },
      {
        id: "CL-582",
        user_id: "usr-06",
        full_name: "Farhan Wijaya",
        team_name: "Ranger Solo Team",
        lat: -7.9954,
        lng: 114.4988,
        altitude: 2750,
        battery: 92,
        heartrate: 76,
        status: "tracking",
        last_seen: new Date().toISOString(),
      },
      {
        id: "CL-901",
        user_id: "usr-07",
        full_name: "Bayu Lesmana",
        team_name: "Rescue Team Bravo",
        lat: -8.0210,
        lng: 114.5150,
        altitude: 3450,
        battery: 65,
        heartrate: 105,
        status: "sos",
        last_seen: new Date().toISOString(),
      },
      {
        id: "CL-311",
        user_id: "usr-08",
        full_name: "Hendrik Prasetyo",
        team_name: "Rescue Team Bravo",
        lat: -8.0215,
        lng: 114.5145,
        altitude: 3445,
        battery: 88,
        heartrate: 84,
        status: "tracking",
        last_seen: new Date().toISOString(),
      }
    ];

    const defaultSosAlerts = [
      {
        id: "SOS-701",
        user_id: "usr-07",
        full_name: "Bayu Lesmana",
        team_name: "Rescue Team Bravo",
        latitude: -8.0210,
        longitude: 114.5150,
        altitude: 3450,
        message: "CRITICAL: Hypothermia threat at Camp Kalimati, need warm pack and evacuation",
        status: "active",
        created_at: new Date(Date.now() - 360000).toISOString(),
      }
    ];

    setClimbers(defaultClimbers);
    setSosAlerts(defaultSosAlerts);

    // Dynamic Route Parameters Check
    if (initialClimberId) {
      const match = defaultClimbers.find(
        (c) => c.id.toLowerCase() === initialClimberId.toLowerCase() || c.user_id.toLowerCase() === initialClimberId.toLowerCase()
      );
      if (match) {
        setSelectedClimber(match);
      }
    }

    if (initialTeamId) {
      const matchTeam = teams.find(
        (t) => t.id.toLowerCase() === initialTeamId.toLowerCase() || t.code.toLowerCase() === initialTeamId.toLowerCase()
      );
      if (matchTeam) {
        setSelectedTeamId(matchTeam.id);
        setTrackingMode("team");
      }
    }

    setLoading(false);
  }, [initialClimberId, initialTeamId]);

  // Radar sweep animation interval
  useEffect(() => {
    const sweep = setInterval(() => {
      setRadarRotation((prev) => (prev + 1.5) % 360);
    }, 25);
    return () => clearInterval(sweep);
  }, []);

  // Dynamic live fluctuations for active simulation
  useEffect(() => {
    if (climbers.length === 0) return;

    const liveTelemetryStream = setInterval(() => {
      setClimbers((prev) =>
        prev.map((c) => {
          // Subtle micro coordinates drifting (+/- 0.00005)
          const latDrift = (Math.random() - 0.5) * 0.0001;
          const lngDrift = (Math.random() - 0.5) * 0.0001;
          
          // Heartrate pulse changes (+/- 3 BPM)
          const hrFluctuate = Math.floor((Math.random() - 0.5) * 6);
          const newHr = Math.max(60, Math.min(160, c.heartrate + hrFluctuate));

          // Altitude fluctuations (+/- 1m)
          const altFluctuate = Math.floor((Math.random() - 0.5) * 3);
          const newAlt = Math.max(100, c.altitude + altFluctuate);

          // Battery slowly decreases over time
          const batteryDrop = Math.random() > 0.9 ? 1 : 0;
          const newBattery = Math.max(1, c.battery - batteryDrop);

          const updatedClimber = {
            ...c,
            lat: Number((c.lat + latDrift).toFixed(6)),
            lng: Number((c.lng + lngDrift).toFixed(6)),
            heartrate: newHr,
            altitude: newAlt,
            battery: newBattery,
            last_seen: new Date().toISOString(),
          };

          // Synchronize currently selected climber references
          if (selectedClimber && selectedClimber.id === c.id) {
            setSelectedClimber(updatedClimber);
          }

          return updatedClimber;
        })
      );
    }, 3000); // Trigger micro-telemetry shifts every 3 seconds

    return () => clearInterval(liveTelemetryStream);
  }, [climbers, selectedClimber]);

  // Resolve distress signals
  const handleResolveSos = async (sosId: string) => {
    try {
      setIsResolving(true);
      // Simulate API network latency
      await new Promise((resolve) => setTimeout(resolve, 800));

      setSosAlerts((prev) =>
        prev.map((s) => (s.id === sosId ? { ...s, status: "resolved" } : s))
      );
      
      // Update corresponding climber status
      setClimbers((prev) =>
        prev.map((c) => (c.status === "sos" ? { ...c, status: "tracking" } : c))
      );

      // Clean active selections
      setSelectedSos(null);
    } catch (err) {
      console.error("SOS Resolution error:", err);
    } finally {
      setIsResolving(false);
    }
  };

  // Haversine Distance Calculation (Helper for Spread meters)
  const calculateDistanceMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // in meters
  };

  // Find the selected team object
  const activeTeam = teams.find((t) => t.id === selectedTeamId) || null;

  // Get active team members based on selected team name match
  const activeTeamMembers = activeTeam
    ? climbers.filter((c) => c.team_name === activeTeam.name)
    : [];

  // Calculate dynamic team telemetry stats
  const calculateTeamStats = (): TeamStats | null => {
    if (activeTeamMembers.length === 0) return null;

    const totalMembers = activeTeamMembers.length;
    
    // 1. Centroid
    const sumLat = activeTeamMembers.reduce((sum, m) => sum + m.lat, 0);
    const sumLng = activeTeamMembers.reduce((sum, m) => sum + m.lng, 0);
    const centroidLat = sumLat / totalMembers;
    const centroidLng = sumLng / totalMembers;

    // 2. Mean Altitude
    const sumAlt = activeTeamMembers.reduce((sum, m) => sum + m.altitude, 0);
    const meanAltitude = Math.round(sumAlt / totalMembers);

    // 3. Max Spread (Furthest distance between any two members of the team)
    let maxSpreadMeters = 0;
    if (totalMembers >= 2) {
      for (let i = 0; i < totalMembers; i++) {
        for (let j = i + 1; j < totalMembers; j++) {
          const d = calculateDistanceMeters(
            activeTeamMembers[i].lat,
            activeTeamMembers[i].lng,
            activeTeamMembers[j].lat,
            activeTeamMembers[j].lng
          );
          if (d > maxSpreadMeters) {
            maxSpreadMeters = d;
          }
        }
      }
    }

    // 4. Team Status (If any member has status "sos" or is active in SOS logs)
    const isSos = activeTeamMembers.some(
      (m) => m.status === "sos" || sosAlerts.some((s) => s.user_id === m.user_id && s.status === "active")
    );
    const status = isSos ? "sos" : "tracking";

    return {
      centroidLat,
      centroidLng,
      meanAltitude,
      maxSpreadMeters: Number(maxSpreadMeters.toFixed(1)),
      memberCount: totalMembers,
      status
    };
  };

  const selectedTeamStats = calculateTeamStats();

  const selectedClimberStats = selectedClimber 
    ? climberStatsMap[selectedClimber.user_id] || null 
    : null;

  return {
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
  };
}
