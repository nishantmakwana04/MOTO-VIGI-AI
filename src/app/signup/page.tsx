"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, User, ShieldCheck, Eye, EyeOff, CheckCircle, XCircle, X, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { signUpWithEmail, createUserDocument } from "@/lib/firebase";

// ─── Terms Modal ──────────────────────────────────────────────────────────────
function TermsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-panel rounded-[28px] max-w-lg w-full max-h-[80vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-8 pt-8 pb-4 border-b border-panel-border">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-foreground/50" />
            <h2 className="text-lg font-medium tracking-wide">Terms & Conditions</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-foreground/10 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-8 py-6 space-y-6 text-sm text-foreground/70 leading-relaxed">
          <Section title="1. Purpose of This Application">
            The Driver Risk Intelligence System ("the App") is a real-time fatigue and attention monitoring tool designed to assist drivers in staying alert. It is intended as a supplementary safety aid only and does <strong className="text-foreground">not replace</strong> responsible, attentive driving.
          </Section>

          <Section title="2. Camera & Microphone Access">
            <ul className="list-disc pl-4 space-y-1">
              <li>The App requests access to your device camera solely for real-time facial landmark analysis.</li>
              <li>Video frames are <strong className="text-foreground">processed entirely on your device</strong> using WebAssembly (MediaPipe). No video or image data is ever transmitted, stored, or recorded.</li>
              <li>Microphone access is optional and used only for local voice command recognition via the Web Speech API. No audio is sent to external servers.</li>
            </ul>
          </Section>

          <Section title="3. Privacy & Data Policy">
            <ul className="list-disc pl-4 space-y-1">
              <li>This App operates <strong className="text-foreground">100% offline</strong>. All analysis is performed client-side.</li>
              <li>No personal data, biometric data, location data, or usage analytics are collected, stored, or shared with any third party.</li>
              <li>Geolocation data (used for the Nearby Places feature) is accessed only on-demand and is not stored beyond the active session.</li>
              <li>Trip report data exists only in memory and is erased when you close the browser tab.</li>
            </ul>
          </Section>

          <Section title="4. Emergency SOS Feature">
            <ul className="list-disc pl-4 space-y-1">
              <li>The Emergency SOS feature is a convenience tool that opens Google Maps or initiates a phone call.</li>
              <li>It does <strong className="text-foreground">not automatically contact emergency services</strong>. The user must confirm any action.</li>
              <li>The App is not liable for any failure to connect to emergency services in an actual emergency.</li>
            </ul>
          </Section>

          <Section title="5. Limitations of Liability">
            <ul className="list-disc pl-4 space-y-1">
              <li>The App provides risk assessments based on computer vision algorithms, which may not be 100% accurate in all conditions.</li>
              <li>Alerts and warnings are advisory only. The driver retains full responsibility for safe vehicle operation at all times.</li>
              <li>The developers are not liable for any accidents, injuries, or damages arising from reliance on this application.</li>
            </ul>
          </Section>

          <Section title="6. Driving Safety Rules">
            <ul className="list-disc pl-4 space-y-1">
              <li>You must never interact with the app interface while the vehicle is in motion.</li>
              <li>All configuration should be done before starting your journey.</li>
              <li>If you receive a fatigue alert, you agree to pull over safely at the earliest opportunity.</li>
              <li>This app is not intended for use by drivers under the legal driving age.</li>
            </ul>
          </Section>

          <Section title="7. Acceptance">
            By checking "I agree to the Terms and Conditions" and registering, you confirm that you have read, understood, and accept these terms in their entirety.
          </Section>

          <p className="text-xs text-foreground/30 font-medium pt-2">Last updated: May 2026 · Driver Intelligence System</p>
        </div>

        <div className="px-8 pb-8 pt-4 border-t border-panel-border">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-foreground text-background font-medium hover:opacity-90 transition-opacity"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <div>{children}</div>
    </div>
  );
}

