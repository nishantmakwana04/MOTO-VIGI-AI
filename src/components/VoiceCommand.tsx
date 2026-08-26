"use client";

import React, { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onEndTrip?: () => void;
  onWaterBreakDone?: () => void;
}

type SpeechRecognitionType = any;

export default function VoiceCommand({ onEndTrip, onWaterBreakDone }: Props) {
  const router = useRouter();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [feedback, setFeedback] = useState("");
  const [supported, setSupported] = useState(true);
  const [recognition, setRecognition] = useState<SpeechRecognitionType>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event: any) => {
      const last = event.results[event.results.length - 1];
      const text = last[0].transcript.toLowerCase().trim();
      setTranscript(text);
      if (last.isFinal) {
        processCommand(text);
      }
    };

    rec.onend = () => setListening(false);
    setRecognition(rec);
  }, []);

  const processCommand = useCallback(
    (text: string) => {
      const speak = (msg: string) => {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(msg);
          u.rate = 0.95;
          window.speechSynthesis.speak(u);
        }
      };

      if (text.includes("find restaurant") || text.includes("nearby restaurant")) {
        setFeedback("Opening nearby restaurants...");
        speak("Finding nearby restaurants");
        router.push("/nearby?cat=restaurant");
      } else if (text.includes("find cafe") || text.includes("find coffee")) {
        setFeedback("Opening cafes...");
        speak("Finding nearby cafes");
        router.push("/nearby?cat=cafe");
      } else if (text.includes("find hospital") || text.includes("find clinic")) {
        setFeedback("Opening hospitals...");
        speak("Finding nearest hospital");
        router.push("/nearby?cat=hospital");
      } else if (text.includes("find petrol") || text.includes("find fuel") || text.includes("find gas")) {
        setFeedback("Opening petrol stations...");
        speak("Finding nearby petrol stations");
        router.push("/nearby?cat=fuel");
      } else if (text.includes("water break") || text.includes("break done") || text.includes("i drank")) {
        setFeedback("Water break logged!");
        speak("Great! Water break logged. Stay hydrated.");
        onWaterBreakDone?.();
      } else if (text.includes("map") || text.includes("navigate") || text.includes("navigation") || text.includes("nearby") || text.includes("where am i")) {
        setFeedback("Opening map...");
        speak("Opening map");
        router.push("/nearby");
      } else if (text.includes("end trip") || text.includes("stop trip") || text.includes("finish trip")) {
        setFeedback("Ending trip...");
        speak("Generating your trip report");
        onEndTrip?.();
      } else if (text.includes("risk") || text.includes("how am i") || text.includes("my status")) {
        setFeedback("Reading risk status...");
        speak("I'll read your risk level. Check the risk meter on screen.");
      } else if (text.includes("leaderboard") || text.includes("rankings")) {
        setFeedback("Opening leaderboard...");
        speak("Opening safety rankings");
        router.push("/leaderboard");
      } else {
        setFeedback(`Heard: "${text}"`);
      }

      setTimeout(() => setFeedback(""), 3000);
    },
    [router, onEndTrip, onWaterBreakDone]
  );

  const toggleListening = () => {
    if (!recognition) return;
    if (listening) {
      recognition.stop();
      setListening(false);
    } else {
      recognition.start();
      setListening(true);
      setTranscript("");
    }
  };

  if (!supported) return null;

  return (
    <div className="relative">
      <button
        onClick={toggleListening}
        title="Voice Commands"
        className={`flex items-center gap-2 px-4 py-2.5 rounded-full transition-all text-sm font-medium border ${
          listening
            ? "border-brand-safe bg-brand-safe/10 text-brand-safe animate-pulse"
            : "border-panel-border hover:bg-foreground/5"
        }`}
      >
        {listening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-foreground/50" />}
        <span className="hidden md:block">{listening ? "Listening…" : "Voice"}</span>
      </button>

      {/* Feedback toast */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            className="absolute top-12 right-0 glass-panel px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap z-50 border-brand-safe/30 text-brand-safe"
          >
            {feedback}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
