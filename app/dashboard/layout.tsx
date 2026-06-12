"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/src/utils/supabase/client";
import Link from "next/link";

interface SidebarLinkProps {
  href: string;
  label: string;
  icon: string;
  isActive: boolean;
}

function SidebarLink({ href, label, icon, isActive }: SidebarLinkProps) {
  return (
    <Link
      href={href}
      className={`group flex items-center justify-between px-4 py-3 font-mono text-xs transition-all duration-150 uppercase tracking-widest border ${
        isActive
          ? "border-gps-lime/30 bg-gps-lime/5 text-gps-lime"
          : "border-transparent text-on-surface-variant hover:text-white hover:bg-surface-container-high/40"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`material-symbols-outlined text-lg transition-transform group-hover:scale-110 ${
            isActive ? "text-gps-lime" : "text-on-surface-variant"
          }`}
        >
          {icon}
        </span>
        <span className="font-bold">
          {isActive ? `[ ${label} ]` : label}
        </span>
      </div>
      {!isActive && (
        <span className="material-symbols-outlined text-xs opacity-0 group-hover:opacity-100 transition-opacity text-gps-lime">
          chevron_right
        </span>
      )}
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeStr, setTimeStr] = useState("");
  
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  // Clock telemetry
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString("en-US", { hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Supabase Auth session
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
      } else {
        setUser(user);
      }
      setLoading(false);
    };
    getUser();
  }, [router, supabase]);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const navLinks = [
    { href: "/dashboard", label: "Overview", icon: "radar" },
    { href: "/dashboard/mountains", label: "Gunung CRUD", icon: "terrain" },
    { href: "/dashboard/users", label: "User Admin", icon: "groups" },
    { href: "/dashboard/payments", label: "Payment Audit", icon: "credit_card" },
    { href: "/dashboard/tracking", label: "Live Tracking", icon: "sensors" },
    { href: "/dashboard/income", label: "Pemasukan", icon: "payments" },
    { href: "/dashboard/subscription", label: "Premium Pass", icon: "workspace_premium" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gps-lime/20 border-t-gps-lime rounded-full animate-spin" />
          <p className="text-xs font-mono text-gps-lime uppercase tracking-widest animate-pulse">
            Syncing Operator Data...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="h-screen bg-surface text-on-surface font-sans selection:bg-gps-lime selection:text-black flex overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-surface-container border-r border-outline-variant/15 flex-shrink-0 relative">
        {/* Top telemetry line */}
        <div className="absolute top-0 right-0 w-[1px] h-full bg-outline-variant/15" />
        
        {/* Sidebar Header */}
        <div className="p-6 border-b border-outline-variant/15 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-gps-lime">
            <span className="material-symbols-outlined text-xl animate-pulse">radar</span>
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] font-bold">
              NDAKI-NET PROTOCOL
            </span>
          </div>
          <Link href="/dashboard" className="text-3xl font-bold font-space-grotesk tracking-tighter text-white">
            BASE<span className="text-gps-lime">CAMP</span>
          </Link>
          <div className="bg-surface-variant/40 border border-outline-variant/10 px-3 py-1.5 font-mono text-[9px] text-on-surface-variant tracking-wider uppercase">
            ROLE // OPERATOR PANEL
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
          <div className="text-[9px] font-mono text-on-surface-variant/50 uppercase tracking-widest mb-3 block">
            System Sub-routers
          </div>
          {navLinks.map((link) => (
            <SidebarLink
              key={link.href}
              href={link.href}
              label={link.label}
              icon={link.icon}
              isActive={pathname === link.href}
            />
          ))}
        </nav>

        {/* Sidebar Footer telemetry */}
        <div className="p-6 border-t border-outline-variant/15 space-y-4">
          <div className="font-mono text-[9px] text-on-surface-variant uppercase tracking-widest space-y-1">
            <div className="flex justify-between">
              <span>LAT // 7.2575° S</span>
              <span>GPS SYNC</span>
            </div>
            <div className="flex justify-between">
              <span>LNG // 112.7521° E</span>
              <span>100% SECURE</span>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full py-3.5 bg-error-container/10 border border-error/30 text-error hover:bg-error hover:text-white transition-all font-mono font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-xs">logout</span>
            Terminate Session
          </button>
        </div>
      </aside>

      {/* Drawer - Mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex flex-col w-72 bg-surface-container border-r border-outline-variant/30 h-full p-6 animate-in slide-in-from-left duration-200">
            <div className="flex justify-between items-center border-b border-outline-variant/15 pb-4 mb-6">
              <Link href="/dashboard" className="text-2xl font-bold font-space-grotesk tracking-tighter text-white">
                BASE<span className="text-gps-lime">CAMP</span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-on-surface-variant hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <nav className="flex-1 space-y-2 overflow-y-auto">
              {navLinks.map((link) => (
                <SidebarLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  icon={link.icon}
                  isActive={pathname === link.href}
                />
              ))}
            </nav>
            <div className="border-t border-outline-variant/15 pt-6 space-y-4">
              <button
                onClick={handleLogout}
                className="w-full py-3.5 bg-error-container/10 border border-error/30 text-error hover:bg-error hover:text-white transition-all font-mono font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xs">logout</span>
                Terminate Session
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-outline-variant/15 bg-surface/50 backdrop-blur-md px-6 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-on-surface hover:text-gps-lime cursor-pointer"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gps-lime animate-pulse" />
              <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">
                TELEMETRY ON AIR // ONLINE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Clock */}
            <div className="font-mono text-xs text-white bg-surface-container px-3 py-1.5 border border-outline-variant/20 tracking-wider">
              {timeStr || "00:00:00"} <span className="text-gps-lime font-bold">GMT+7</span>
            </div>

            {/* Operator Display */}
            <div className="hidden md:flex items-center gap-3 px-4 py-1.5 bg-surface-container rounded-full border border-outline-variant/15">
              <div className="w-1.5 h-1.5 rounded-full bg-gps-lime" />
              <span className="font-mono font-bold text-[10px] text-white tracking-wide uppercase">
                LOGGED IN AS: {user.email}
              </span>
            </div>
          </div>
        </header>

        {/* Main Content View */}
        <main className="flex-1 p-6 lg:p-10 overflow-y-auto bg-surface-dim relative z-0">
          {children}
        </main>
      </div>
    </div>
  );
}
