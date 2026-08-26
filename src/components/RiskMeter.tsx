"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRisk } from "@/context/RiskContext";
import { AlertTriangle, ShieldCheck, Siren } from "lucide-react";
import { motion } from "framer-motion";

export default function RiskMeter() {
  const { score, state } = useRisk();
  
  // Use speech synthesis for voice alerts
  const [lastSpokenState, setLastSpokenState] = useState<string>("safe");
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSiren = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    
    // Create an extremely loud, annoying alarm sound
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "square";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.5);
    
    // Max volume
    gainNode.gain.setValueAtTime(1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 1);
  };

  useEffect(() => {
    if (state !== lastSpokenState) {
      if (state === "warning" && typeof window !== 'undefined') {
        const msg = new SpeechSynthesisUtterance("Warning. Fatigue detected. Please focus.");
        window.speechSynthesis.speak(msg);
      } else if (state === "critical" && typeof window !== 'undefined') {
        // Trigger loud siren sound
        playSiren();
        
        // Followed by voice
        setTimeout(() => {
          const msg = new SpeechSynthesisUtterance("CRITICAL ALERT! WAKE UP! PULL OVER IMMEDIATELY!");
          msg.rate = 1.1;
          msg.pitch = 1.5;
          msg.volume = 1; // max volume
          window.speechSynthesis.speak(msg);
        }, 1000);
      }
      setLastSpokenState(state);
    }
  }, [state, lastSpokenState]);

  let ringColor = "stroke-brand-green";
  let textColor = "text-brand-green glow-text-green";
  let Icon = ShieldCheck;
  let statusText = "SAFE";

  if (state === "warning") {
    ringColor = "stroke-brand-amber";
    textColor = "text-brand-amber glow-text-amber";
    Icon = AlertTriangle;
    statusText = "WARNING";
  } else if (state === "critical") {
    ringColor = "stroke-brand-red";
    textColor = "text-brand-red glow-text-red animate-pulse";
    Icon = Siren;
    statusText = "CRITICAL";
  }

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={`glass-panel p-6 flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-500 ${state === 'critical' ? 'bg-brand-red/10 border-brand-red' : ''}`}>
      {/* Background pulsing red when critical */}
      {state === "critical" && (
        <motion.div
          animate={{ opacity: [0, 0.2, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="absolute inset-0 bg-brand-red"
        />
      )}
      
      <h2 className="text-sm text-gray-400 uppercase tracking-widest mb-4 font-mono z-10">Risk State</h2>
      
      <div className="relative flex items-center justify-center w-40 h-40 z-10">
        <svg className="transform -rotate-90 w-40 h-40">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-800"
          />
          <motion.circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className={`${ringColor} drop-shadow-md`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <Icon className={`w-8 h-8 mb-1 ${textColor}`} />
          <span className={`text-3xl font-bold font-mono ${textColor}`}>
            {Math.round(score)}
          </span>
        </div>
      </div>
      
      <div className={`mt-4 text-xl font-bold tracking-widest ${textColor} z-10`}>
        {statusText}
      </div>
    </div>
  );
}
