"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, User, Mail, Shield, LogOut, Sun, Moon, Settings, Car } from "lucide-react";
import { motion } from "framer-motion";
import { getUserDocument, updateUserDocument, logoutUser } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ProfilePage() {
  const [isDark, setIsDark] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");

  // Load user data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const result = await getUserDocument(currentUser.uid);
        if (result.success && result.data) {
          setUserData(result.data);
          setEditName(result.data.fullName || "");
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Toggle Theme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const handleSaveProfile = async () => {
    if (user && editName) {
      const result = await updateUserDocument(user.uid, { fullName: editName });
      if (result.success) {
        setUserData({ ...userData, fullName: editName });
        setEditing(false);
      }
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen text-foreground p-6 md:p-10 font-sans transition-colors duration-500 bg-transparent flex flex-col max-w-[1000px] mx-auto">
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-10 flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="w-10 h-10 rounded-full hover:bg-foreground/5 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground/70" />
          </Link>
          <div>
            <h1 className="text-xl font-medium tracking-wide">Operator Profile</h1>
            <p className="text-foreground/50 text-xs tracking-widest uppercase mt-1">ID: {userData?.uid?.slice(0, 8) || "Loading..."}</p>
          </div>
        </div>
      </motion.header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Sidebar - Profile Summary */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-4 flex flex-col gap-6"
        >
          <div className="glass-panel p-8 rounded-[32px] flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-foreground/5 border border-panel-border flex items-center justify-center mb-6">
              <User className="w-10 h-10 text-foreground/50" />
            </div>
            {editing ? (
              <div className="w-full mb-6">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-foreground/5 border border-foreground/20 rounded-xl px-4 py-2 text-foreground text-center focus:outline-none focus:border-foreground"
                />
                <div className="flex gap-2 mt-2 justify-center">
                  <button
                    onClick={handleSaveProfile}
                    className="px-4 py-2 rounded-full bg-foreground text-background text-xs font-medium hover:opacity-90"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => { setEditing(false); setEditName(userData?.fullName || ""); }}
                    className="px-4 py-2 rounded-full border border-foreground/20 text-xs font-medium hover:bg-foreground/5"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-light tracking-wide mb-1">{userData?.fullName || "Loading..."}</h2>
                <p className="text-sm text-foreground/50 tracking-widest uppercase font-medium mb-6">{userData?.role || "Operator"}</p>
                <button
                  onClick={() => setEditing(true)}
                  className="text-xs text-foreground/50 hover:text-foreground mb-6 underline"
                >
                  Edit Profile
                </button>
              </>
            )}
            
            <div className="w-full flex flex-col gap-3 text-sm text-left">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-foreground/5">
                <Mail className="w-4 h-4 text-foreground/50" />
                <span className="font-mono">{userData?.email || user?.email || "Loading..."}</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-foreground/5">
                <Shield className="w-4 h-4 text-brand-safe" />
                <span className="font-mono text-brand-safe">Active Clearance</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Content - Settings & Stats */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-8 flex flex-col gap-6"
        >
          {/* Driver Stats */}
          <div className="glass-panel p-8 rounded-[32px]">
            <h3 className="text-sm text-foreground/50 uppercase tracking-widest mb-6 font-medium flex items-center gap-2">
              <Car className="w-4 h-4" /> Lifetime Telematics
            </h3>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-foreground/50 uppercase tracking-widest mb-2 font-medium">Total Hours</p>
                <p className="text-3xl font-light">{userData?.totalHours || 0}</p>
              </div>
              <div>
                <p className="text-xs text-foreground/50 uppercase tracking-widest mb-2 font-medium">Safety Score</p>
                <p className="text-3xl font-light text-brand-safe">{userData?.safetyScore || 100}%</p>
              </div>
              <div>
                <p className="text-xs text-foreground/50 uppercase tracking-widest mb-2 font-medium">Incidents</p>
                <p className="text-3xl font-light">{userData?.incidents || 0}</p>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="glass-panel p-8 rounded-[32px] flex-1">
            <h3 className="text-sm text-foreground/50 uppercase tracking-widest mb-6 font-medium flex items-center gap-2">
              <Settings className="w-4 h-4" /> System Preferences
            </h3>
            
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between p-4 rounded-2xl border border-panel-border hover:bg-foreground/5 transition-colors">
                <div>
                  <p className="font-medium">Interface Theme</p>
                  <p className="text-xs text-foreground/50 mt-1">Switch between Light and Dark mode UI</p>
                </div>
                <button 
                  onClick={() => setIsDark(!isDark)}
                  className="p-3 rounded-full bg-foreground/5 hover:bg-foreground/10 transition-colors"
                >
                  {isDark ? <Moon className="w-5 h-5 text-foreground" /> : <Sun className="w-5 h-5 text-foreground" />}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl border border-panel-border">
                <div>
                  <p className="font-medium">Baseline Calibration</p>
                  <p className="text-xs text-foreground/50 mt-1">Recalibrate facial geometry for accuracy</p>
                </div>
                <button className="px-4 py-2 rounded-full border border-panel-border text-xs font-medium uppercase tracking-widest hover:bg-foreground/5 transition-colors">
                  Recalibrate
                </button>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-panel-border">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full p-4 rounded-2xl bg-brand-danger/10 text-brand-danger hover:bg-brand-danger/20 transition-colors font-medium"
              >
                <LogOut className="w-5 h-5" />
                Sign Out / Lock System
              </button>
            </div>
          </div>
        </motion.div>

      </main>
    </div>
  );
}
