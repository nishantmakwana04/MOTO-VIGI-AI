"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft, MapPin, Star, Navigation, Coffee,
  Fuel, Hospital, Utensils, ShoppingBag, Loader2, AlertCircle, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Dynamically import the map to prevent SSR issues
const MapComponent = dynamic(() => import("@/components/NearbyMap"), { ssr: false, loading: () => (
  <div className="w-full h-full flex items-center justify-center bg-black/20 rounded-2xl">
    <Loader2 className="w-8 h-8 text-foreground/30 animate-spin" />
  </div>
)});

// --- Types ---
interface Place {
  id: number;
  name: string;
  type: string;
  lat: number;
  lon: number;
  distance: number;
  rating: number;
  tags: Record<string, string>;
}

// --- Category Config ---
const CATEGORIES = [
  { key: "restaurant", label: "Restaurants", icon: Utensils, overpass: `["amenity"~"restaurant|food_court|fast_food"]` },
  { key: "cafe", label: "Cafes", icon: Coffee, overpass: `["amenity"="cafe"]` },
  { key: "fuel", label: "Petrol", icon: Fuel, overpass: `["amenity"="fuel"]` },
  { key: "hospital", label: "Hospital", icon: Hospital, overpass: `["amenity"~"hospital|clinic|pharmacy"]` },
  { key: "shop", label: "Shops", icon: ShoppingBag, overpass: `["shop"]` },
];

// --- Helpers ---
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Simulate rating from OSM tags (real apps use a paid API for ratings)
function simulateRating(tags: Record<string, string>, id: number): number {
  const seed = (id % 30) / 30;
  return Math.round((3.2 + seed * 1.8) * 10) / 10;
}

export default function NearbyPage() {
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("restaurant");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [geoError, setGeoError] = useState("");

  // Get user location
  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => {
        // Fallback to a default city center (Hyderabad, India) for demo
        setUserPos([17.385, 78.4867]);
        setGeoError("Location access denied. Showing demo location (Hyderabad).");
      }
    );
  }, []);

  // Fetch places from Overpass API
  const fetchPlaces = useCallback(async (cat: string) => {
    if (!userPos) return;
    setLoading(true);
    setPlaces([]);
    setSelectedPlace(null);
    setError("");

    const catConfig = CATEGORIES.find((c) => c.key === cat)!;
    const [lat, lon] = userPos;
    const radius = 3000; // 3km

    const query = `
      [out:json][timeout:20];
      node${catConfig.overpass}(around:${radius},${lat},${lon});
      out body 20;
    `;

    try {
      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
      });
      const data = await res.json();

      const results: Place[] = data.elements
        .filter((el: any) => el.tags?.name)
        .map((el: any) => ({
          id: el.id,
          name: el.tags.name,
          type: el.tags.amenity || el.tags.shop || cat,
          lat: el.lat,
          lon: el.lon,
          distance: getDistanceKm(lat, lon, el.lat, el.lon),
          rating: simulateRating(el.tags, el.id),
          tags: el.tags,
        }))
        .sort((a: Place, b: Place) => a.distance - b.distance)
        .slice(0, 15);

      setPlaces(results);
      if (results.length === 0) setError("No places found nearby. Try a different category.");
    } catch {
      setError("Failed to fetch places. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  }, [userPos]);

  useEffect(() => {
    if (userPos) fetchPlaces(selectedCategory);
  }, [userPos, selectedCategory]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
  };

  const getDirections = (place: Place, e: React.MouseEvent) => {
    e.stopPropagation();
    const dest = `${place.lat},${place.lon}`;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const origin = `${pos.coords.latitude},${pos.coords.longitude}`;
          window.open(
            `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`,
            "_blank"
          );
        },
        () => {
          window.open(
            `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`,
            "_blank"
          );
        }
      );
    } else {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`,
        "_blank"
      );
    }
  };

  return (
    <div className="min-h-screen text-foreground p-6 md:p-10 font-sans transition-colors duration-500 bg-transparent flex flex-col max-w-[1400px] mx-auto">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8 flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="w-10 h-10 rounded-full hover:bg-foreground/5 flex items-center justify-center transition-colors border border-panel-border">
            <ArrowLeft className="w-5 h-5 text-foreground/70" />
          </Link>
          <div>
            <h1 className="text-xl font-medium tracking-wide flex items-center gap-2">
              <Navigation className="w-5 h-5 text-brand-safe" />
              Nearby Places
            </h1>
            <p className="text-foreground/50 text-xs tracking-widest uppercase mt-1">
              {userPos ? `${userPos[0].toFixed(4)}, ${userPos[1].toFixed(4)}` : "Acquiring location…"}
            </p>
          </div>
        </div>
      </motion.header>

      {/* GPS Warning */}
      {geoError && (
        <div className="mb-6 flex items-center gap-3 glass-panel p-4 rounded-2xl border-brand-warn/40 text-brand-warn text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {geoError}
        </div>
      )}

      {/* Category Filter */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-3 mb-6 flex-wrap"
      >
        {CATEGORIES.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => handleCategoryChange(key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              selectedCategory === key
                ? "bg-foreground text-background"
                : "glass-panel hover:bg-foreground/5 text-foreground/70"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[500px]">
        {/* Map */}
        <motion.div
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-8 glass-panel rounded-[32px] overflow-hidden min-h-[400px]"
        >
          {userPos ? (
            <MapComponent
              userPos={userPos}
              places={places}
              selectedPlace={selectedPlace}
              onSelectPlace={setSelectedPlace}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-foreground/30 animate-spin" />
            </div>
          )}
        </motion.div>

        {/* Results List */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-4 flex flex-col gap-3 overflow-y-auto max-h-[600px] pr-1"
        >
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-8 h-8 text-foreground/30 animate-spin" />
              <p className="text-foreground/40 text-sm font-medium">Scanning nearby…</p>
            </div>
          )}
          {error && !loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <AlertCircle className="w-8 h-8 text-foreground/30" />
              <p className="text-foreground/50 text-sm font-medium">{error}</p>
            </div>
          )}
          <AnimatePresence>
            {places.map((place, i) => (
              <motion.div
                key={place.id}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedPlace(place)}
                className={`glass-panel p-5 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5 ${
                  selectedPlace?.id === place.id ? "ring-2 ring-foreground/30" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-medium text-sm leading-tight">{place.name}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <Star className="w-3.5 h-3.5 text-brand-warn fill-brand-warn" />
                    <span className="text-xs font-medium">{place.rating}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-foreground/50 capitalize font-medium">
                    {place.type.replace(/_/g, " ")}
                  </span>
                  <div className="flex items-center gap-1 text-brand-safe">
                    <MapPin className="w-3 h-3" />
                    <span className="text-xs font-medium">
                      {place.distance < 1
                        ? `${Math.round(place.distance * 1000)}m`
                        : `${place.distance.toFixed(1)}km`}
                    </span>
                  </div>
                </div>
                {place.tags.opening_hours && (
                  <p className="text-[10px] text-foreground/30 mb-3 font-mono">{place.tags.opening_hours}</p>
                )}
                {/* Directions Button */}
                <button
                  onClick={(e) => getDirections(place, e)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-brand-safe/30 text-brand-safe text-xs font-medium hover:bg-brand-safe/10 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Get Directions
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
