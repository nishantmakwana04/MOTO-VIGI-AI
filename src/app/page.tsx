"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Eye, Activity, ChevronRight, Zap, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <div className="min-h-screen text-foreground font-sans transition-colors duration-500 bg-transparent flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-panel-border/50 sticky top-0 z-50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="text-foreground w-5 h-5" />
            <span className="font-medium text-lg tracking-wide">Driver Intelligence</span>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-full hover:bg-foreground/5 transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5 text-foreground/70" /> : <Moon className="w-5 h-5 text-foreground/70" />}
            </button>
            <div className="w-px h-5 bg-foreground/10"></div>
            <Link href="/login" className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/signup" className="text-sm bg-foreground text-background px-6 py-2.5 rounded-full font-medium hover:opacity-90 transition-opacity">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-32 flex flex-col items-center justify-center text-center">
        <motion.div 
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-foreground/10 text-foreground/70 text-xs font-medium uppercase tracking-widest mb-8 bg-foreground/5">
            <span className="w-2 h-2 rounded-full bg-brand-safe animate-pulse"></span>
            System Online
          </div>
          
          <h1 className="text-6xl md:text-8xl font-light mb-8 tracking-tight leading-tight">
            Autonomous <br className="hidden md:block"/>
            <span className="font-medium">Safety Monitoring.</span>
          </h1>
          
          <p className="text-xl text-foreground/50 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            Advanced behavioral analysis and fatigue prediction running entirely on the edge. No cloud processing. Zero latency.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login" className="w-full sm:w-auto px-8 py-4 bg-foreground text-background font-medium rounded-full flex items-center justify-center gap-2 hover:scale-105 transition-transform">
              Launch Dashboard
            </Link>
            <Link href="#features" className="w-full sm:w-auto px-8 py-4 border border-panel-border text-foreground font-medium rounded-full flex items-center justify-center hover:bg-foreground/5 transition-colors">
              Explore Tech
            </Link>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          id="features" 
          className="mt-40 grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left"
        >
          <FeatureCard 
            icon={Eye}
            title="Facial Telemetry"
            description="Measures percentage of eye closure and yaw rates over time to estimate fatigue progression before microsleeps occur."
          />
          <FeatureCard 
            icon={Activity}
            title="Predictive AI"
            description="Calculates a real-time risk state using multi-factor behavioral analysis to trigger intelligent preventative interventions."
          />
          <FeatureCard 
            icon={Shield}
            title="Edge Processing"
            description="All computer vision processing happens locally on your device via WebAssembly. Absolute privacy by design."
          />
        </motion.div>
      </main>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: any) {
  return (
    <div className="glass-panel p-10 hover:bg-foreground/5 transition-colors cursor-default">
      <div className="w-12 h-12 rounded-full bg-foreground/5 border border-panel-border flex items-center justify-center mb-6">
        <Icon className="w-5 h-5 text-foreground/70" />
      </div>
      <h3 className="text-xl font-medium mb-3">{title}</h3>
      <p className="text-foreground/50 leading-relaxed font-light">{description}</p>
    </div>
  );
}
