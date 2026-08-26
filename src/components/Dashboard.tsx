"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import RiskMeter from "./RiskMeter";
import WaterBreakWidget from "./WaterBreakWidget";
import EmergencySOS from "./EmergencySOS";
import TripReport from "./TripReport";
import TripStartOverlay from "./TripStartOverlay";
import { useRisk } from "@/context/RiskContext";
import { Zap, Navigation, Trophy, User, FileDown, Clock, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CameraView = dynamic(() => import("./CameraView"), { ssr: false });
const VoiceCommand = dynamic(() => import("./VoiceCommand"), { ssr: false });

export default function Dashboard() {
  const { yawnCount, microsleeps, state, sessionDurationSecs } = useRisk();

  // Persist trip state across page navigations using sessionStorage
  const [tripStarted, setTripStarted] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("tripActive") === "true";
    }
    return false;
  });
  const [showReport, setShowReport] = useState(false);
  const [isDark, setIsDark] = useState(
    () => typeof window !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : true
  );

  // Sync dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  // Write to sessionStorage when trip state changes
  useEffect(() => {
    sessionStorage.setItem("tripActive", tripStarted ? "true" : "false");
  }, [tripStarted]);

  const handleTripStarted = () => {
    sessionStorage.setItem("tripActive", "true");
    setTripStarted(true);
  };

  const handleTripEnded = () => {
    sessionStorage.removeItem("tripActive");
    setShowReport(false);
    setTripStarted(false);
    window.location.href = "/";
  };

  // Format duration
  const h = Math.floor(sessionDurationSecs / 3600);
  const m = Math.floor((sessionDurationSecs % 3600) / 60);
  const s = sessionDurationSecs % 60;
  const durationStr = h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

  if (!tripStarted) {
    return <TripStartOverlay onTripStarted={handleTripStarted} />;
  }

  return (
    <div className="min-h-screen text-foreground p-6 md:p-10 font-sans transition-colors duration-500 bg-transparent flex flex-col max-w-[1600px] mx-auto">
      <EmergencySOS />

      <AnimatePresence>
        {showReport && (
          <TripReport
            onClose={handleTripEnded}
          />
        )}
      </AnimatePresence>

      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center">
            <Zap className="w-5 h-5 text-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-medium tracking-wide">Driver Intelligence</h1>
            <p className="text-foreground/50 text-xs tracking-widest uppercase mt-1">Autonomous Monitoring</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-center">
          {/* Session Timer */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-panel-border text-sm font-mono text-foreground/60">
            <Clock className="w-3.5 h-3.5" />
            {durationStr}
          </div>

          {/* Voice Command */}
          <VoiceCommand onEndTrip={() => setShowReport(true)} />

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-panel-border hover:bg-foreground/5 transition-colors text-sm font-medium"
          >
            {isDark ? <Sun className="w-4 h-4 text-foreground/50" /> : <Moon className="w-4 h-4 text-foreground/50" />}
          </button>

          <button
            onClick={() => setShowReport(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-danger/10 border border-brand-danger/30 text-brand-danger hover:bg-brand-danger/20 transition-colors text-sm font-medium"
          >
            <FileDown className="w-4 h-4" />
            <span className="hidden md:block">End Trip</span>
          </button>

          <div className="w-px h-6 bg-foreground/10 mx-1" />

          <Link href="/nearby" className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-panel-border hover:bg-foreground/5 transition-all text-sm font-medium">
            <Navigation className="w-4 h-4 text-brand-safe" />
            <span className="hidden md:block">Nearby</span>
          </Link>
          <Link href="/leaderboard" className="flex items-center gap-2 px-4 py-2.5 rounded-full hover:bg-foreground/5 transition-all text-sm font-medium">
            <Trophy className="w-4 h-4" />
            <span className="hidden md:block">Rankings</span>
          </Link>
          <Link href="/profile" className="p-2 rounded-full hover:bg-foreground/5 transition-colors border border-panel-border">
            <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center">
              <User className="w-4 h-4 text-foreground/70" />
            </div>
          </Link>
        </div>
      </motion.header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="relative rounded-[32px] overflow-hidden glass-panel aspect-video flex items-center justify-center bg-black"
          >
            <CameraView />

            {/* Status badge */}
            <div className="absolute top-6 right-6 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <div className={`w-2 h-2 rounded-full ${state === "critical" ? "bg-brand-danger animate-ping" : state === "warning" ? "bg-brand-warn" : "bg-brand-safe"}`} />
              <span className="text-xs text-white uppercase tracking-widest font-medium">
                {state === "critical" ? "DANGER" : state === "warning" ? "WARNING" : "ACTIVE"}
              </span>
            </div>

            {/* Nearby shortcut */}
            <Link href="/nearby" className="absolute bottom-6 right-6 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:bg-black/60 transition-colors">
              <Navigation className="w-4 h-4 text-brand-safe" />
              <span className="text-xs text-white font-medium">Find Nearby</span>
            </Link>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-3 gap-4"
          >
            <StatCard label="Microsleeps" value={microsleeps} danger={microsleeps > 0} />
            <StatCard label="Yawn Count" value={yawnCount} warning={yawnCount > 3} />
            <StatCard label="Road Type" value="Highway" />
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-panel p-8 rounded-[32px] flex flex-col"
          >
            <h2 className="text-sm text-foreground/50 uppercase tracking-widest mb-6 font-medium">Risk Analysis</h2>
            <RiskMeter />
          </motion.div>

          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <WaterBreakWidget />
          </motion.div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, danger, warning }: any) {
  let textColor = "text-foreground";
  if (danger) textColor = "text-brand-danger glow-text-danger";
  else if (warning) textColor = "text-brand-warn glow-text-warn";
  return (
    <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between hover:bg-foreground/5 transition-colors cursor-default">
      <span className="text-xs text-foreground/50 uppercase tracking-widest font-medium mb-4 block">{label}</span>
      <span className={`text-2xl font-light tracking-wide ${textColor}`}>{value}</span>
    </div>
  );
}
