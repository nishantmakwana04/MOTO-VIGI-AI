"use client";

import React, { useState, useRef } from "react";
import { Camera, Mic, Zap, CheckCircle, XCircle, Play, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  onTripStarted: () => void;
}

type PermStatus = "idle" | "requesting" | "granted" | "denied";

export default function TripStartOverlay({ onTripStarted }: Props) {
  const [cameraStatus, setCameraStatus] = useState<PermStatus>("idle");
  const [micStatus, setMicStatus] = useState<PermStatus>("idle");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const requestCamera = async () => {
    setCameraStatus("requesting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
      setCameraStatus("granted");
    } catch {
      setCameraStatus("denied");
    }
  };

  const requestMic = async () => {
    setMicStatus("requesting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the audio track immediately — we just needed the permission grant
      s.getTracks().forEach((t) => t.stop());
      setMicStatus("granted");
    } catch {
      setMicStatus("denied");
    }
  };

  const canStart = cameraStatus === "granted";

  const handleBeginTrip = () => {
    // Stop the preview stream — CameraView will open its own
    stream?.getTracks().forEach((t) => t.stop());
    onTripStarted();
  };

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-background transition-colors duration-500">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-foreground/3 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-panel p-10 rounded-[32px] max-w-md w-full mx-4 flex flex-col items-center text-center"
      >
        {/* Logo */}
        <div className="w-16 h-16 rounded-full bg-foreground/5 border border-panel-border flex items-center justify-center mb-6">
          <Zap className="w-8 h-8 text-foreground" />
        </div>

        <h1 className="text-2xl font-medium tracking-wide mb-2">Ready to Drive?</h1>
        <p className="text-foreground/50 text-sm font-medium mb-10 leading-relaxed">
          Grant access to camera and microphone to begin<br />
          real-time monitoring and voice commands.
        </p>

        {/* Camera preview */}
        {cameraStatus === "granted" && (
          <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black mb-6 border border-panel-border">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          </div>
        )}

        {/* Permission buttons */}
        <div className="flex flex-col gap-3 w-full mb-8">
          <PermissionRow
            icon={Camera}
            label="Camera Access"
            sublabel="Required for fatigue detection"
            status={cameraStatus}
            onRequest={requestCamera}
            required
          />
          <PermissionRow
            icon={Mic}
            label="Microphone Access"
            sublabel="Optional — enables voice commands"
            status={micStatus}
            onRequest={requestMic}
          />
        </div>

        {/* Denied warning */}
        {(cameraStatus === "denied" || micStatus === "denied") && (
          <div className="flex items-center gap-2 text-brand-warn text-xs font-medium mb-6 text-center px-4">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {cameraStatus === "denied"
              ? "Camera is required. Please allow access in browser settings and refresh."
              : "Microphone denied — voice commands will be unavailable."}
          </div>
        )}

        {/* Begin Trip */}
        <button
          onClick={handleBeginTrip}
          disabled={!canStart}
          className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-medium text-lg transition-all ${
            canStart
              ? "bg-foreground text-background hover:opacity-90 cursor-pointer"
              : "bg-foreground/10 text-foreground/30 cursor-not-allowed"
          }`}
        >
          <Play className="w-5 h-5" />
          Begin Trip
        </button>

        {!canStart && (
          <p className="text-xs text-foreground/30 mt-3 font-medium">
            Camera access is required to start monitoring
          </p>
        )}
      </motion.div>
    </div>
  );
}

function PermissionRow({
  icon: Icon, label, sublabel, status, onRequest, required,
}: {
  icon: any; label: string; sublabel: string; status: PermStatus;
  onRequest: () => void; required?: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-2xl border border-panel-border glass-panel">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${
          status === "granted" ? "bg-brand-safe/10" : "bg-foreground/5"
        }`}>
          <Icon className={`w-4 h-4 ${status === "granted" ? "text-brand-safe" : "text-foreground/50"}`} />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium">
            {label} {required && <span className="text-brand-danger text-xs">*</span>}
          </p>
          <p className="text-xs text-foreground/40 font-medium">{sublabel}</p>
        </div>
      </div>

      {status === "idle" && (
        <button
          onClick={onRequest}
          className="px-4 py-1.5 rounded-full border border-foreground/20 text-xs font-medium hover:bg-foreground/5 transition-colors"
        >
          Allow
        </button>
      )}
      {status === "requesting" && (
        <span className="text-xs text-foreground/40 font-medium animate-pulse">Waiting…</span>
      )}
      {status === "granted" && <CheckCircle className="w-5 h-5 text-brand-safe" />}
      {status === "denied" && <XCircle className="w-5 h-5 text-brand-danger" />}
    </div>
  );
}
