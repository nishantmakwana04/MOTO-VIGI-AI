"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, Medal, Star, ChevronUp, ChevronDown } from "lucide-react";

const LEADERBOARD_DATA = [
  { rank: 1, driver: "Diana Prince", score: 99.8, hours: 142, trend: "up" },
  { rank: 2, driver: "Alice Cooper", score: 98.5, hours: 210, trend: "same" },
  { rank: 3, driver: "Eve Polastri", score: 97.2, hours: 85, trend: "up" },
  { rank: 4, driver: "Bob Marley", score: 92.1, hours: 160, trend: "down" },
  { rank: 5, driver: "Charlie Scene", score: 84.5, hours: 195, trend: "down" },
];

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8 font-sans selection:bg-brand-green/30">
      <header className="mb-8 flex items-center justify-between border-b border-gray-800 pb-4 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 hover:bg-gray-800 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-400" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-wider uppercase flex items-center gap-2">
              <Trophy className="text-brand-amber w-6 h-6" /> Safety Leaderboard
            </h1>
            <p className="text-gray-500 text-sm font-mono tracking-widest">Q3 FLEET RANKINGS</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        <div className="glass-panel p-6 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs text-gray-500 font-mono uppercase tracking-widest border-b border-gray-800">
                <th className="pb-4 pl-4">Rank</th>
                <th className="pb-4">Driver Name</th>
                <th className="pb-4 text-center">Trend</th>
                <th className="pb-4 text-right">Hours Logged</th>
                <th className="pb-4 text-right pr-4">Safety Score</th>
              </tr>
            </thead>
            <tbody>
              {LEADERBOARD_DATA.map((row, index) => (
                <tr key={index} className="border-b border-gray-800/50 hover:bg-white/5 transition-colors group">
                  <td className="py-4 pl-4 font-mono">
                    {row.rank === 1 && <Medal className="w-6 h-6 text-yellow-400" />}
                    {row.rank === 2 && <Medal className="w-6 h-6 text-gray-400" />}
                    {row.rank === 3 && <Medal className="w-6 h-6 text-amber-700" />}
                    {row.rank > 3 && <span className="text-gray-500 px-2">{row.rank}</span>}
                  </td>
                  <td className="py-4 font-bold text-lg">{row.driver}</td>
                  <td className="py-4 text-center">
                    {row.trend === 'up' && <ChevronUp className="w-5 h-5 text-brand-green mx-auto" />}
                    {row.trend === 'down' && <ChevronDown className="w-5 h-5 text-brand-red mx-auto" />}
                    {row.trend === 'same' && <span className="text-gray-600 font-bold">-</span>}
                  </td>
                  <td className="py-4 text-right font-mono text-gray-400">{row.hours}h</td>
                  <td className="py-4 text-right pr-4 font-mono text-xl text-brand-green glow-text-green font-bold">
                    {row.score}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 flex flex-col items-center justify-center text-center">
            <Star className="w-8 h-8 text-brand-amber mb-2" />
            <h3 className="font-bold text-lg uppercase tracking-widest">Top Driver Reward</h3>
            <p className="text-gray-400 text-sm mt-2">$500 Monthly Bonus</p>
          </div>
          <div className="glass-panel p-6 flex flex-col items-center justify-center text-center">
            <Trophy className="w-8 h-8 text-brand-green mb-2" />
            <h3 className="font-bold text-lg uppercase tracking-widest">Fleet Average</h3>
            <p className="text-brand-green text-2xl font-mono mt-2 font-bold">92.4%</p>
          </div>
          <div className="glass-panel p-6 flex flex-col items-center justify-center text-center">
            <ArrowLeft className="w-8 h-8 text-gray-500 mb-2 transform rotate-45" />
            <h3 className="font-bold text-lg uppercase tracking-widest">Risk Prevention</h3>
            <p className="text-gray-400 text-sm mt-2">14 Incidents Prevented</p>
          </div>
        </div>
      </main>
    </div>
  );
}
