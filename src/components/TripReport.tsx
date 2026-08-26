"use client";

import React, { useState } from "react";
import { useRisk } from "@/context/RiskContext";
import { FileDown, X, Star, AlertTriangle, Zap, Clock, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function getSafetyGrade(microsleeps: number, yawnCount: number, tripEvents: any[]) {
  const sosEvents = tripEvents.filter((e) => e.type === "sos").length;
  if (sosEvents > 0 || microsleeps >= 3) return { grade: "D", color: "#f87171", label: "High Risk" };
  if (microsleeps === 2 || yawnCount >= 10) return { grade: "C", color: "#fbbf24", label: "Moderate Risk" };
  if (microsleeps === 1 || yawnCount >= 6) return { grade: "B", color: "#60a5fa", label: "Low Risk" };
  if (yawnCount >= 3) return { grade: "A", color: "#34d399", label: "Alert" };
  return { grade: "A+", color: "#34d399", label: "Excellent" };
}

function formatDuration(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

interface Props {
  onClose: () => void;
}

export default function TripReport({ onClose }: Props) {
  const { yawnCount, microsleeps, sessionStartTime, tripEvents, sessionDurationSecs, score } = useRisk();
  const [downloading, setDownloading] = useState(false);
  const grade = getSafetyGrade(microsleeps, yawnCount, tripEvents);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pageW = doc.internal.pageSize.getWidth();
      let y = 20;

      // Header
      doc.setFillColor(10, 10, 10);
      doc.rect(0, 0, pageW, 40, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("DRIVER INTELLIGENCE SYSTEM", pageW / 2, 15, { align: "center" });
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(150, 150, 150);
      doc.text("Trip Safety Report", pageW / 2, 24, { align: "center" });
      doc.text(`Generated: ${new Date().toLocaleString()}`, pageW / 2, 32, { align: "center" });

      y = 55;

      // Safety Grade
      const gradeColor = grade.grade.startsWith("A") ? [52, 211, 153] : grade.grade === "B" ? [96, 165, 250] : grade.grade === "C" ? [251, 191, 36] : [248, 113, 113];
      doc.setFillColor(gradeColor[0], gradeColor[1], gradeColor[2]);
      doc.roundedRect(pageW / 2 - 20, y, 40, 22, 5, 5, "F");
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text(grade.grade, pageW / 2, y + 13, { align: "center" });
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Safety Rating: ${grade.label}`, pageW / 2, y + 30, { align: "center" });

      y = 95;

      // Session Info
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("SESSION SUMMARY", 15, y);
      y += 8;
      doc.setDrawColor(220, 220, 220);
      doc.line(15, y, pageW - 15, y);
      y += 8;

      const summaryRows = [
        ["Trip Start", sessionStartTime.toLocaleTimeString()],
        ["Duration", formatDuration(sessionDurationSecs)],
        ["Final Risk Score", `${Math.round(score)} / 100`],
        ["Yawn Events", String(yawnCount)],
        ["Microsleeps Detected", String(microsleeps)],
        ["SOS Alerts", String(tripEvents.filter((e) => e.type === "sos").length)],
      ];

      doc.setFontSize(10);
      summaryRows.forEach(([label, val]) => {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);
        doc.text(label, 15, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 30, 30);
        doc.text(val, 100, y);
        y += 8;
      });

      // Event Log
      if (tripEvents.length > 0) {
        y += 8;
        doc.setFontSize(13);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 30, 30);
        doc.text("EVENT LOG", 15, y);
        y += 8;
        doc.setDrawColor(220, 220, 220);
        doc.line(15, y, pageW - 15, y);
        y += 8;

        tripEvents.slice(-20).forEach((ev) => {
          if (y > 260) {
            doc.addPage();
            y = 20;
          }
          const typeColors: Record<string, number[]> = {
            microsleep: [248, 113, 113],
            sos: [220, 38, 38],
            warning: [251, 191, 36],
            yawn: [96, 165, 250],
            critical: [248, 113, 113],
          };
          const c = typeColors[ev.type] || [150, 150, 150];
          doc.setFillColor(c[0], c[1], c[2]);
          doc.roundedRect(15, y - 4, 18, 6, 1, 1, "F");
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(7);
          doc.setFont("helvetica", "bold");
          doc.text(ev.type.toUpperCase(), 24, y, { align: "center" });
          doc.setTextColor(80, 80, 80);
          doc.setFontSize(9);
          doc.setFont("helvetica", "normal");
          doc.text(`${ev.time}`, 38, y);
          doc.text(`Risk: ${ev.riskScore}`, 100, y);
          y += 8;
        });
      }

      // Footer
      doc.setFillColor(10, 10, 10);
      doc.rect(0, 280, pageW, 17, "F");
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(8);
      doc.text("Driver Intelligence System — Offline AI Monitoring", pageW / 2, 290, { align: "center" });

      doc.save(`trip-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error("PDF error:", err);
    } finally {
      setDownloading(false);
    }
  };

  const grade2 = getSafetyGrade(microsleeps, yawnCount, tripEvents);

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-panel p-8 rounded-[32px] max-w-lg w-full"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-medium tracking-wide">Trip Report</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-foreground/10 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grade */}
        <div className="flex flex-col items-center py-6 mb-6 rounded-2xl border border-panel-border">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mb-3 text-3xl font-bold text-black"
            style={{ backgroundColor: grade2.color }}
          >
            {grade2.grade}
          </div>
          <p className="text-foreground/70 text-sm font-medium">{grade2.label}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <StatRow icon={Clock} label="Duration" value={formatDuration(sessionDurationSecs)} />
          <StatRow icon={Zap} label="Risk Score" value={`${Math.round(score)}/100`} />
          <StatRow icon={AlertTriangle} label="Microsleeps" value={String(microsleeps)} danger={microsleeps > 0} />
          <StatRow icon={Shield} label="Yawns" value={String(yawnCount)} warning={yawnCount > 3} />
        </div>

        {/* Event count */}
        <p className="text-xs text-foreground/40 text-center mb-6 font-medium">
          {tripEvents.length} events recorded this session
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={downloadPDF}
            disabled={downloading}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-foreground/10 text-foreground font-medium hover:bg-foreground/20 transition-colors"
          >
            <FileDown className="w-5 h-5" />
            {downloading ? "Generating PDF…" : "Download PDF Report"}
          </button>

          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-foreground text-background font-medium hover:opacity-90 transition-opacity"
          >
            Finish & Logout
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function StatRow({ icon: Icon, label, value, danger, warning }: any) {
  let color = "text-foreground";
  if (danger) color = "text-brand-danger";
  if (warning) color = "text-brand-warn";
  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1">
      <div className="flex items-center gap-2 text-foreground/50 text-xs font-medium uppercase tracking-widest">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <div className={`text-xl font-light ${color}`}>{value}</div>
    </div>
  );
}
