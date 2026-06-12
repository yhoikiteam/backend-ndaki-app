import { useState, useEffect } from "react";
import { createClient } from "@/src/utils/supabase/client";

export interface SubscriptionInvoice {
  reference: string;
  packageName: string;
  amount: number;
  paymentMethod: string;
  date: string;
  status: "paid" | "pending" | "expired";
}

export function useSubscriptionConsole() {
  const [activePlan, setActivePlan] = useState<{
    id: string;
    name: string;
    licenseCode: string;
    status: string;
    nextBillingDate: string;
    price: number;
  }>({
    id: "ranger_free",
    name: "Ranger Core",
    licenseCode: "NDK-BASIC-FREE",
    status: "active",
    nextBillingDate: "N/A",
    price: 0,
  });

  const [invoices, setInvoices] = useState<SubscriptionInvoice[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function loadSubscriptionData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // 1. Fetch current subscription from me API
        const subRes = await fetch("/api/payment/subscription/me");
        if (subRes.ok) {
          const subData = await subRes.json();
          if (subData.success && subData.data) {
            const dbSub = subData.data;
            const planNames: Record<string, string> = {
              ranger_free: "Ranger Core",
              sentinel_pro: "Sentinel Pro Pass",
              commander_group: "Commander Expedition Pass",
            };

            setActivePlan({
              id: dbSub.plan_id || dbSub.plan || "sentinel_pro",
              name: planNames[dbSub.plan_id || dbSub.plan] || "Sentinel Pro Pass",
              licenseCode: `NDK-${(dbSub.plan_id || dbSub.plan || "PRO").toUpperCase().substring(0, 3)}-${dbSub.id.substring(0, 6).toUpperCase()}`,
              status: dbSub.status || "active",
              nextBillingDate: dbSub.end_date,
              price: dbSub.price || 49000,
            });
          }
        }

        // 2. Query billing history from Supabase payments table
        const { data: dbPayments, error: payError } = await supabase
          .from("payments")
          .select("*")
          .eq("user_id", user.id)
          .eq("type", "subscription")
          .order("created_at", { ascending: false });

        if (dbPayments && dbPayments.length > 0) {
          const mappedInvoices = dbPayments.map((p) => ({
            reference: p.reference,
            packageName: p.plan_id === "commander_group" ? "Commander Pass" : "Sentinel Pro Pass",
            amount: p.amount,
            paymentMethod: p.payment_method || "QRIS INSTANT",
            date: p.paid_at || p.created_at,
            status: p.status as "paid" | "pending" | "expired",
          }));
          setInvoices(mappedInvoices);
        } else {
          // fallback mock billing invoices for demo
          setInvoices([
            {
              reference: "NDK-1716583925",
              packageName: "Sentinel Pro Pass (1 Month)",
              amount: 49000,
              paymentMethod: "SHOPEEPAY",
              date: "2026-05-24T08:40:00.000Z",
              status: "paid",
            },
          ]);
        }
      } catch (err) {
        console.warn("Using offline subscription details:", err);
      } finally {
        setLoading(false);
      }
    }

    loadSubscriptionData();
  }, []);

  return {
    activePlan,
    invoices,
    loading,
  };
}
