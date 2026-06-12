import { useState, useEffect } from "react";
import { createClient } from "@/src/utils/supabase/client";
import { useRouter } from "next/navigation";

export interface PricingPackage {
  id: string;
  name: string;
  subtitle: string;
  priceMonthly: number;
  priceYearly: number;
  effectiveMonthlyYearlyPrice: number;
  description: string;
  icon: string;
  accentColor: string;
  badgeText: string;
  badgeColor: string;
  btnText: string;
  btnStyle: string;
  features: string[];
  notIncluded: string[];
}

export function usePricing() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [packages, setPackages] = useState<PricingPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();
  const router = useRouter();

  const defaultPackages: PricingPackage[] = [
    {
      id: "ranger_free",
      name: "Ranger Core",
      subtitle: "SYS_LICENSE_BASIC",
      priceMonthly: 0,
      priceYearly: 0,
      effectiveMonthlyYearlyPrice: 0,
      description: "Standard security capabilities and offline maps for solo adventurers exploring single peaks.",
      icon: "terrain",
      accentColor: "border-outline-variant/30 text-on-surface-variant",
      badgeText: "FREE / GRATIS",
      badgeColor: "bg-surface-variant text-on-surface-variant border-outline-variant/30",
      btnText: "Mulai Gratis",
      btnStyle: "border border-outline hover:bg-surface-container-high/60 text-white hover:border-white hover:shadow-[0_0_10px_rgba(255,255,255,0.05)]",
      features: [
        "Standard offline GPS tracking core",
        "1 cached mountain vector map at a time",
        "Personal gear & check-lists control",
        "Standard cellular-based SOS triggers",
        "Basic weather comparison status",
      ],
      notIncluded: [
        "Unlimited offline topo downloads",
        "Edge-AI Sentinel local hazard projection",
        "Offline SMS/LoRa sync gateway",
        "Multi-person basecamp console access",
        "Automated government safety manifests",
      ],
    },
    {
      id: "sentinel_pro",
      name: "Sentinel Pro",
      subtitle: "SYS_LICENSE_SENTINEL",
      priceMonthly: 49000,
      priceYearly: 45000 * 12,
      effectiveMonthlyYearlyPrice: 37500,
      description: "Hardened local Edge-AI engine, telemetry projections, and offline synchronization protocols.",
      icon: "radar",
      accentColor: "border-gps-lime/40 text-gps-lime",
      badgeText: "POPULAR / SAFETY ENGAGED",
      badgeColor: "bg-gps-lime/10 text-gps-lime border-gps-lime/20",
      btnText: "Upgrade ke Pro",
      btnStyle: "bg-gps-lime text-background hover:bg-gps-lime/90 font-black shadow-[0_0_15px_rgba(204,255,0,0.25)] glow-lime hover:scale-[1.01] active:scale-[0.99]",
      features: [
        "Unlimited offline topo maps cache",
        "Edge-AI local hazard & fatigue alerts",
        "Stealth-Sync GPS battery-saving core",
        "Offline SMS-based SOS beacon sync",
        "Live weather komparasi & alert BMKG",
        "3-meter precision altitude metrics",
      ],
      notIncluded: [
        "Multi-person basecamp console access",
        "Automated government safety manifests",
        "Dedicated group radio/satellite bandwidth",
      ],
    },
    {
      id: "commander_group",
      name: "Commander",
      subtitle: "SYS_LICENSE_COMMANDER",
      priceMonthly: 199000,
      priceYearly: 165000 * 12,
      effectiveMonthlyYearlyPrice: 162500,
      description: "Full tactical mission control for operators, organizers, and professional hiking commanders.",
      icon: "groups",
      accentColor: "border-glacier-blue/40 text-glacier-blue",
      badgeText: "ENTERPRISE / ORGANIZER",
      badgeColor: "bg-glacier-blue/10 text-glacier-blue border-glacier-blue/20",
      btnText: "Deploy Commander",
      btnStyle: "border border-glacier-blue/60 hover:bg-glacier-blue/10 text-glacier-blue hover:text-white hover:border-glacier-blue hover:shadow-[0_0_10px_rgba(116,185,255,0.1)]",
      features: [
        "Everything in Sentinel Pro license",
        "Multi-person live basecamp radar (up to 50)",
        "Automated official hiking manifests (PDF)",
        "Group transaction & budget audit panel",
        "Dedicated SOS prioritization channel",
        "Administrative crew management permissions",
      ],
      notIncluded: [],
    },
  ];

  useEffect(() => {
    async function loadPackages() {
      try {
        setLoading(true);
        const res = await fetch("/api/payment/subscription/packages");
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.packages) {
            setPackages(data.packages);
            return;
          }
        }
        setPackages(defaultPackages);
      } catch (err) {
        console.warn("Using offline packages fallback:", err);
        setPackages(defaultPackages);
      } finally {
        setLoading(false);
      }
    }
    loadPackages();
  }, []);

  const handleSelectPackage = async (pkg: PricingPackage) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("Harap login terlebih dahulu untuk melakukan upgrade lisensi.");
      router.push("/login");
      return;
    }

    const price = billingCycle === "monthly" ? pkg.priceMonthly : pkg.priceYearly;

    try {
      const res = await fetch("/api/payment/subscription/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          plan_id: pkg.id,
          price,
          billing_cycle: billingCycle,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`Upgrade lisensi ke paket [${pkg.name}] (${billingCycle}) berhasil! Telemetri premium terpasang.`);
        router.push("/dashboard/subscription");
      } else {
        alert(`System Error: ${data.error || "Failed to upgrade"}`);
      }
    } catch (err: any) {
      alert(`System Error: ${err.message}`);
    }
  };

  const toggleBillingCycle = () => {
    setBillingCycle((prev) => (prev === "monthly" ? "yearly" : "monthly"));
  };

  return {
    billingCycle,
    packages,
    handleSelectPackage,
    toggleBillingCycle,
    loading,
  };
}
