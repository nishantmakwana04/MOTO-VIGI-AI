"use client";

import React, { useState, useEffect, useRef } from "react";
import { Droplets, Bell, BellOff, RotateCcw, Check, ChevronUp, ChevronDown } from "lucide-react";

const INTERVALS = [15, 30, 45, 60, 90];

export default function WaterBreakWidget() {
  const [intervalMins, setIntervalMins] = useState(45);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [isActive, setIsActive] = useState(true);
  const [breaksTaken, setBreaksTaken] = useState(0);
  const [isAlerting, setIsAlerting] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Countdown
  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          triggerAlert();
          return intervalMins * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive, intervalMins]);

  const triggerAlert = () => {
    setIsAlerting(true);
    // Speech
    if ("speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(
        "Time for a water break! Stay hydrated and stay safe."
      );
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }
    // Chime
    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      [523, 659, 784].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = "sine";
        gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.6);
        osc.start(ctx.currentTime + i * 0.2);
        osc.stop(ctx.currentTime + i * 0.2 + 0.6);
      });
    } catch {}
  };

  const handleTookBreak = () => {
    setBreaksTaken((b) => b + 1);
    setIsAlerting(false);
    setSecondsLeft(intervalMins * 60);
  };

  const handleSnooze = () => {
    setIsAlerting(false);
    setSecondsLeft(5 * 60); // 5 min snooze
  };

  const handleReset = () => {
    setSecondsLeft(intervalMins * 60);
    setIsAlerting(false);
  };

  const changeInterval = (mins: number) => {
    setIntervalMins(mins);
    setSecondsLeft(mins * 60);
    setIsAlerting(false);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const progress = 1 - secondsLeft / (intervalMins * 60);

  // SVG circle progress
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className={`glass-panel p-6 rounded-[28px] flex flex-col transition-all duration-300 ${isAlerting ? "ring-2 ring-brand-safe" : ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Droplets className={`w-5 h-5 ${isAlerting ? "text-brand-safe animate-bounce" : "text-foreground/50"}`} />
          <span className="font-medium text-sm tracking-wide">Water Break</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-foreground/40 font-medium">{breaksTaken} taken</span>
          <button
            onClick={() => setIsActive(!isActive)}
            className="p-1.5 rounded-full hover:bg-foreground/5 transition-colors"
          >
            {isActive ? (
              <Bell className="w-4 h-4 text-foreground/50" />
            ) : (
              <BellOff className="w-4 h-4 text-foreground/30" />
            )}
          </button>
        </div>
      </div>

      {/* Timer Circle */}
      <div className="flex flex-col items-center my-2">
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-foreground/5" />
            <circle
              cx="50" cy="50" r={radius}
              fill="none"
              stroke={isAlerting ? "rgb(var(--brand-safe))" : "currentColor"}
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`transition-all duration-1000 ${isAlerting ? "" : "text-foreground/30"}`}
            />
          </svg>
          <div className="text-center z-10">
            {isAlerting ? (
              <Droplets className="w-7 h-7 text-brand-safe mx-auto animate-pulse" />
            ) : (
              <>
                <div className="text-xl font-light font-mono tabular-nums">
                  {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                </div>
              </>
            )}
          </div>
        </div>

        {isAlerting && (
          <p className="text-brand-safe text-xs font-medium mt-2 animate-pulse">
            Time to hydrate!
          </p>
        )}
      </div>

      {/* Alert Actions */}
      {isAlerting ? (
        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSnooze}
            className="flex-1 py-2 rounded-xl border border-foreground/20 text-xs font-medium hover:bg-foreground/5 transition-colors"
          >
            Snooze 5m
          </button>
          <button
            onClick={handleTookBreak}
            className="flex-1 py-2 rounded-xl bg-brand-safe text-background text-xs font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Done
          </button>
        </div>
      ) : (
        /* Interval Selector */
        <div className="mt-4">
          <p className="text-[10px] text-foreground/40 uppercase tracking-widest mb-2 font-medium text-center">Remind every</p>
          <div className="flex gap-1.5 justify-center flex-wrap">
            {INTERVALS.map((m) => (
              <button
                key={m}
                onClick={() => changeInterval(m)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  intervalMins === m
                    ? "bg-foreground text-background"
                    : "border border-foreground/20 text-foreground/50 hover:bg-foreground/5"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