// ─── Password Rule ────────────────────────────────────────────────────────────
function PasswordRule({ met, label }: { met: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 text-xs font-medium transition-colors ${met ? "text-brand-safe" : "text-foreground/40"}`}>
      {met ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
      {label}
    </div>
  );
}

// ─── Main Signup Page ─────────────────────────────────────────────────────────
export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasLetter && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setError("Password must be at least 8 characters with both letters and numbers.");
      return;
    }
    if (!acceptedTerms) {
      setError("You must accept the Terms and Conditions to register.");
      return;
    }
    setError("");
    setLoading(true);

    const result = await signUpWithEmail(email, password);
    if (result.success && result.user) {
      const docResult = await createUserDocument(result.user, { fullName, email });
      if (docResult.success) {
        window.location.href = "/dashboard";
      } else {
        setError("Account created but profile setup failed. Please contact support.");
        setLoading(false);
      }
    } else {
      setError(result.error || "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-foreground/5 rounded-full blur-[100px] pointer-events-none" />

      <AnimatePresence>
        {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
      </AnimatePresence>

      <div className="w-full max-w-md z-10 my-8">
        <Link href="/" className="inline-flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors mb-8 font-medium text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Hub
        </Link>

        <div className="glass-panel p-10 rounded-[32px]">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-12 h-12 rounded-full bg-foreground/5 border border-panel-border flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6 text-foreground" />
            </div>
            <h1 className="text-2xl font-light tracking-wide">Operator Registration</h1>
            <p className="text-foreground/50 mt-2 text-sm font-medium">Create a profile to begin monitoring.</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div>
              <label className="block text-xs text-foreground/70 uppercase tracking-widest mb-2 font-medium">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-foreground/40" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => { setFullName(e.target.value); setError(""); }}
                  className="w-full bg-foreground/5 border border-foreground/20 rounded-2xl pl-12 pr-4 py-4 text-foreground placeholder-foreground/30 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                  placeholder="Jane Doe"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs text-foreground/70 uppercase tracking-widest mb-2 font-medium">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-foreground/40" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  className="w-full bg-foreground/5 border border-foreground/20 rounded-2xl pl-12 pr-4 py-4 text-foreground placeholder-foreground/30 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                  placeholder="driver@fleet.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-foreground/70 uppercase tracking-widest mb-2 font-medium">Passcode</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-foreground/40" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className={`w-full bg-foreground/5 border rounded-2xl pl-12 pr-12 py-4 text-foreground placeholder-foreground/30 focus:outline-none focus:ring-1 transition-all ${
                    password.length > 0 && !isPasswordValid
                      ? "border-brand-danger focus:border-brand-danger focus:ring-brand-danger"
                      : password.length > 0 && isPasswordValid
                      ? "border-brand-safe focus:border-brand-safe focus:ring-brand-safe"
                      : "border-foreground/20 focus:border-foreground focus:ring-foreground"
                  }`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-foreground/40 hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <PasswordRule met={hasMinLength} label="At least 8 characters" />
                  <PasswordRule met={hasLetter} label="Contains a letter" />
                  <PasswordRule met={hasNumber} label="Contains a number" />
                </div>
              )}
            </div>

            {/* Terms & Conditions Checkbox */}
            <div className="flex items-start gap-3 p-4 rounded-2xl border border-panel-border bg-foreground/3">
              <input
                type="checkbox"
                id="terms"
                checked={acceptedTerms}
                onChange={(e) => { setAcceptedTerms(e.target.checked); setError(""); }}
                className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-foreground shrink-0"
              />
              <label htmlFor="terms" className="text-sm text-foreground/70 leading-relaxed cursor-pointer">
                I have read and agree to the{" "}
                <button
                  type="button"
                  onClick={() => setShowTerms(true)}
                  className="text-foreground underline underline-offset-2 hover:opacity-70 transition-opacity font-medium"
                >
                  Terms and Conditions
                </button>
                , including the privacy and safety policy.
              </label>
            </div>

            {error && (
              <p className="text-brand-danger text-xs font-medium text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={!acceptedTerms || !isPasswordValid || loading}
              className={`w-full font-medium rounded-full py-4 transition-all ${
                acceptedTerms && isPasswordValid && !loading
                  ? "bg-foreground text-background hover:opacity-90 cursor-pointer"
                  : "bg-foreground/10 text-foreground/30 cursor-not-allowed"
              }`}
            >
              {loading ? "Processing..." : "Register Operator"}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-foreground/50 font-medium">
            Already have clearance?{" "}
            <Link href="/login" className="text-foreground hover:underline">
              Login here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
