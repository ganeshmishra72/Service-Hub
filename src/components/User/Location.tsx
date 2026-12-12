"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiSearch,
  FiX,
  FiCrosshair,
  FiHome,
  FiBriefcase,
  FiMapPin,
  FiPlus,
  FiCheck,
  FiLoader,
} from "react-icons/fi";
import {
  useAddAddress,
  useMyAddresses,
  useSetDefaultAddress,
} from "@/hooks/AddressHooks";
import { AuthGuard } from "@/components/Common/AuthGuard";
import { extractAuthErrorMessage } from "@/lib/auth-errors";
import {
  detectCurrentPosition,
  GeolocationDetectionError,
  reverseGeocodeCoordinates,
} from "@/lib/geolocation";
import type { AddressResponse, AddressType } from "@/types/address";

function addressIcon(type: string) {
  if (type === "HOME") return <FiHome className="h-4 w-4" />;
  if (type === "WORK") return <FiBriefcase className="h-4 w-4" />;
  return <FiMapPin className="h-4 w-4" />;
}

function formatAddress(a: AddressResponse): string {
  return [a.addressLine1, a.addressLine2, a.city, a.state, a.pincode]
    .filter(Boolean)
    .join(", ");
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, delay: i * 0.04, ease: "easeOut" as const },
  }),
};

interface DetectedAddressDraft {
  addressType: AddressType;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  displayLabel: string;
}

