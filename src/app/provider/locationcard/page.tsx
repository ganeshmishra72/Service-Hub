"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import ProviderLocationCard from "@/components/Provider/ProviderLocationCard";
import {
  useProviderLocation,
  useUpdateProviderLocation,
} from "@/hooks/MatchingHooks";

export default function ProviderLocationCardPage() {
  const locationQuery = useProviderLocation();
  const updateMutation = useUpdateProviderLocation();
  const [sharing, setSharing] = useState(false);

  const handleShareLocation = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation is not supported by this browser");
      return;
    }
    setSharing(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateMutation.mutate(
          { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          {
            onSuccess: () => {
              toast.success("Live location shared");
              setSharing(false);
            },
            onError: () => {
              toast.error("Could not share location");
              setSharing(false);
            },
          }
        );
      },
      () => {
        toast.error("Could not detect location. Check location permissions.");
        setSharing(false);
      },
      { timeout: 15000 }
    );
  };

  const location = locationQuery.data;

  return (
    <div className="p-6 space-y-4">
      {locationQuery.isLoading && (
        <p className="text-sm text-neutral-500">Loading your live location...</p>
      )}
      {locationQuery.isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Could not load your location. Check that the backend is running.{" "}
          <button onClick={() => locationQuery.refetch()} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}
      {location && (
        <ProviderLocationCard
          location={{
            address: `Your live location (updated ${new Date(location.lastUpdatedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })})`,
            distance: location.isOnline ? "Online" : "Offline",
            coordinates: { lat: location.latitude, lng: location.longitude },
            landmark: location.isAvailable ? "Available for matching" : "Not available for matching",
          }}
        />
      )}
      <button
        onClick={handleShareLocation}
        disabled={sharing || updateMutation.isPending}
        className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-4 font-bold text-white shadow-md disabled:opacity-60"
      >
        {sharing || updateMutation.isPending ? "Sharing location..." : "Share my live location"}
      </button>
    </div>
  );
}
