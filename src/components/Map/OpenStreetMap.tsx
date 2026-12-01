"use client";

import React, { useEffect, useRef } from "react";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  isCustomer?: boolean;
}

interface OpenStreetMapProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  markers?: MapMarker[];
  className?: string;
  onMarkerClick?: (markerId: string) => void;
}

declare global {
  interface Window {
    L?: any;
  }
}

export function OpenStreetMap({
  centerLat,
  centerLng,
  zoom = 13,
  markers = [],
  className = "h-72 w-full rounded-2xl overflow-hidden",
  onMarkerClick,
}: OpenStreetMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerGroupRef = useRef<any>(null);

  useEffect(() => {
    // Inject Leaflet CSS dynamically if not present
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // Inject Leaflet script dynamically if not present
    const loadScript = () => {
      if (window.L) {
        initMap();
        return;
      }
      let script = document.getElementById("leaflet-script") as HTMLScriptElement;
      if (!script) {
        script = document.createElement("script");
        script.id = "leaflet-script";
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.onload = () => initMap();
        document.body.appendChild(script);
      } else {
        script.addEventListener("load", () => initMap());
      }
    };

    const initMap = () => {
      if (!mapContainerRef.current || !window.L) return;

      if (!mapInstanceRef.current) {
        const map = window.L.map(mapContainerRef.current).setView([centerLat, centerLng], zoom);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);

        const group = window.L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
        markerGroupRef.current = group;
      } else {
        mapInstanceRef.current.setView([centerLat, centerLng], zoom);
      }

      updateMarkers();
    };

    const updateMarkers = () => {
      if (!window.L || !markerGroupRef.current || !mapInstanceRef.current) return;
      markerGroupRef.current.clearLayers();

      markers.forEach((m) => {
        const marker = window.L.circleMarker([m.lat, m.lng], {
          radius: m.isCustomer ? 9 : 8,
          fillColor: m.isCustomer ? "#2563EB" : "#E3C56A",
          color: "#ffffff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        });

        marker.bindPopup(
          `<div style="font-family: sans-serif; font-size: 12px; line-height: 1.4;">
            <strong style="color: #111827;">${m.title}</strong>
            ${m.subtitle ? `<br/><span style="color: #6B7280;">${m.subtitle}</span>` : ""}
          </div>`
        );

        if (onMarkerClick) {
          marker.on("click", () => onMarkerClick(m.id));
        }

        markerGroupRef.current.addLayer(marker);
      });
    };

    loadScript();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [centerLat, centerLng, zoom, markers, onMarkerClick]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="h-full w-full" />
    </div>
  );
}
