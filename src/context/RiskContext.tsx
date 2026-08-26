"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";

export type RiskState = "safe" | "warning" | "critical";

export interface TripEvent {
  time: string;
  type: "microsleep" | "yawn" | "warning" | "critical" | "sos";
  riskScore: number;
}

interface MetricPoint {
  time: string;
  value: number;
}

interface RiskContextType {
  score: number;
  riskScore: number; // alias for score (backward compat)
  setScore: (score: number | ((prev: number) => number)) => void;
  state: RiskState;
  earHistory: MetricPoint[];
  addEarData: (value: number) => void;
  yawnCount: number;
  incrementYawn: () => void;
  microsleeps: number;
  incrementMicrosleep: () => void;
  resetTrip: () => void;
  // Trip session
  sessionStartTime: Date;
  tripEvents: TripEvent[];
  addTripEvent: (type: TripEvent["type"]) => void;
  sessionDurationSecs: number;
}

const RiskContext = createContext<RiskContextType | undefined>(undefined);

export const RiskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [score, setScore] = useState<number>(0);
  const [earHistory, setEarHistory] = useState<MetricPoint[]>([]);
  const [yawnCount, setYawnCount] = useState<number>(0);
  const [microsleeps, setMicrosleeps] = useState<number>(0);
  const [tripEvents, setTripEvents] = useState<TripEvent[]>([]);
  const [sessionStartTime] = useState<Date>(new Date());
  const [sessionDurationSecs, setSessionDurationSecs] = useState(0);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  const state: RiskState = score > 70 ? "critical" : score > 30 ? "warning" : "safe";

  // Session timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionDurationSecs((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addEarData = useCallback((value: number) => {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setEarHistory((prev) => {
      const newHistory = [...prev, { time, value }];
      if (newHistory.length > 30) return newHistory.slice(newHistory.length - 30);
      return newHistory;
    });
  }, []);

  const addTripEvent = useCallback((type: TripEvent["type"]) => {
    const time = new Date().toLocaleTimeString([], { hour12: true, hour: "2-digit", minute: "2-digit" });
    setTripEvents((prev) => [...prev, { time, type, riskScore: Math.round(scoreRef.current) }]);
  }, []);

  const incrementYawn = useCallback(() => {
    setYawnCount((prev) => prev + 1);
    addTripEvent("yawn");
  }, [addTripEvent]);

  const incrementMicrosleep = useCallback(() => {
    setMicrosleeps((prev) => prev + 1);
    addTripEvent("microsleep");
  }, [addTripEvent]);

  const resetTrip = useCallback(() => {
    setScore(0);
    setEarHistory([]);
    setYawnCount(0);
    setMicrosleeps(0);
    setTripEvents([]);
    setSessionDurationSecs(0);
  }, []);

  return (
    <RiskContext.Provider
      value={{
        score,
        riskScore: score,
        setScore,
        state,
        earHistory,
        addEarData,
        yawnCount,
        incrementYawn,
        microsleeps,
        incrementMicrosleep,
        resetTrip,
        sessionStartTime,
        tripEvents,
        addTripEvent,
        sessionDurationSecs,
      }}
    >
      {children}
    </RiskContext.Provider>
  );
};

export const useRisk = () => {
  const context = useContext(RiskContext);
  if (!context) throw new Error("useRisk must be used within a RiskProvider");
  return context;
};
