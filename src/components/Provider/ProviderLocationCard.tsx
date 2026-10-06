
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  FiCheck,
  FiCopy,
  FiInfo,
  FiMapPin,
  FiNavigation,
} from "react-icons/fi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";

export interface CustomerLocation {
  address: string;
  distance: string;
  coordinates: { lat: number; lng: number };
  landmark?: string;
}

export interface MapRenderArgs {
  lat: number;
  lng: number;
  label: string;
}

interface ProviderLocationCardProps {
  location: CustomerLocation;
  /**
   * Plug in a real map provider here (Google Maps, Mapbox, Leaflet...).
   * It receives the destination and fills the preview area.
   * When omitted, a static placeholder is shown instead.
   *
   * Example:
   *   <ProviderLocationCard
   *     location={loc}
   *     renderMap={({ lat, lng }) => <MyLiveMap lat={lat} lng={lng} />}
   *   />
   */
  renderMap?: (args: MapRenderArgs) => ReactNode;
}

/** Opens the device's default maps app or the web version with directions. */
function buildDirectionsUrl({ lat, lng }: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export default function ProviderLocationCard({
  location,
  renderMap,
}: ProviderLocationCardProps) {
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(location.address);
      setCopied(true);
    } catch {
      // Clipboard can be unavailable (insecure context, permissions)
      setCopied(false);
    }
  };

  return (
    <ProviderLayout>
      <Card className="gap-5 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">
          Customer location
        </h2>
        <Badge className="gap-1.5 rounded-full bg-indigo-100 px-3 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300">
          <FiMapPin className="h-3.5 w-3.5" />
          {location.distance} away
        </Badge>
      </div>

      {/* Map area */}
      <div className="relative h-56 overflow-hidden rounded-2xl ring-1 ring-slate-200 sm:h-64 dark:ring-white/10">
        {renderMap ? (
          renderMap({
            lat: location.coordinates.lat,
            lng: location.coordinates.lng,
            label: location.address,
          })
        ) : (
          <div
            role="img"
            aria-label="Map preview placeholder showing the customer's approximate location. This is not a live map."
            className="relative h-full w-full bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 dark:from-neutral-900 dark:via-neutral-900 dark:to-indigo-950/40"
          >
            {/* Grid */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(100,116,139,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.15)_1px,transparent_1px)] [background-size:32px_32px]"
            />
            {/* Roads */}
            <div
              aria-hidden
              className="absolute -left-10 top-[58%] h-3 w-[120%] -rotate-6 rounded-full bg-white/90 shadow-sm dark:bg-white/10"
            />
            <div
              aria-hidden
              className="absolute left-[44%] top-[-10%] h-[130%] w-3 rotate-12 rounded-full bg-white/90 shadow-sm dark:bg-white/10"
            />
            {/* Route preview */}
            <svg
              aria-hidden
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <line
                x1="18%"
                y1="80%"
                x2="72%"
                y2="40%"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="2 9"
                className="stroke-indigo-500"
              />
            </svg>
            {/* Provider position */}
            <span
              aria-hidden
              className="absolute left-[18%] top-[80%] flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow ring-4 ring-indigo-500/30"
            >
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            {/* Customer pin */}
            <span
              aria-hidden
              className="absolute left-[72%] top-[40%] -translate-x-1/2 -translate-y-1/2"
            >
              <motion.span
                className="absolute inset-0 rounded-full bg-rose-500/30"
                animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
              />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-500/40">
                <FiMapPin className="h-5 w-5" />
              </span>
            </span>

            {/* Honest labelling */}
            <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur dark:bg-neutral-900/80 dark:text-neutral-300">
              <FiInfo className="h-3.5 w-3.5" />
              Map preview placeholder. Live map not connected.
            </div>
            <div className="absolute bottom-3 right-3 rounded-full bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-white">
              {location.distance}
            </div>
          </div>
        )}
      </div>

      {/* Address */}
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
          <FiMapPin className="h-[18px] w-[18px]" />
        </span>
        <div className="space-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
            Address
          </p>
          <p className="text-sm font-medium">{location.address}</p>
          {location.landmark && (
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              {location.landmark}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="flex-1"
        >
          <Button
            className="h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-500 hover:to-violet-500"
          >
            <a
              href={buildDirectionsUrl(location.coordinates)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Navigate to ${location.address} (opens in a maps app)`}
            >
              <FiNavigation className="h-4 w-4" />
              Navigate
            </a>
          </Button>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            className="h-12 w-full gap-2 rounded-xl border-slate-200 px-5 sm:w-auto dark:border-white/10"
          >
            {copied ? (
              <FiCheck className="h-4 w-4 text-emerald-500" />
            ) : (
              <FiCopy className="h-4 w-4" />
            )}
            <span role="status">{copied ? "Copied" : "Copy address"}</span>
          </Button>
        </motion.div>
      </div>
    </Card>
    </ProviderLayout>
  );
}
