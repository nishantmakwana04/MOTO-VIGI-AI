"use client";

import React from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { useRisk } from "@/context/RiskContext";
import { EAR_THRESHOLD } from "@/lib/cvEngine";

export default function AnalyticsCharts() {
  const { earHistory } = useRisk();

  return (
    <div className="glass-panel p-4 flex flex-col h-full min-h-[300px]">
      <h2 className="text-sm text-gray-400 uppercase tracking-widest mb-4 font-mono">Eye Openness (EAR) Timeline</h2>
      
      <div className="flex-1 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={earHistory} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorEar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ff66" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#00ff66" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#555" fontSize={10} tickMargin={10} minTickGap={20} />
            <YAxis stroke="#555" fontSize={10} domain={[0, 0.5]} />
            <Tooltip
              contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '8px' }}
              itemStyle={{ color: '#00ff66' }}
            />
            <ReferenceLine y={EAR_THRESHOLD} stroke="#ff003c" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Sleep Threshold', fill: '#ff003c', fontSize: 10 }} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#00ff66"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorEar)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
        
        {earHistory.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 font-mono text-sm">
            Awaiting Telemetry...
          </div>
        )}
      </div>
    </div>
  );
}
