"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons for Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom user position icon
const userIcon = new L.DivIcon({
  html: `<div style="width:16px;height:16px;background:rgb(52,211,153);border-radius:50%;border:3px solid white;box-shadow:0 0 10px rgba(52,211,153,0.8)"></div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

// Custom place icon
const placeIcon = (selected: boolean) => new L.DivIcon({
  html: `<div style="width:12px;height:12px;background:${selected ? "white" : "rgba(255,255,255,0.6)"};border-radius:50%;border:2px solid ${selected ? "white" : "rgba(255,255,255,0.4)"};box-shadow:0 0 8px rgba(0,0,0,0.5)"></div>`,
  className: "",
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

// Auto-pan to selected place
function MapPanner({ selectedPlace }: { selectedPlace: any }) {
  const map = useMap();
  useEffect(() => {
    if (selectedPlace) {
      map.flyTo([selectedPlace.lat, selectedPlace.lon], 16, { duration: 1 });
    }
  }, [selectedPlace, map]);
  return null;
}

interface Props {
  userPos: [number, number];
  places: any[];
  selectedPlace: any;
  onSelectPlace: (place: any) => void;
}

export default function NearbyMap({ userPos, places, selectedPlace, onSelectPlace }: Props) {
  return (
    <MapContainer
      center={userPos}
      zoom={14}
      style={{ width: "100%", height: "100%", minHeight: "400px", background: "#0a0a0a" }}
      className="rounded-[32px]"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      {/* 3km radius */}
      <Circle
        center={userPos}
        radius={3000}
        pathOptions={{ color: "rgba(52,211,153,0.2)", fillColor: "rgba(52,211,153,0.05)", fillOpacity: 1 }}
      />

      {/* User location marker */}
      <Marker position={userPos} icon={userIcon}>
        <Popup>
          <div style={{ fontFamily: "sans-serif", fontSize: "12px" }}>
            <strong>📍 You are here</strong>
          </div>
        </Popup>
      </Marker>

      {/* Place markers */}
      {places.map((place) => (
        <Marker
          key={place.id}
          position={[place.lat, place.lon]}
          icon={placeIcon(selectedPlace?.id === place.id)}
          eventHandlers={{ click: () => onSelectPlace(place) }}
        >
          <Popup>
            <div style={{ fontFamily: "sans-serif", fontSize: "12px", minWidth: "140px" }}>
              <strong>{place.name}</strong>
              <br />
              <span style={{ color: "#888" }}>{place.type.replace(/_/g, " ")}</span>
              <br />
              ⭐ {place.rating} &nbsp; 📍{" "}
              {place.distance < 1
                ? `${Math.round(place.distance * 1000)}m away`
                : `${place.distance.toFixed(1)}km away`}
            </div>
          </Popup>
        </Marker>
      ))}

      <MapPanner selectedPlace={selectedPlace} />
    </MapContainer>
  );
}
