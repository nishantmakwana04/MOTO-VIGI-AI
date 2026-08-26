"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRisk } from "@/context/RiskContext";
import { calculateEAR, calculateMAR, isHeadBowed, LEFT_EYE, RIGHT_EYE, MOUTH, EAR_THRESHOLD, MAR_THRESHOLD } from "@/lib/cvEngine";

export default function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { setScore, addEarData, incrementYawn, incrementMicrosleep } = useRisk();
  const [isLoading, setIsLoading] = useState(true);

  // States for tracking intervals
  const sleepFrames = useRef(0);
  const yawnFrames = useRef(0);
  const lastScoreUpdate = useRef(Date.now());
  const requestRef = useRef<number>(undefined as any);

  useEffect(() => {
    if (!videoRef.current || !canvasRef.current) return;

    let isComponentMounted = true;
    let faceMesh: any;

    // Dynamically inject the script
    if (typeof window !== 'undefined' && !document.getElementById('facemesh-script')) {
      const script = document.createElement('script');
      script.id = 'facemesh-script';
      script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js";
      script.crossOrigin = "anonymous";
      document.body.appendChild(script);
    }

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((e) => {
            console.warn("Video play interrupted (benign error):", e);
          });

          const processFrame = async () => {
            if (!isComponentMounted) return;
            if (videoRef.current && videoRef.current.readyState >= 2 && faceMesh) {
              await faceMesh.send({ image: videoRef.current });
            }
            requestRef.current = requestAnimationFrame(processFrame);
          };
          
          processFrame();
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    };

    const initFaceMesh = () => {
      // @ts-ignore
      if (typeof window === "undefined" || !window.FaceMesh) {
        if (isComponentMounted) {
          setTimeout(initFaceMesh, 500); // Retry every 500ms
        }
        return;
      }

      // @ts-ignore
      faceMesh = new window.FaceMesh({
        locateFile: (file: string) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        },
      });

      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      faceMesh.onResults((results: any) => {
        if (!isComponentMounted) return;
        setIsLoading(false);
        
        const videoElement = videoRef.current;
        const canvasElement = canvasRef.current;
        if (!videoElement || !canvasElement) return;

        const videoWidth = videoElement.videoWidth;
        const videoHeight = videoElement.videoHeight;
        
        if (videoWidth === 0 || videoHeight === 0) return;

        const canvasCtx = canvasElement.getContext("2d");
        if (!canvasCtx) return;

        canvasElement.width = videoWidth;
        canvasElement.height = videoHeight;
        
        canvasCtx.save();
        canvasCtx.clearRect(0, 0, videoWidth, videoHeight);
        
        // Draw video frame mirrored
        canvasCtx.translate(videoWidth, 0);
        canvasCtx.scale(-1, 1);
        canvasCtx.drawImage(results.image, 0, 0, videoWidth, videoHeight);

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          const landmarks = results.multiFaceLandmarks[0];
          
          // Process EAR
          const ear = calculateEAR(landmarks, LEFT_EYE, RIGHT_EYE);
          const headBowed = isHeadBowed(landmarks);
          
          // Throttle chart updates
          if (Date.now() - lastScoreUpdate.current > 500) {
            addEarData(ear);
            lastScoreUpdate.current = Date.now();
          }

          // Detect sleep if eyes are closed, regardless of head position
          // This ensures we catch "head down with eyes closed" and "head falling to side"
          if (ear < EAR_THRESHOLD) {
            sleepFrames.current += 1;
            // Only penalize after a solid second of eyes closed
            if (sleepFrames.current > 30) {
              setScore((prev) => Math.min(100, prev + 2));
              if (sleepFrames.current === 45) { // ~1.5 seconds
                incrementMicrosleep(); 
              }
            }
          } else {
            // Gradually reset
            sleepFrames.current = Math.max(0, sleepFrames.current - 2);
            setScore((prev) => Math.max(0, prev - 0.1));
          }

          // Process MAR (Yawning)
          const mar = calculateMAR(landmarks, MOUTH);
          if (mar > MAR_THRESHOLD) {
            yawnFrames.current += 1;
            if (yawnFrames.current === 15) {
              incrementYawn();
              setScore((prev) => Math.min(100, prev + 15)); 
            }
          } else {
            yawnFrames.current = 0;
          }
        }
        canvasCtx.restore();
      });

      startCamera(); // Only start camera after faceMesh is instantiated
    };

    initFaceMesh();

    return () => {
      isComponentMounted = false;
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
      if (faceMesh) {
        faceMesh.close();
      }
    };
  }, [addEarData, incrementMicrosleep, incrementYawn, setScore]);

  return (
    <div className="relative w-full aspect-video glass-panel overflow-hidden">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
          <div className="text-brand-green font-mono animate-pulse">Initializing Neural Engine...</div>
        </div>
      )}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        autoPlay
        muted
      />
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover z-10 relative"
      />
      
      {/* HUD Overlay */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="absolute top-4 left-4 border-l-2 border-brand-green pl-2">
          <p className="text-[10px] text-brand-green uppercase tracking-widest font-mono">SYS.STAT: ONLINE</p>
          <p className="text-[10px] text-brand-green uppercase tracking-widest font-mono">MDL: FACE_MESH</p>
        </div>
        
        <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-brand-green"></div>
        <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-brand-green"></div>
        <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-brand-green"></div>
      </div>
    </div>
  );
}
