"use client";

import { useEffect } from "react";

/**
 * TripGuard — mounted globally in the root layout.
 * Reads sessionStorage to know if a trip is active.
 * If yes, attaches a beforeunload warning to prevent closing the tab.
 * Works across ALL pages (profile, nearby, leaderboard, etc.)
 */
export default function TripGuard() {
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      const tripActive = sessionStorage.getItem("tripActive") === "true";
      if (tripActive) {
        e.preventDefault();
        e.returnValue =
          "⚠️ Your trip is still active! Please end your trip before closing.";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  return null; // renders nothing
}
