"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiArrowLeft, FiMapPin, FiNavigation } from "react-icons/fi";
import { isUuid } from "@/lib/funnel-params";
import { useBooking } from "@/hooks/BookingHooks";
import { useBookingTracking } from "@/hooks/MatchingHooks";
import { OpenStreetMap } from "@/components/Map/OpenStreetMap";

const TERMINAL_STATUSES = new Set([
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
  "FAILED",
  "REQUESTED",
  "MATCHING",
]);

function BookingTrackingContent() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "";
  const bookingId = isUuid(rawId) ? rawId : null;

  const bookingQuery = useBooking(bookingId);
  const status = bookingQuery.data?.status;
  const terminal = status ? TERMINAL_STATUSES.has(status) : false;
  // Poll only while the provider is actively heading to the customer.
  const trackingQuery = useBookingTracking(bookingId, terminal ? false : 15000);

  const tracking = trackingQuery.data;

  return (
    <div className="min-h-screen bg-neutral-50 pb-12">
      <div className="sticky top-0 z-30 bg-white border-b border-neutral-200 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-4 py-4">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 transition-colors"
            aria-label="Go back"
          >
            <FiArrowLeft size={17} />
          </button>
          <div className="flex-1">
            <p className="text-xs text-neutral-400 uppercase tracking-wide">Live tracking</p>
            <h1 className="font-bold text-neutral-900">{rawId ? rawId.slice(0, 8) : "Booking"}</h1>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-4">
        {!bookingId || bookingQuery.isError ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="font-bold text-rose-800">Tracking unavailable</p>
            <p className="mt-1 text-sm text-rose-600">
              {!bookingId
                ? "This link does not contain a valid booking ID."
                : "The booking could not be loaded. Check that the backend is running."}
            </p>
            <button
              onClick={() => bookingQuery.refetch()}
              className="mt-4 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : bookingQuery.isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" />
          </div>
        ) : terminal ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center">
            <p className="font-bold text-neutral-900">No live tracking for this booking</p>
            <p className="mt-1 text-sm text-neutral-500">
              Live tracking is shown only while the provider is on the way. Current status: {status}.
            </p>
          </div>
        ) : trackingQuery.isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" />
          </div>
        ) : trackingQuery.isError || !tracking ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
            <p className="font-bold text-amber-800">Location unavailable</p>
            <p className="mt-1 text-sm text-amber-700">
              The provider has not shared a live location yet. This updates automatically.
            </p>
            <button
              onClick={() => trackingQuery.refetch()}
              className="mt-4 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white"
            >
              Refresh
            </button>
          </div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-gradient-to-r from-[#B8860B] to-[#E3C56A] p-5 text-white shadow-lg"
            >
              <div className="flex items-center gap-3">
                <FiNavigation size={22} />
                <div>
                  <p className="font-bold text-lg">
                    {tracking.distanceKm !== null && tracking.distanceKm !== undefined
                      ? `${tracking.distanceKm.toFixed(1)} km away`
                      : "Provider is nearby"}
                  </p>
                  <p className="text-white/80 text-sm">
                    ETA ~{tracking.estimatedArrivalMinutes ?? "—"} min · updated{" "}
                    {tracking.updatedAt
                      ? new Date(tracking.updatedAt).toLocaleTimeString("en-IN", {
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : "just now"}
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h2 className="font-bold text-neutral-900 flex items-center gap-2">
                <FiMapPin className="text-[#B8860B]" /> Live Map & Provider Location
              </h2>

              <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200">
                <OpenStreetMap
                  centerLat={tracking.latitude}
                  centerLng={tracking.longitude}
                  zoom={14}
                  markers={[
                    {
                      id: "live-provider",
                      lat: tracking.latitude,
                      lng: tracking.longitude,
                      title: "Assigned Provider",
                      subtitle: `${tracking.distanceKm?.toFixed(1) ?? "0"} km away · ETA ~${tracking.estimatedArrivalMinutes ?? "—"} min`,
                      isCustomer: false,
                    },
                  ]}
                  className="h-56 w-full"
                />
              </div>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Latitude</dt>
                  <dd className="font-semibold text-neutral-900">{tracking.latitude}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Longitude</dt>
                  <dd className="font-semibold text-neutral-900">{tracking.longitude}</dd>
                </div>
              </dl>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${tracking.latitude},${tracking.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 block rounded-xl border border-neutral-200 py-3 text-center text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Open in Maps
              </a>
              <p className="mt-3 text-xs text-neutral-400">
                Live positions come from the provider&apos;s app. Tracking stops automatically once
                the service starts or the booking ends.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function BookingTracking() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" /></div>}>
      <BookingTrackingContent />
    </Suspense>
  );
}
