"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRisk } from "@/context/RiskContext";
import { Phone, MapPin, X, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SOS_TRIGGER_SECS = 30; // seconds in critical state before SOS

export default function EmergencySOS() {
  const { state, addTripEvent } = useRisk();
  const [criticalSecs, setCriticalSecs] = useState(0);
  const [sosActive, setSosActive] = useState(false);
  const [countdown, setCountdown] = useState(60); // 60 seconds to dismiss before auto-navigating to hospital
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sirenRef = useRef<OscillatorNode | null>(null);

  // Track consecutive critical seconds
  useEffect(() => {
    if (state === "critical") {
      const t = setInterval(() => setCriticalSecs((s) => s + 1), 1000);
      return () => clearInterval(t);
    } else {
      setCriticalSecs(0);
      setSosActive(false);
      stopSiren();
    }
  }, [state]);

  // Trigger SOS when critical long enough
  useEffect(() => {
    if (criticalSecs >= SOS_TRIGGER_SECS && !sosActive) {
      setSosActive(true);
      setCountdown(60);
      addTripEvent("sos");
      startSiren();
    }
  }, [criticalSecs, sosActive]);

  // Countdown to auto-action
  useEffect(() => {
    if (!sosActive) return;
    if (countdown <= 0) {
      // Auto open nearest hospital
      openHospitalMap();
      return;
    }
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [sosActive, countdown]);

  const startSiren = () => {
    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sawtooth";
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      // Sweep effect
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setTargetAtTime(880, ctx.currentTime, 0.5);
      osc.start();
      sirenRef.current = osc;
    } catch {}
  };

  const stopSiren = () => {
    try {
      sirenRef.current?.stop();
      audioCtxRef.current?.close();
    } catch {}
    sirenRef.current = null;
    audioCtxRef.current = null;
  };

  const dismiss = () => {
    setSosActive(false);
    setCriticalSecs(0);
    stopSiren();
  };

  const openHospitalMap = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const url = `https://www.google.com/maps/search/hospital/@${pos.coords.latitude},${pos.coords.longitude},14z`;
          window.open(url, "_blank");
        },
        () => {
          window.open("https://www.google.com/maps/search/hospital/", "_blank");
        }
      );
    }
  };

  const callEmergency = () => {
    window.location.href = "tel:112";
  };

  return (
    <AnimatePresence>
      {sosActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.92)" }}
        >
          {/* Pulsing red border */}
          <div className="absolute inset-0 border-[6px] border-brand-danger animate-pulse pointer-events-none rounded-none" />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="glass-panel p-10 rounded-[32px] max-w-md w-full mx-4 flex flex-col items-center text-center"
            style={{ border: "2px solid rgba(248,113,113,0.5)" }}
          >
            {/* Icon */}
            <div className="w-20 h-20 rounded-full bg-brand-danger/20 border-2 border-brand-danger flex items-center justify-center mb-6 animate-pulse">
              <AlertTriangle className="w-10 h-10 text-brand-danger" />
            </div>

            <h1 className="text-3xl font-bold text-brand-danger tracking-wide mb-2">EMERGENCY SOS</h1>
            <p className="text-foreground/70 text-sm mb-1 font-medium">Microsleep detected — no response</p>
            <p className="text-foreground/50 text-xs mb-8">
              Auto-navigating to nearest hospital in{" "}
              <span className="text-brand-danger font-bold text-lg">{countdown}s</span>
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 w-full">
              <button
                onClick={callEmergency}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-brand-danger text-white font-bold text-lg hover:opacity-90 transition-opacity"
              >
                <Phone className="w-5 h-5" />
                Call 112 — Emergency Services
              </button>

              <button
                onClick={openHospitalMap}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl border border-brand-danger/50 text-brand-danger font-medium hover:bg-brand-danger/10 transition-colors"
              >
                <MapPin className="w-5 h-5" />
                Navigate to Nearest Hospital
              </button>

              <button
                onClick={dismiss}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-foreground/20 text-foreground/50 text-sm hover:bg-foreground/5 transition-colors mt-2"
              >
                <X className="w-4 h-4" />
                I am safe — Dismiss Alert
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