export default function LocationSelectionPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState<string | null>(null);
  const [detectedDraft, setDetectedDraft] = useState<DetectedAddressDraft | null>(null);
  const [permissionMessage, setPermissionMessage] = useState<string | null>(null);

  const addressesQuery = useMyAddresses();
  const addAddressMutation = useAddAddress();
  const setDefaultAddressMutation = useSetDefaultAddress();

  const savedAddresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data]);
  const defaultAddress = useMemo(
    () => savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null,
    [savedAddresses]
  );

  const activeSelectedId = selectedId ?? defaultAddress?.id ?? null;
  const isSearching = query.trim().length > 0;

  const results = useMemo<AddressResponse[]>(() => {
    if (!isSearching) return [];
    const q = query.trim().toLowerCase();
    return savedAddresses.filter((a) => formatAddress(a).toLowerCase().includes(q));
  }, [query, isSearching, savedAddresses]);

  async function handleUseCurrentLocation() {
    setPermissionMessage(null);
    setLocating(true);
    try {
      const pos = await detectCurrentPosition();
      const reverse = await reverseGeocodeCoordinates(pos.latitude, pos.longitude);
      const label =
        reverse?.displayName ||
        `${pos.latitude.toFixed(5)}, ${pos.longitude.toFixed(5)}${
          pos.accuracyMeters ? ` (±${pos.accuracyMeters}m)` : ""
        }`;
      setDetectedLocation(label);
      setDetectedDraft({
        addressType: "HOME",
        addressLine1: reverse?.addressLine1 || "",
        addressLine2: "",
        city: reverse?.city || "",
        state: reverse?.state || "",
        pincode: reverse?.pincode || "",
        latitude: pos.latitude,
        longitude: pos.longitude,
        displayLabel: label,
      });
      setSelectedId("current");
      toast.success(
        reverse?.city
          ? `Detected ${reverse.city}. Review & save below to keep it.`
          : "GPS location detected. Complete and save below."
      );
    } catch (err) {
      const msg =
        err instanceof GeolocationDetectionError
          ? err.message
          : "Could not detect location. Please select a saved address or add one manually.";
      setPermissionMessage(msg);
      toast.error(msg);
    } finally {
      setLocating(false);
    }
  }

  async function handleSaveDetectedAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!detectedDraft || addAddressMutation.isPending) return;

    const line1 = detectedDraft.addressLine1.trim();
    const city = detectedDraft.city.trim();
    const state = detectedDraft.state.trim();
    const pincode = detectedDraft.pincode.replace(/[^0-9]/g, "");

    if (!line1 || !city || !state || !/^[0-9]{4,10}$/.test(pincode)) {
      toast.error("Please verify Street Address, City, State, and valid Pincode (4-10 digits).");
      return;
    }

    try {
      const saved = await addAddressMutation.mutateAsync({
        addressType: detectedDraft.addressType,
        addressLine1: line1,
        addressLine2: detectedDraft.addressLine2.trim() || undefined,
        city,
        state,
        pincode,
        latitude: detectedDraft.latitude,
        longitude: detectedDraft.longitude,
        isDefault: true,
      });
      setSelectedId(saved.id);
      setDetectedDraft(null);
      setDetectedLocation(formatAddress(saved));
      toast.success("Address saved to your account");
    } catch (err) {
      toast.error(extractAuthErrorMessage(err, "Failed to save address. Please try again."));
    }
  }

  function handleSelectResult(result: AddressResponse) {
    setSelectedId(result.id);
    setDetectedDraft(null);
    setQuery("");
    setDetectedLocation(formatAddress(result));
  }

  async function handleConfirmDone() {
    if (detectedDraft) {
      toast.error("Click 'Save & Confirm Address' above first so your detected address is persisted.");
      return;
    }
    if (activeSelectedId && activeSelectedId !== "current") {
      const chosen = savedAddresses.find((a) => a.id === activeSelectedId);
      if (chosen && !chosen.isDefault) {
        try {
          await setDefaultAddressMutation.mutateAsync(chosen.id);
          toast.success("Default address updated");
        } catch (err) {
          toast.error(extractAuthErrorMessage(err, "Could not set default address"));
          return;
        }
      }
    }
    router.back();
  }

  const canConfirm = Boolean(activeSelectedId) && !detectedDraft;

  return (
    <AuthGuard allowedRoles={["CUSTOMER", "ADMIN", "PROVIDER"]}>
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl flex-col px-4 py-6 sm:px-6">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate="show"
          custom={0}
          variants={fadeUp}
          className="mb-4 flex items-center gap-3"
        >
          <Link
            href="/"
            aria-label="Back"
            className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            <FiArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
              Select Location
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Detect, review, and save your service address
            </p>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div
          initial="hidden"
          animate="show"
          custom={1}
          variants={fadeUp}
          className="mb-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 transition focus-within:border-[#E3C56A] dark:border-neutral-800 dark:bg-neutral-900"
        >
          <FiSearch className="h-4 w-4 flex-none text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved addresses..."
            className="w-full bg-transparent text-sm text-neutral-800 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-400"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="flex-none text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
          {isSearching ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="mt-2 overflow-hidden rounded-xl border border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900"
            >
              {results.length > 0 ? (
                <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {results.map((result) => (
                    <li key={result.id}>
                      <button
                        onClick={() => handleSelectResult(result)}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-800"
                      >
                        <FiMapPin className="mt-0.5 h-4 w-4 flex-none text-[#96730B] dark:text-[#E3B341]" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                            {result.addressType} {result.isDefault ? "• Default" : ""}
                          </p>
                          <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                            {formatAddress(result)}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  No saved addresses match &ldquo;{query}&rdquo;.
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {/* Use current location */}
              <motion.div initial="hidden" animate="show" custom={2} variants={fadeUp} className="mt-4">
                <button
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  className="flex w-full items-center gap-3 rounded-xl border border-[#E3C56A] bg-[#FBF3DE] px-4 py-3.5 text-left transition hover:bg-[#F7ECC9] disabled:opacity-70 dark:border-[#B8860B]/30 dark:bg-[#B8860B]/10 dark:hover:bg-[#B8860B]/15"
                >
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white text-[#96730B] dark:bg-neutral-900 dark:text-[#E3B341]">
                    {locating ? (
                      <FiLoader className="h-4.5 w-4.5 animate-spin" />
                    ) : (
                      <FiCrosshair className="h-4.5 w-4.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#7A5D08] dark:text-[#E3B341]">
                      {locating ? "Detecting your location…" : "Use current location"}
                    </p>
                    <p className="truncate text-xs text-[#96730B]/80 dark:text-[#E3B341]/70">
                      {detectedLocation && selectedId === "current"
                        ? detectedLocation
                        : "Uses GPS & saves to your saved addresses"}
                    </p>
                  </div>
                  {selectedId === "current" && !locating && (
                    <FiCheck className="ml-auto h-5 w-5 flex-none text-[#96730B] dark:text-[#E3B341]" />
                  )}
                </button>
                {permissionMessage && (
                  <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                    {permissionMessage}{" "}
                    <Link href="/request/select-address" className="font-semibold underline">
                      Enter address manually
                    </Link>
                  </div>
                )}

                {detectedDraft && (
                  <form
                    onSubmit={handleSaveDetectedAddress}
                    className="mt-3 space-y-3 rounded-xl border border-[#E3C56A]/60 bg-white p-4 shadow-xs dark:border-[#B8860B]/30 dark:bg-neutral-900"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        Review & save detected address
                      </p>
                      <span className="font-mono text-[10px] text-neutral-400">
                        {detectedDraft.latitude.toFixed(4)}, {detectedDraft.longitude.toFixed(4)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {(["HOME", "WORK", "OTHER"] as AddressType[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setDetectedDraft({ ...detectedDraft, addressType: t })}
                          className={`rounded-lg px-3 py-1 text-xs font-medium border transition ${
                            detectedDraft.addressType === t
                              ? "border-[#B8860B] bg-[#FBF3DE] text-[#7A5D08]"
                              : "border-neutral-200 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <input
                      value={detectedDraft.addressLine1}
                      onChange={(e) =>
                        setDetectedDraft({ ...detectedDraft, addressLine1: e.target.value })
                      }
                      placeholder="House / Flat / Street address *"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                      required
                    />
                    <input
                      value={detectedDraft.addressLine2}
                      onChange={(e) =>
                        setDetectedDraft({ ...detectedDraft, addressLine2: e.target.value })
                      }
                      placeholder="Landmark / Apartment (optional)"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        value={detectedDraft.city}
                        onChange={(e) => setDetectedDraft({ ...detectedDraft, city: e.target.value })}
                        placeholder="City *"
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                        required
                      />
                      <input
                        value={detectedDraft.state}
                        onChange={(e) =>
                          setDetectedDraft({ ...detectedDraft, state: e.target.value })
                        }
                        placeholder="State *"
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                        required
                      />
                      <input
                        value={detectedDraft.pincode}
                        onChange={(e) =>
                          setDetectedDraft({ ...detectedDraft, pincode: e.target.value })
                        }
                        placeholder="Pincode *"
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                        required
                      />
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={addAddressMutation.isPending}
                        className="flex-1 rounded-lg bg-[#1F5C4E] py-2 text-xs font-semibold text-white hover:bg-[#1A4E42] disabled:opacity-60"
                      >
                        {addAddressMutation.isPending ? "Saving..." : "Save & Confirm Address"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetectedDraft(null)}
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-600 dark:border-neutral-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>

              {/* Saved addresses (live) */}
              <motion.div initial="hidden" animate="show" custom={3} variants={fadeUp}>
                <h2 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Saved Addresses
                </h2>
                {addressesQuery.isLoading && (
                  <p className="py-4 text-center text-xs text-neutral-500">Loading addresses...</p>
                )}
                {addressesQuery.isError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center text-xs text-rose-700">
                    Could not load addresses.
                    <button
                      onClick={() => addressesQuery.refetch()}
                      className="ml-2 font-bold underline"
                    >
                      Retry
                    </button>
                  </div>
                )}
                {!addressesQuery.isLoading && !addressesQuery.isError && savedAddresses.length === 0 && (
                  <p className="rounded-xl border border-dashed border-neutral-200 p-4 text-center text-xs text-neutral-500">
                    No saved addresses yet. Use GPS detection above or add one below.
                  </p>
                )}
                <div className="divide-y divide-neutral-100 overflow-hidden rounded-xl border border-neutral-100 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
                  {savedAddresses.map((addr) => {
                    const selected = activeSelectedId === addr.id;
                    return (
                      <button
                        key={addr.id}
                        onClick={() => {
                          setSelectedId(addr.id);
                          setDetectedDraft(null);
                        }}
                        className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition ${
                          selected
                            ? "bg-[#FBF3DE]/60 dark:bg-[#B8860B]/10"
                            : "hover:bg-neutral-50 dark:hover:bg-neutral-800"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 flex-none items-center justify-center rounded-full ${
                            selected
                              ? "bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]"
                              : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                          }`}
                        >
                          {addressIcon(addr.addressType)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                            {addr.addressType} {addr.isDefault ? "• Default" : ""}
                          </p>
                          <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                            {formatAddress(addr)}
                          </p>
                        </div>
                        {selected && (
                          <FiCheck className="ml-1 h-5 w-5 flex-none self-center text-[#96730B] dark:text-[#E3B341]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              {/* Add new address */}
              <motion.div initial="hidden" animate="show" custom={4} variants={fadeUp}>
                <Link
                  href="/request/select-address"
                  className="flex w-full items-center gap-3 rounded-xl border border-dashed border-neutral-300 px-4 py-3.5 text-left transition hover:border-[#E3C56A] hover:bg-[#FBF3DE]/40 dark:border-neutral-700 dark:hover:border-[#B8860B]/40 dark:hover:bg-[#B8860B]/5"
                >
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                    <FiPlus className="h-4.5 w-4.5" />
                  </span>
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    Add New Address
                  </p>
                </Link>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confirm bar */}
        <div className="mt-auto pt-6">
          <button
            disabled={!canConfirm || locating || setDefaultAddressMutation.isPending}
            onClick={handleConfirmDone}
            className="w-full rounded-xl bg-[#B8860B] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9C7209] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#E3B341] dark:text-neutral-900 dark:hover:bg-[#d1a437]"
          >
            {setDefaultAddressMutation.isPending ? "Saving selection..." : "Done"}
          </button>
        </div>
      </div>
    </AuthGuard>
  );
}
