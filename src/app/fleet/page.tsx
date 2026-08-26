"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Map as MapIcon, Truck, AlertTriangle, CheckCircle2 } from "lucide-react";

const INITIAL_FLEET = [
  { id: "TRK-01", driver: "Alice Cooper", status: "safe", score: 12, route: "I-5 North", timeOnline: "4h 12m" },
  { id: "TRK-02", driver: "Bob Marley", status: "warning", score: 45, route: "Route 66", timeOnline: "8h 45m" },
  { id: "TRK-03", driver: "Charlie Scene", status: "critical", score: 85, route: "I-10 East", timeOnline: "11h 02m" },
  { id: "TRK-04", driver: "Diana Prince", status: "safe", score: 5, route: "Pacific Coast Hwy", timeOnline: "1h 30m" },
];

export default function FleetManagerPage() {
  const [fleet] = useState(INITIAL_FLEET);

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8 font-sans selection:bg-brand-green/30">
      <header className="mb-8 flex items-center justify-between border-b border-gray-800 pb-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 hover:bg-gray-800 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-400" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-wider uppercase">Fleet Oversight</h1>
            <p className="text-gray-500 text-sm font-mono tracking-widest">GLOBAL COMMAND CENTER</p>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-8 h-[600px] glass-panel relative overflow-hidden flex items-center justify-center border-gray-800 bg-[#0a0a0e]">
          <MapIcon className="absolute w-full h-full text-gray-900 opacity-20 scale-150" />
          
          {/* Simulated Map Nodes */}
          <div className="absolute top-1/4 left-1/4">
            <TruckNode data={fleet[0]} />
          </div>
          <div className="absolute top-1/2 left-2/3">
            <TruckNode data={fleet[1]} />
          </div>
          <div className="absolute bottom-1/3 left-1/2 animate-pulse">
            <TruckNode data={fleet[2]} />
          </div>
          <div className="absolute bottom-1/4 right-1/4">
            <TruckNode data={fleet[3]} />
          </div>

          <div className="absolute top-4 left-4 glass-panel bg-black/80 p-3">
            <h3 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-2">Live Telemetry</h3>
            <div className="flex gap-4 text-sm font-mono">
              <span className="text-brand-green">2 SAFE</span>
              <span className="text-brand-amber">1 WARN</span>
              <span className="text-brand-red">1 CRIT</span>
            </div>
          </div>
        </div>

        {/* Sidebar List */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <h2 className="text-lg font-bold uppercase tracking-widest mb-2">Active Units</h2>
          {fleet.map((truck) => (
            <div key={truck.id} className={`glass-panel p-4 border-l-4 ${
              truck.status === 'safe' ? 'border-brand-green' : 
              truck.status === 'warning' ? 'border-brand-amber' : 'border-brand-red animate-pulse'
            }`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{truck.id}</h3>
                  <p className="text-sm text-gray-400">{truck.driver}</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                  truck.status === 'safe' ? 'bg-brand-green/20 text-brand-green' : 
                  truck.status === 'warning' ? 'bg-brand-amber/20 text-brand-amber' : 'bg-brand-red/20 text-brand-red'
                }`}>
                  RISK: {truck.score}
                </div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 font-mono mt-4">
                <span>{truck.route}</span>
                <span>{truck.timeOnline}</span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function TruckNode({ data }: { data: any }) {
  const isDanger = data.status === 'critical';
  const colorClass = data.status === 'safe' ? 'text-brand-green' : data.status === 'warning' ? 'text-brand-amber' : 'text-brand-red';
  const bgClass = data.status === 'safe' ? 'bg-brand-green/20' : data.status === 'warning' ? 'bg-brand-amber/20' : 'bg-brand-red/20';
  
  return (
    <div className="relative group cursor-pointer">
      <div className={`w-8 h-8 rounded-full ${bgClass} border border-current flex items-center justify-center ${colorClass}`}>
        <Truck className="w-4 h-4" />
      </div>
      {isDanger && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-brand-red rounded-full animate-ping" />
      )}
      
      {/* Tooltip */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-48 glass-panel p-3 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
        <p className="font-bold text-sm border-b border-gray-700 pb-1 mb-1">{data.id}</p>
        <p className="text-xs text-gray-400 mb-1">{data.driver}</p>
        <p className={`text-xs font-mono font-bold ${colorClass}`}>RISK SCORE: {data.score}</p>
      </div>
    </div>
  );
}
