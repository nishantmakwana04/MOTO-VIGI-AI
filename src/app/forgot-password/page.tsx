"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, KeyRound } from "lucide-react";
import { resetPassword } from "@/lib/firebase";

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await resetPassword(email);
    if (result.success) {
      setSubmitted(true);
      setLoading(false);
    } else {
      setError(result.error || "Failed to send reset email. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-foreground/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10 my-8">
        <Link href="/login" className="inline-flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors mb-8 font-medium text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>

        <div className="glass-panel p-10 rounded-[32px]">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-12 h-12 rounded-full bg-foreground/5 border border-panel-border flex items-center justify-center mb-6">
              <KeyRound className="w-6 h-6 text-foreground" />
            </div>
            <h1 className="text-2xl font-light tracking-wide">Reset Passcode</h1>
            <p className="text-foreground/50 mt-2 text-sm font-medium">System verification required</p>
          </div>

          {!submitted ? (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs text-foreground/70 uppercase tracking-widest mb-2 font-medium">Registered Email</label>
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

              {error && (
                <p className="text-brand-danger text-xs font-medium text-center">{error}</p>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-foreground text-background font-medium rounded-full py-4 mt-8 hover:opacity-90 transition-opacity tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          ) : (
            <div className="text-center py-4">
              <p className="text-foreground/70 font-medium mb-4">Reset instructions have been transmitted to your registered email.</p>
              <button 
                onClick={() => { setSubmitted(false); setEmail(""); }}
                className="text-foreground/50 text-sm hover:text-foreground hover:underline transition-colors font-medium"
              >
                Did not receive? Retry transmission.
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
