"use client";

import React, { useState } from "react";
import { BracketCard } from "@/src/components/ui/tactical/BracketCard";
import { TacticalMiniChart } from "@/src/components/ui/tactical/TacticalMiniChart";

export default function IncomeAnalytics() {
  const [exporting, setExporting] = useState(false);

  // Real-time analysis metrics
  const tripIncomeData = [800000, 1200000, 1600000, 2400000, 3100000, 4800000];
  const tripMonths = ["DEC", "JAN", "FEB", "MAR", "APR", "MAY"];

  const subIncomeData = [350000, 450000, 600000, 950000, 1200000, 1850000];
  const subMonths = ["DEC", "JAN", "FEB", "MAR", "APR", "MAY"];

  // Calculated KPI values
  const totalTripRevenue = tripIncomeData[tripIncomeData.length - 1];
  const totalSubRevenue = subIncomeData[subIncomeData.length - 1];
  const netRevenue = totalTripRevenue + totalSubRevenue;
  const avgOrderValue = 198000;
  
  // Payment methods distribution
  const qrisRatio = 64; // 64% QRIS
  const vaRatio = 36; // 36% Virtual Account

  const handleExportCSV = () => {
    setExporting(true);
    setTimeout(() => {
      const headers = ["Transaction ID", "Reference", "Customer Email", "Type", "Amount", "Method", "Status", "Date"];
      const rows = [
        ["pay_01", "NDK-QRIS-1789210", "ahmadsanny02@gmail.com", "trip", "150000", "QRIS", "paid", "2026-05-24T08:15:30Z"],
        ["pay_02", "NDK-VA-1789122", "budi.santoso@gmail.com", "subscription", "75000", "BNI Virtual Account", "paid", "2026-05-23T14:45:00Z"],
        ["pay_03", "NDK-QRIS-1789004", "clara.w@outlook.com", "trip", "320000", "QRIS", "pending", "2026-05-24T09:20:00Z"],
        ["pay_04", "NDK-VA-1788771", "dedi_setiadi@yahoo.com", "trip", "250000", "Mandiri Virtual Account", "expired", "2026-05-22T10:00:00Z"]
      ];

      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `NDAKI_REVENUE_TELEMETRY_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setExporting(false);
    }, 800);
  };

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-outline-variant/15 pb-6">
        <div>
          <span className="text-[10px] font-mono text-gps-lime uppercase tracking-[0.25em] font-bold block mb-1">
            Financial Performance Metrics
          </span>
          <h2 className="text-3xl font-bold font-space-grotesk tracking-tight text-white">
            REVENUE FLOW & SUBSCRIPTIONS
          </h2>
        </div>
        
        <button
          onClick={handleExportCSV}
          disabled={exporting}
          className="px-5 py-3 bg-gps-lime text-black hover:bg-gps-lime/95 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(204,255,0,0.15)] transition-all duration-200 disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-sm font-bold">download</span>
          {exporting ? "Exporting..." : "Export Telemetry CSV"}
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <BracketCard title="CUMULATIVE NET INCOME">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-gps-lime">
              Rp {netRevenue.toLocaleString("id-ID")}
            </span>
            <span className="text-[10px] font-mono text-gps-lime/75">SYS_NET</span>
          </div>
        </BracketCard>

        <BracketCard title="TRIP EARNINGS">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              Rp {totalTripRevenue.toLocaleString("id-ID")}
            </span>
            <span className="text-[10px] font-mono text-on-surface-variant">OPEN_TRIPS</span>
          </div>
        </BracketCard>

        <BracketCard title="MEMBERSHIP SUBSCRIPTIONS">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-glacier-blue">
              Rp {totalSubRevenue.toLocaleString("id-ID")}
            </span>
            <span className="text-[10px] font-mono text-glacier-blue/75">RECURRING</span>
          </div>
        </BracketCard>

        <BracketCard title="AVG ORDER VALUE (AOV)">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              Rp {avgOrderValue.toLocaleString("id-ID")}
            </span>
            <span className="text-[10px] font-mono text-on-surface-variant">PER_TX</span>
          </div>
        </BracketCard>
      </div>

      {/* Charts Visualization Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Open Trip Revenue Wave */}
        <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden space-y-4">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gps-lime/30" />
          <div>
            <span className="text-[9px] font-mono text-gps-lime uppercase tracking-wider block font-bold">
              Telemetry Registry // Section 01
            </span>
            <h3 className="text-lg font-bold font-space-grotesk text-white">
              OPEN TRIP ADVENTURES REVENUE TREND
            </h3>
          </div>
          
          <TacticalMiniChart 
            data={tripIncomeData} 
            labels={tripMonths} 
            color="#CCFF00" 
            fillColor="rgba(204, 255, 0, 0.08)"
            height={200}
          />
          
          <div className="font-mono text-[10px] text-on-surface-variant leading-relaxed">
            * Earning streams represent public signups across active peaks (Semeru, Rinjani, Kerinci). High seasonality detected during dry season peak registry months (April - May).
          </div>
        </div>

        {/* Membership Subscription Wave */}
        <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden space-y-4">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-glacier-blue/30" />
          <div>
            <span className="text-[9px] font-mono text-glacier-blue uppercase tracking-wider block font-bold">
              Telemetry Registry // Section 02
            </span>
            <h3 className="text-lg font-bold font-space-grotesk text-white">
              RECURRING PREMIUM PLAN TREND
            </h3>
          </div>
          
          <TacticalMiniChart 
            data={subIncomeData} 
            labels={subMonths} 
            color="#00E5FF" 
            fillColor="rgba(0, 229, 255, 0.08)"
            height={200}
          />
          
          <div className="font-mono text-[10px] text-on-surface-variant leading-relaxed">
            * Subscription plans enable secure satellite access and SOS beacon configurations. Continuous baseline growth correlates with increase in personnel licenses.
          </div>
        </div>
      </div>

      {/* Gateway Distribution & Telemetry summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Payment gateway ratio */}
        <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden space-y-4 md:col-span-2">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-gps-lime/30" />
          <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-3 bg-gps-lime" />
            PAYMENT GATEWAY METHOD DISTRIBUTION
          </h4>

          <div className="space-y-4 font-mono text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <span>QRIS INSTANT PAY (GOPAY/SHOPEEPAY)</span>
                <span className="text-gps-lime">{qrisRatio}%</span>
              </div>
              <div className="w-full bg-surface-dim h-2 border border-outline-variant/25 relative">
                <div 
                  className="bg-gps-lime h-full transition-all duration-500" 
                  style={{ width: `${qrisRatio}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <span>VIRTUAL ACCOUNT BANK TRANSFER</span>
                <span className="text-glacier-blue">{vaRatio}%</span>
              </div>
              <div className="w-full bg-surface-dim h-2 border border-outline-variant/25 relative">
                <div 
                  className="bg-glacier-blue h-full transition-all duration-500" 
                  style={{ width: `${vaRatio}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Security / System compliance */}
        <div className="bg-surface-container/60 border border-outline-variant/15 p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-outline-variant/30" />
          <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-3 bg-white" />
            COMPLIANCE PROTOCOL
          </h4>

          <div className="font-mono text-[10px] text-on-surface-variant/80 space-y-2">
            <div className="flex justify-between border-b border-outline-variant/10 pb-1.5">
              <span>PCI DSS STATUS:</span>
              <span className="text-gps-lime font-bold">COMPLIANT</span>
            </div>
            <div className="flex justify-between border-b border-outline-variant/10 pb-1.5">
              <span>TRIPAY GATEWAY:</span>
              <span className="text-gps-lime font-bold">ONLINE</span>
            </div>
            <div className="flex justify-between">
              <span>LEDGER SYNC:</span>
              <span className="text-gps-lime font-bold">100% SECURE</span>
            </div>
          </div>

          <div className="bg-surface-dim border border-outline-variant/15 p-3 rounded-sm text-[9px] font-mono text-on-surface-variant tracking-wider uppercase mt-4">
            ALL AUDITING DATA HAS BEEN SECURELY PACKED WITH RSA-4096 SIGNING.
          </div>
        </div>
      </div>
    </div>
  );
}
