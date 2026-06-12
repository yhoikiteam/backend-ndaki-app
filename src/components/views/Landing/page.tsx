import Link from "next/link";
import Navbar from "./Navbar/Navbar";
import Footer from "./Footer/Footer";

const LandingView = () => {
  return (
    <>
      {/* 1. Tactical Navbar */}
      <Navbar />

      <main className="container pt-20 mx-auto">
        {/* 2. Hero Section */}
        <section className="relative flex flex-col items-center justify-center min-h-screen py-12 overflow-hidden px-margin-mobile md:px-margin-desktop md:py-20">
          <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vw] bg-[radial-gradient(circle,_rgba(204,255,0,0.1)_0%,_transparent_70%)]"></div>
          </div>
          <div className="z-10 grid items-center w-full gap-12 md:grid-cols-2">
            <div className="space-y-8 text-left">
              <div className="inline-block px-3 py-1 border border-outline font-data-mono text-label-caps text-gps-lime bg-primary-container/30">
                SYSTEM STATUS: ACTIVE
              </div>
              <h1 className="font-headline-lg text-4xl sm:text-5xl md:text-[64px] leading-tight text-on-surface">
                Pendakian Lebih Aman, <br />
                <span className="text-primary">Bahkan Saat Offline</span>
              </h1>
              <p className="max-w-lg text-body-lg text-on-surface-variant">
                Sistem operasi penjelajahan misi-kritis. Navigasi presisi,
                deteksi bahaya AI, dan koordinasi tim tanpa sinyal seluler.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/register"
                  className="flex items-center gap-2 px-8 py-4 font-bold transition-transform bg-gps-lime text-background font-data-mono text-label-caps glow-lime hover:scale-105"
                >
                  <span className="material-symbols-outlined">
                    rocket_launch
                  </span>{" "}
                  MULAI EKSPEDISI
                </Link>
                <Link
                  href="#features"
                  className="px-8 py-4 font-bold transition-colors border border-outline font-data-mono text-label-caps hover:bg-surface-variant"
                >
                  PELAJARI PROTOKOL
                </Link>
              </div>
            </div>
            <div className="relative flex justify-center group">
              <div className="relative z-10 mx-auto w-full max-w-[360px] md:max-w-[400px] border-[12px] border-surface-container-high rounded-[3rem] overflow-hidden shadow-2xl">
                <img
                  alt="Tactical UI Preview"
                  className="w-full h-auto"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBuvF74043qsEp9RNYIMARA43orMsUKJrMLXc5yaIwqr3PigLulf3e9qina3giWNmGfzoO-22SN-XhYMNcHzhlKyOLKI8FvyYzv0Aeauo1Pxj_4THbFjimR43up0zZMIzv38oS8d1mxxypDKigV7MLcB9p7hKEhoTR-sTNCY8dK2-f3UK-bISruzVe7zEn87y-L86eyANWIc_R3acvacj2AnNAIW1WjgTZwhBa1fzwnG5knRTunIliygNSolYX0wNIQUHmM1ByhyLE"
                />
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[90%] bg-orange-safety/90 p-4 rounded border border-white/20 backdrop-blur-md animate-pulse">
                  <div className="flex items-center gap-3">
                    <span className="text-white material-symbols-outlined">
                      warning
                    </span>
                    <div>
                      <p className="font-data-mono text-[10px] text-white/80 uppercase">
                        AI WARNING
                      </p>
                      <p className="text-sm font-bold text-white font-headline-md">
                        Unstable Terrain Predicted
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-10 -right-10 hidden lg:block font-data-mono text-[10px] text-primary/40 space-y-2">
                <p>LAT: -7.2504</p>
                <p>LNG: 107.4197</p>
                <p>ALT: 2,400M</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Trust/Stats */}
        <section className="py-12 border-y border-outline-variant bg-surface-container-low px-margin-mobile md:px-margin-desktop">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="space-y-1">
              <p className="font-data-mono text-label-caps text-on-surface-variant">
                UPTIME RECORD
              </p>
              <h3 className="text-xl font-headline-md text-primary sm:text-2xl md:text-3xl">
                99.9% OFFLINE
              </h3>
            </div>
            <div className="space-y-1">
              <p className="font-data-mono text-label-caps text-on-surface-variant">
                ACTIVE MOUNTAINS
              </p>
              <h3 className="text-xl font-headline-md text-primary sm:text-2xl md:text-3xl">
                120+ PEAKS
              </h3>
            </div>
            <div className="space-y-1">
              <p className="font-data-mono text-label-caps text-on-surface-variant">
                SAFETY ALERTS SENT
              </p>
              <h3 className="text-xl font-headline-md text-primary sm:text-2xl md:text-3xl">
                1.2M DETECTIONS
              </h3>
            </div>
            <div className="space-y-1">
              <p className="font-data-mono text-label-caps text-on-surface-variant">
                ACCURACY RADIUS
              </p>
              <h3 className="text-xl font-headline-md text-primary sm:text-2xl md:text-3xl">
                &lt; 3 METERS
              </h3>
            </div>
          </div>
        </section>

        {/* 4. Problem */}
        <section
          id="features"
          className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop bg-surface"
        >
          <div className="max-w-4xl mx-auto mb-16 text-center">
            <h2 className="mb-4 text-3xl tracking-tighter uppercase font-headline-lg sm:text-4xl md:text-headline-lg">
              VULNERABILITIES DETECTED
            </h2>
            <p className="text-on-surface-variant font-data-mono">
              Traditional navigation fails where wilderness begins.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            <div className="relative p-8 border-l-2 bg-surface-container-high border-orange-safety bracket-corner">
              <span className="mb-4 text-4xl material-symbols-outlined text-orange-safety">
                signal_cellular_connected_no_internet_0_bar
              </span>
              <h4 className="mb-2 font-headline-md">SIGNAL BLACKOUT</h4>
              <p className="text-sm text-on-surface-variant">
                Most apps render useless maps and lose tracking capabilities the
                moment cellular towers vanish.
              </p>
            </div>
            <div className="relative p-8 border-l-2 bg-surface-container-high border-orange-safety bracket-corner">
              <span className="mb-4 text-4xl material-symbols-outlined text-orange-safety">
                person_search
              </span>
              <h4 className="mb-2 font-headline-md">TEAM DISPERSION</h4>
              <p className="text-sm text-on-surface-variant">
                Visual contact is fragile. Losing line-of-sight in thick fog or
                dense forest leads to critical mission failure.
              </p>
            </div>
            <div className="relative p-8 border-l-2 bg-surface-container-high border-orange-safety bracket-corner">
              <span className="mb-4 text-4xl material-symbols-outlined text-orange-safety">
                map
              </span>
              <h4 className="mb-2 font-headline-md">TERRAIN ILLITERACY</h4>
              <p className="text-sm text-on-surface-variant">
                Static maps don't account for real-time changes in slope
                stability or rapidly shifting weather patterns.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Solution (System Flow) */}
        <section className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop bg-primary-container/10 border-y border-outline-variant">
          <div className="flex flex-col items-center gap-12 md:flex-row">
            <div className="flex-1 w-full">
              <img
                alt="End-to-End Hiking System"
                className="w-full h-auto transition-all duration-700 border rounded-lg shadow-2xl border-outline-variant grayscale hover:grayscale-0"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcbJ87XPFSfejMxe-nguLjruBZja01cnAlV6-KovkMBpFKbDwIyWK-LplThFpy0iAqE7PxlFitSN9QFe11FY5_0BuCmFT2zIYtwSpW-F0RlhT7qYHs7cPfQ0kZpuCvIqFKC1dznkFcX7zNwKwNGa5symUVYDpHCbkuTx10LY9LaLcMgJNg-dsEVAg_R6g0s9Wys5LJsk-NCksnxCZWlzOWtrU3yY194rXy7DBHAmO0Nraaza8JkWMzQJpBdjnkuRwgTyrgfb-kUwM"
              />
            </div>
            <div className="flex-1 space-y-8">
              <h2 className="text-3xl uppercase font-headline-lg sm:text-4xl md:text-headline-lg text-primary">
                THE END-TO-END OPERATING SYSTEM
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 border bg-surface-container border-primary text-primary font-data-mono">
                    01
                  </div>
                  <div>
                    <h5 className="text-lg font-headline-md">
                      STRATEGIC PLANNING
                    </h5>
                    <p className="text-sm text-on-surface-variant">
                      Pre-trip logistics, gear checklists, and mountain-specific
                      risk assessments.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 border bg-surface-container border-primary text-primary font-data-mono">
                    02
                  </div>
                  <div>
                    <h5 className="text-lg font-headline-md">
                      PRECISION NAVIGATION
                    </h5>
                    <p className="text-sm text-on-surface-variant">
                      Vector-based offline topo maps with 1-meter contour
                      precision.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 border bg-surface-container border-primary text-primary font-data-mono">
                    03
                  </div>
                  <div>
                    <h5 className="text-lg font-headline-md">AI MONITORING</h5>
                    <p className="text-sm text-on-surface-variant">
                      Edge AI constantly calculates your deviation from the safe
                      corridor.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Tactical Capabilities Grid */}
        <section
          id="offline-map"
          className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop bg-surface-dim"
        >
          <h2 className="mb-16 text-3xl tracking-widest text-center uppercase font-headline-lg sm:text-4xl md:text-headline-lg">
            Tactical Capabilities
          </h2>
          <div className="grid grid-cols-1 gap-6 mx-auto md:grid-cols-3 max-w-7xl">
            {/* 1. Offline Maps */}
            <div className="bg-surface-container-high border border-outline-variant p-8 group hover:border-glacier-blue transition-colors relative overflow-hidden h-[320px] flex flex-col justify-between">
              <div className="z-10">
                <div className="flex items-start justify-between mb-6">
                  <span className="text-4xl material-symbols-outlined text-glacier-blue">
                    map
                  </span>
                  <span className="font-data-mono text-[10px] text-on-surface-variant opacity-50">
                    SYS_NAV_01
                  </span>
                </div>
                <h4 className="mb-2 font-headline-md text-on-surface">
                  Offline Maps
                </h4>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  Download mountain maps for internet-free navigation. 1:1000
                  scale precision with locally cached vector data.
                </p>
              </div>
              <div className="absolute transition-opacity -bottom-10 -right-10 opacity-5 group-hover:opacity-10">
                <span className="material-symbols-outlined text-[160px]">
                  explore
                </span>
              </div>
            </div>
            {/* 2. GPS Tracking */}
            <div className="bg-surface-container-high border border-outline-variant p-8 group hover:border-gps-lime transition-colors relative overflow-hidden h-[320px] flex flex-col justify-between">
              <div className="z-10">
                <div className="flex items-start justify-between mb-6">
                  <span className="text-4xl material-symbols-outlined text-gps-lime">
                    location_searching
                  </span>
                  <span className="font-data-mono text-[10px] text-on-surface-variant opacity-50">
                    SYS_GPS_02
                  </span>
                </div>
                <h4 className="mb-2 font-headline-md text-on-surface">
                  GPS Tracking
                </h4>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  High-precision, battery-optimized tracking. Proprietary
                  "Stealth-Sync" algorithms extend runtime on long expeditions.
                </p>
              </div>
              <div className="absolute transition-opacity -bottom-10 -right-10 opacity-5 group-hover:opacity-10">
                <span className="material-symbols-outlined text-[160px]">
                  near_me
                </span>
              </div>
            </div>
            {/* 3. Team Tracking */}
            <div className="bg-surface-container-high border border-outline-variant p-8 group hover:border-glacier-blue transition-colors relative overflow-hidden h-[320px] flex flex-col justify-between">
              <div className="z-10">
                <div className="flex items-start justify-between mb-6">
                  <span className="text-4xl material-symbols-outlined text-glacier-blue">
                    groups
                  </span>
                  <span className="font-data-mono text-[10px] text-on-surface-variant opacity-50">
                    SYS_COM_03
                  </span>
                </div>
                <h4 className="mb-2 font-headline-md text-on-surface">
                  Team Tracking
                </h4>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  Real-time position monitoring of all team members. Stay
                  connected even in low-visibility environments.
                </p>
              </div>
              <div className="absolute transition-opacity -bottom-10 -right-10 opacity-5 group-hover:opacity-10">
                <span className="material-symbols-outlined text-[160px]">
                  share_location
                </span>
              </div>
            </div>
            {/* Row 2: Centered 2 columns on desktop */}
            <div className="grid grid-cols-1 gap-6 md:col-start-1 md:col-span-3 md:grid-cols-2 md:w-2/3 md:mx-auto">
              {/* 4. AI Safety */}
              <div className="bg-surface-container-high border border-outline-variant p-8 group hover:border-orange-safety transition-colors relative overflow-hidden h-[320px] flex flex-col justify-between">
                <div className="z-10">
                  <div className="flex items-start justify-between mb-6">
                    <span className="text-4xl material-symbols-outlined text-orange-safety">
                      robot_2
                    </span>
                    <span className="font-data-mono text-[10px] text-on-surface-variant opacity-50">
                      SYS_AI_04
                    </span>
                  </div>
                  <h4 className="mb-2 font-headline-md text-on-surface">
                    AI Safety
                  </h4>
                  <p className="text-sm leading-relaxed text-on-surface-variant">
                    Automatic off-route warnings and no-movement alerts.
                    Sentinel engine monitors vitals and trajectory constantly.
                  </p>
                </div>
                <div className="absolute transition-opacity -bottom-10 -right-10 opacity-5 group-hover:opacity-10">
                  <span className="material-symbols-outlined text-[160px]">
                    security
                  </span>
                </div>
              </div>
              {/* 5. Smart Gear Checklist */}
              <div className="bg-surface-container-high border border-outline-variant p-8 group hover:border-gps-lime transition-colors relative overflow-hidden h-[320px] flex flex-col justify-between">
                <div className="z-10">
                  <div className="flex items-start justify-between mb-6">
                    <span className="text-4xl material-symbols-outlined text-gps-lime">
                      fact_check
                    </span>
                    <span className="font-data-mono text-[10px] text-on-surface-variant opacity-50">
                      SYS_LOG_05
                    </span>
                  </div>
                  <h4 className="mb-2 font-headline-md text-on-surface">
                    Smart Gear Checklist
                  </h4>
                  <p className="text-sm leading-relaxed text-on-surface-variant">
                    Automated gear recommendations based on trip type and
                    duration. Never leave essential survival tools behind.
                  </p>
                </div>
                <div className="absolute transition-opacity -bottom-10 -right-10 opacity-5 group-hover:opacity-10">
                  <span className="material-symbols-outlined text-[160px]">
                    backpack
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. AI Offline Highlight */}
        <section
          id="safety-ai"
          className="relative py-24 overflow-hidden md:py-32 px-margin-mobile md:px-margin-desktop bg-background"
        >
          <div className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
          <div className="relative z-10 max-w-5xl p-6 mx-auto border border-primary/20 bg-primary-container/20 sm:p-10 md:p-12 backdrop-blur-sm">
            <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
              <div>
                <div className="inline-block border border-primary text-primary px-3 py-1 font-data-mono text-[10px] mb-6">
                  PROTO: SENTINEL-OFFLINE
                </div>
                <h2 className="mb-6 text-3xl leading-none font-headline-lg sm:text-4xl md:text-headline-lg">
                  EDGE-PROCESSING <br />
                  SAFETY ENGINE
                </h2>
                <p className="mb-8 text-on-surface-variant font-body-lg">
                  Unlike other apps, NDAKI's AI doesn't live in the cloud. It
                  lives in your pocket. Our "Sentinel" engine analyzes your
                  movement patterns and topography data locally to predict
                  slips, fatigue, and navigation errors before they occur.
                </p>
                <ul className="space-y-4 text-sm font-data-mono text-primary">
                  <li className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-gps-lime"></span>{" "}
                    OFF-ROUTE TRAJECTORY CALCULATION
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-gps-lime"></span>{" "}
                    FATIGUE-INDUCED PACE MONITORING
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-gps-lime"></span>{" "}
                    DARKNESS-ARRIVAL PROJECTION
                  </li>
                </ul>
              </div>
              <div className="relative p-4 border aspect-square border-outline-variant scanline-effect">
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent"></div>
                <div className="h-full w-full bg-surface-container flex items-center justify-center border border-primary/10 min-h-[280px]">
                  <div className="text-center">
                    <span className="text-6xl material-symbols-outlined text-gps-lime animate-pulse">
                      radar
                    </span>
                    <p className="mt-4 text-xs uppercase font-data-mono text-primary/60">
                      Scanning Environment...
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. How It Works */}
        <section className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop">
          <h2 className="mb-20 text-3xl tracking-widest text-center uppercase font-headline-lg sm:text-4xl md:text-headline-lg">
            DEPLOYMENT PROTOCOL
          </h2>
          <div className="relative flex flex-col justify-between gap-8 md:flex-row">
            <div className="absolute top-10 left-0 w-full h-[1px] bg-outline-variant hidden md:block"></div>
            <div className="relative z-10 flex-1 group">
              <div className="flex items-center justify-center w-20 h-20 mb-6 transition-colors border-2 bg-surface-container border-outline group-hover:border-primary font-headline-md bg-background">
                01
              </div>
              <h5 className="mb-2 font-headline-md">CREATE TRIP</h5>
              <p className="text-sm text-on-surface-variant">
                Define objective, peak, and duration in the mission planner.
              </p>
            </div>
            <div className="relative z-10 flex-1 group">
              <div className="flex items-center justify-center w-20 h-20 mb-6 transition-colors border-2 bg-surface-container border-outline group-hover:border-primary font-headline-md bg-background">
                02
              </div>
              <h5 className="mb-2 font-headline-md">DOWNLOAD MAP</h5>
              <p className="text-sm text-on-surface-variant">
                Secure all topographic vector data for your specific sector.
              </p>
            </div>
            <div className="relative z-10 flex-1 group">
              <div className="flex items-center justify-center w-20 h-20 mb-6 transition-colors border-2 bg-surface-container border-outline group-hover:border-primary font-headline-md bg-background">
                03
              </div>
              <h5 className="mb-2 font-headline-md">INVITE TEAM</h5>
              <p className="text-sm text-on-surface-variant">
                Sync mission parameters with all participating team members.
              </p>
            </div>
            <div className="relative z-10 flex-1 group">
              <div className="flex items-center justify-center w-20 h-20 mb-6 transition-colors border-2 bg-surface-container border-outline group-hover:border-primary font-headline-md bg-background">
                04
              </div>
              <h5 className="mb-2 font-headline-md">START TRACKING</h5>
              <p className="text-sm text-on-surface-variant">
                Engage GPS polling. Active mission telemetry begins now.
              </p>
            </div>
            <div className="relative z-10 flex-1 group">
              <div className="flex items-center justify-center w-20 h-20 mb-6 border-2 bg-gps-lime text-background border-gps-lime font-headline-md">
                05
              </div>
              <h5 className="mb-2 font-headline-md">SAFETY MONITOR</h5>
              <p className="text-sm text-on-surface-variant">
                Sentinel AI active. Mission critical monitoring engaged.
              </p>
            </div>
          </div>
        </section>

        {/* 9. Offline-First Architecture */}
        <section className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop bg-surface-container-lowest border-y border-outline-variant">
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div className="space-y-6 md:col-span-5">
              <h2 className="text-3xl uppercase font-headline-lg sm:text-4xl md:text-headline-lg text-primary">
                ZERO-CLOUDS <br />
                ARCHITECTURE
              </h2>
              <p className="text-on-surface-variant">
                Designed for the most hostile network environments on earth.
                Your data stays on your device until a secure link is
                established.
              </p>
              <div className="space-y-4 text-xs font-data-mono">
                <div className="flex items-center gap-4 p-3 border border-outline-variant bg-surface-container">
                  <span className="material-symbols-outlined text-gps-lime">
                    database
                  </span>
                  <span>LOCAL ENCRYPTED STORAGE (SQLite)</span>
                </div>
                <div className="flex items-center gap-4 p-3 border border-outline-variant bg-surface-container">
                  <span className="material-symbols-outlined text-gps-lime">
                    sync
                  </span>
                  <span>ASYNCHRONOUS BACKGROUND SYNC</span>
                </div>
                <div className="flex items-center gap-4 p-3 border border-outline-variant bg-surface-container">
                  <span className="material-symbols-outlined text-gps-lime">
                    memory
                  </span>
                  <span>VECTOR TILE CACHING ENGINE</span>
                </div>
              </div>
            </div>
            <div className="relative p-6 overflow-hidden border md:col-span-7 bg-surface-container-high border-outline-variant sm:p-10 md:p-12">
              <div className="absolute inset-0 opacity-10">
                <div className="grid h-full grid-cols-10">
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                  <div className="h-full border-r border-outline-variant"></div>
                </div>
              </div>
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="flex flex-col items-center justify-between w-full gap-4 mb-10 sm:flex-row sm:mb-20">
                  <div className="w-full p-4 border border-primary text-primary font-data-mono sm:w-auto">
                    LOCAL_APP_UI
                  </div>
                  <div className="w-full p-4 border border-primary text-primary font-data-mono sm:w-auto">
                    EDGE_AI
                  </div>
                  <div className="w-full p-4 border border-primary text-primary font-data-mono sm:w-auto">
                    GPS_HW
                  </div>
                </div>
                <div className="flex items-center justify-center w-32 h-32 border-4 border-dashed rounded-full border-gps-lime/30">
                  <div className="flex items-center justify-center w-20 h-20 bg-gps-lime">
                    <span className="text-3xl font-bold material-symbols-outlined text-background">
                      sync_alt
                    </span>
                  </div>
                </div>
                <p className="mt-8 text-xs tracking-widest uppercase font-data-mono text-on-surface-variant">
                  Bi-Directional Sync Queue
                </p>
                <div className="w-full p-4 mt-10 border sm:mt-20 border-outline-variant font-data-mono text-outline">
                  SUPABASE_REMOTE_CLOUD (Optional Connection)
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Open Trip/Organizer */}
        <section
          id="open-trip"
          className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop"
        >
          <div className="overflow-hidden border shadow-2xl bg-surface-container border-outline-variant rounded-xl">
            <div className="flex overflow-x-auto border-b border-outline-variant bg-surface-container-high whitespace-nowrap scrollbar-none">
              <button className="px-6 py-4 text-xs border-b-2 border-primary font-data-mono">
                TRIP_DASHBOARD.exe
              </button>
              <button className="px-6 py-4 text-xs transition-colors text-on-surface-variant font-data-mono hover:bg-surface-variant">
                PARTICIPANTS_LIST
              </button>
              <button className="px-6 py-4 text-xs transition-colors text-on-surface-variant font-data-mono hover:bg-surface-variant">
                FINANCIALS
              </button>
            </div>
            <div className="grid gap-12 p-6 sm:p-10 md:p-12 md:grid-cols-2">
              <div className="space-y-6">
                <h3 className="text-3xl font-headline-md">
                  BUILT FOR EXPEDITION LEADERS
                </h3>
                <p className="text-on-surface-variant">
                  A mission control for organizers. Manage 10 or 100
                  participants with real-time status updates, automated
                  payments, and safety manifests.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border bg-surface-container-high border-outline-variant">
                    <p className="font-data-mono text-[10px] text-primary">
                      REVENUE_COLLECTED
                    </p>
                    <p className="text-sm font-headline-md sm:text-base md:text-lg">
                      IDR 42.5M
                    </p>
                  </div>
                  <div className="p-4 border bg-surface-container-high border-outline-variant">
                    <p className="font-data-mono text-[10px] text-primary">
                      TEAM_STATUS
                    </p>
                    <p className="text-sm font-headline-md sm:text-base md:text-lg">
                      24 ACTIVE
                    </p>
                  </div>
                </div>
                <Link
                  href="/register?role=organizer"
                  className="block w-full py-4 font-bold text-center uppercase transition-colors border border-primary text-primary font-data-mono hover:bg-primary/10"
                >
                  Register as Organizer
                </Link>
              </div>
              <div className="bg-black/40 rounded p-6 font-data-mono text-[11px] text-gps-lime/80 leading-relaxed border border-outline-variant overflow-x-auto">
                <p className="mb-2 text-white">// MISSION_LOG_2024_03_12</p>
                <p>&gt; Fetching hiker data... DONE</p>
                <p>&gt; Checking payment status... 12/24 verified</p>
                <p>&gt; Generating insurance manifests... DONE</p>
                <p>
                  &gt; Route safety check (Mount Semeru)...{" "}
                  <span className="text-orange-safety">
                    ALERT: VOLCANIC ACTIVITY
                  </span>
                </p>
                <p>&gt; Broadcasting update to all team members...</p>
                <p>&gt; SYSTEM STABLE.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Tech Stack */}
        <section className="py-16 border-t md:py-24 px-margin-mobile md:px-margin-desktop border-outline-variant bg-surface-container-low">
          <p className="mb-12 text-center uppercase font-data-mono text-label-caps text-on-surface-variant">
            Hardened Tech Stack
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 transition-all duration-500 opacity-50 md:gap-12 grayscale hover:grayscale-0">
            <span className="text-xl tracking-tighter font-headline-md sm:text-2xl">
              NEXT.JS
            </span>
            <span className="text-xl tracking-tighter font-headline-md sm:text-2xl">
              SUPABASE
            </span>
            <span className="text-xl tracking-tighter font-headline-md sm:text-2xl">
              MAPBOX
            </span>
            <span className="text-xl tracking-tighter font-headline-md sm:text-2xl">
              REACT NATIVE
            </span>
            <span className="text-xl tracking-tighter font-headline-md sm:text-2xl">
              SENTINEL-OFFLINE
            </span>
          </div>
        </section>

        {/* 12. Roadmap */}
        <section className="py-20 md:py-24 px-margin-mobile md:px-margin-desktop bg-background">
          <h2 className="mb-16 text-3xl text-center font-headline-lg sm:text-4xl md:text-headline-lg">
            EVOLUTION PATHWAY
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="relative p-8 border border-primary/20 bg-primary-container/5">
              <div className="absolute -top-3 left-4 bg-primary text-background px-2 py-1 font-data-mono text-[10px] font-bold">
                V1.0 - CURRENT
              </div>
              <h5 className="mb-4 font-headline-md">BASE OPS</h5>
              <ul className="space-y-2 text-sm text-on-surface-variant font-data-mono">
                <li>- Vector Topo Maps</li>
                <li>- Offline GPS Core</li>
                <li>- Mission Planner</li>
              </ul>
            </div>
            <div className="relative p-8 border border-outline-variant bg-surface-container">
              <div className="absolute -top-3 left-4 bg-outline text-background px-2 py-1 font-data-mono text-[10px] font-bold">
                V1.5 - Q3 2024
              </div>
              <h5 className="mb-4 font-headline-md">EXTENDED COMM</h5>
              <ul className="space-y-2 text-sm text-on-surface-variant font-data-mono">
                <li>- LoRa Radio Integration</li>
                <li>- Wearable OS Extension</li>
                <li>- Satellite SMS Sync</li>
              </ul>
            </div>
            <div className="relative p-8 border border-outline-variant bg-surface-container">
              <div className="absolute -top-3 left-4 bg-outline text-background px-2 py-1 font-data-mono text-[10px] font-bold">
                V2.0 - 2025
              </div>
              <h5 className="mb-4 font-headline-md">PREDICTIVE SEARCH</h5>
              <ul className="space-y-2 text-sm text-on-surface-variant font-data-mono">
                <li>- Drone Relay Protocol</li>
                <li>- Smart Beacon Network</li>
                <li>- Terrain LiDAR Overlays</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 13. Final CTA */}
        <section className="relative py-20 overflow-hidden md:py-32 px-margin-mobile md:px-margin-desktop bg-orange-safety/10 border-y border-orange-safety/30">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-orange-safety/10 to-transparent"></div>
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <h2 className="mb-8 text-3xl leading-tight font-headline-lg sm:text-4xl md:text-headline-lg">
              SIAP MENDAKI DENGAN <br />
              <span className="text-orange-safety">
                SISTEM YANG LEBIH AMAN?
              </span>
            </h2>
            <p className="mb-12 text-base text-on-surface-variant sm:text-lg">
              Hentikan navigasi berbasis harapan. Mulailah navigasi berbasis
              data.
            </p>
            <div className="flex flex-col justify-center gap-6 sm:flex-row">
              <Link
                href="/register"
                className="flex items-center justify-center gap-4 px-8 py-4 text-base text-white transition-transform rounded-lg bg-orange-safety md:px-10 md:py-5 font-headline-md sm:text-lg md:text-xl hover:scale-105"
              >
                <span className="material-symbols-outlined">download</span>
                DOWNLOAD ON PLAY STORE
              </Link>
              <Link
                href="/login"
                className="flex items-center justify-center px-8 py-4 text-base transition-colors border rounded-lg border-outline md:px-10 md:py-5 font-headline-md sm:text-lg md:text-xl hover:bg-surface-variant"
              >
                TALK TO SALES
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default LandingView;
