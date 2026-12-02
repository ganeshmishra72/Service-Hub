"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import axios from "axios";
import toast from "react-hot-toast";
import { FlowHeader } from "./FlowHeader";
import {
  FiNavigation,
  FiMapPin,
  FiPlus,
  FiHome,
  FiBriefcase,
  FiCheckCircle,
  FiArrowRight,
  FiTrash2,
  FiStar,
  FiX,
} from "react-icons/fi";
import {
  useAddAddress,
  useDeleteAddress,
  useMyAddresses,
  useSetDefaultAddress,
} from "@/hooks/AddressHooks";
import {
  detectCurrentPosition,
  GeolocationDetectionError,
  reverseGeocodeCoordinates,
} from "@/lib/geolocation";
import { OpenStreetMap } from "@/components/Map/OpenStreetMap";
import type { AddressRequest, AddressResponse, AddressType } from "@/types/address";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const TYPE_ICONS = { HOME: FiHome, WORK: FiBriefcase, OTHER: FiMapPin } as const;

const EMPTY_FORM: AddressRequest = {
  addressType: "HOME",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  latitude: undefined,
  longitude: undefined,
  isDefault: false,
};

function backendErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message ||
      fallback
    );
  }
  return fallback;
}

function formatAddress(addr: AddressResponse): string {
  return [addr.addressLine1, addr.addressLine2, addr.city, addr.state, addr.pincode]
    .filter(Boolean)
    .join(", ");
}

function SelectAddressContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "";

  const { data: addresses, isLoading, isError, refetch } = useMyAddresses();
  const addMutation = useAddAddress();
  const deleteMutation = useDeleteAddress();
  const defaultMutation = useSetDefaultAddress();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [detected, setDetected] = useState<{ latitude: number; longitude: number; accuracyMeters?: number | null; areaLabel?: string } | null>(null);
  const [locationPermissionMsg, setLocationPermissionMsg] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddressRequest>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const list = addresses ?? [];
  const activeId = selectedId ?? list.find((a) => a.isDefault)?.id ?? list[0]?.id ?? null;

  const handleContinue = () => {
    if (activeId) {
      router.push(`/request/schedule?service=${serviceId}&address=${activeId}`);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleDetectLocation = async () => {
    setLocationPermissionMsg(null);
    setDetecting(true);
    try {
      const pos = await detectCurrentPosition();
      const reverse = await reverseGeocodeCoordinates(pos.latitude, pos.longitude);
      setDetected({
        latitude: pos.latitude,
        longitude: pos.longitude,
        accuracyMeters: pos.accuracyMeters,
        areaLabel: reverse?.displayName,
      });
      setShowForm(true);
      setForm((f) => ({
        ...f,
        latitude: pos.latitude,
        longitude: pos.longitude,
        addressLine1: f.addressLine1 || reverse?.addressLine1 || "",
        city: f.city || reverse?.city || "",
        state: f.state || reverse?.state || "",
        pincode: f.pincode || reverse?.pincode || "",
      }));
      toast.success(
        reverse?.city
          ? `Detected ${reverse.city} — review & save address`
          : "GPS coordinates captured — review & save address"
      );
    } catch (err) {
      const msg =
        err instanceof GeolocationDetectionError
          ? err.message
          : "Could not detect location. Enter your address manually below.";
      setLocationPermissionMsg(msg);
      setShowForm(true);
      toast.error(msg);
    } finally {
      setDetecting(false);
    }
  };

  const validateForm = (f: AddressRequest): string | null => {
    if (!f.addressLine1.trim()) return "Address line 1 is required.";
    if (!f.city.trim()) return "City is required.";
    if (!f.state.trim()) return "State is required.";
    if (!/^[0-9]{4,10}$/.test(f.pincode.trim())) return "Pincode must be 4 to 10 digits.";
    return null;
  };

  const handleAdd = () => {
    const error = validateForm(form);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError(null);
    addMutation.mutate(
      { ...form, addressLine2: form.addressLine2 || undefined },
      {
        onSuccess: (created) => {
          toast.success("Address saved");
          setShowForm(false);
          setForm(EMPTY_FORM);
          setSelectedId(created.id);
        },
        onError: (error) => {
          setFormError(backendErrorMessage(error, "Could not save address"));
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Address deleted");
        if (selectedId === id) setSelectedId(null);
      },
      onError: (error) => toast.error(backendErrorMessage(error, "Could not delete address")),
    });
  };

  const handleSetDefault = (id: string) => {
    defaultMutation.mutate(id, {
      onSuccess: () => toast.success("Default address updated"),
      onError: (error) => toast.error(backendErrorMessage(error, "Could not update default")),
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto flex flex-col min-h-screen relative pb-24">
        <FlowHeader title="Select Address" step={5} totalSteps={7} onBack={handleBack} />

        <motion.div
          className="flex-1 px-4 py-6 space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Detect Location Button */}
          <motion.button
            variants={itemVariants}
            onClick={handleDetectLocation}
            disabled={detecting}
            className="w-full rounded-2xl border border-[#E3C56A] bg-white text-[#B8860B] py-4 px-6 flex items-center justify-center gap-3 shadow-sm shadow-[#E3C56A]/10 hover:bg-[#FBF3DE]/50 transition-colors disabled:opacity-60"
          >
            <FiNavigation className={detecting ? "animate-pulse" : ""} size={20} />
            <span className="font-semibold text-[15px]">
              {detecting ? "Detecting location..." : "Use Current Location"}
            </span>
          </motion.button>

          {locationPermissionMsg && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              {locationPermissionMsg}
            </div>
          )}

          {/* Map Preview Area */}
          {(() => {
            const activeAddr = list.find((a) => a.id === activeId);
            const mapLat = detected?.latitude ?? activeAddr?.latitude ?? null;
            const mapLng = detected?.longitude ?? activeAddr?.longitude ?? null;
            if (mapLat != null && mapLng != null) {
              return (
                <motion.div variants={itemVariants} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                  <OpenStreetMap
                    centerLat={mapLat}
                    centerLng={mapLng}
                    zoom={15}
                    markers={[
                      {
                        id: "selected-pin",
                        lat: mapLat,
                        lng: mapLng,
                        title: detected ? "Detected GPS Location" : (activeAddr?.addressLine1 || "Selected Address"),
                        subtitle: `${mapLat.toFixed(5)}, ${mapLng.toFixed(5)}`,
                        isCustomer: true,
                      },
                    ]}
                    className="h-44 w-full"
                  />
                </motion.div>
              );
            }
            return (
              <motion.div
                variants={itemVariants}
                className="w-full h-36 rounded-2xl bg-neutral-50 border border-dashed border-neutral-200 flex flex-col items-center justify-center text-center px-4"
              >
                <FiMapPin className="text-[#B8860B] mb-1.5" size={22} />
                <p className="text-xs font-medium text-neutral-700">
                  {activeAddr?.city ? `${activeAddr.city} (no GPS coordinates saved yet)` : "Detect your current GPS location or select an address with coordinates"}
                </p>
              </motion.div>
            );
          })()}

          {/* Saved Addresses Section */}
          <motion.section variants={itemVariants} className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-900">Saved Addresses</h3>
              <button
                onClick={() => setShowForm((v) => !v)}
                aria-label={showForm ? "Close address form" : "Add address"}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                {showForm ? <FiX size={16} /> : <FiPlus size={16} />}
              </button>
            </div>

            {isLoading && (
              <div className="space-y-3" aria-label="Loading addresses">
                {[0, 1].map((i) => (
                  <div key={i} className="animate-pulse rounded-xl border border-gray-100 p-4">
                    <div className="h-4 w-1/3 rounded bg-gray-200" />
                    <div className="mt-2 h-3 w-2/3 rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            )}

            {isError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <p className="font-semibold">Could not load addresses.</p>
                <p className="mt-1">Check that the backend is running and try again.</p>
                <button
                  onClick={() => refetch()}
                  className="mt-2 rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500"
                >
                  Retry
                </button>
              </div>
            )}

            {!isLoading && !isError && list.length === 0 && !showForm && (
              <p className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
                No saved addresses yet. Add your first address to continue.
              </p>
            )}

            <div className="space-y-3">
              {list.map((addr) => {
                const Icon = TYPE_ICONS[addr.addressType] ?? FiMapPin;
                const isSelected = activeId === addr.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedId(addr.id)}
                    className={`relative rounded-xl border p-4 cursor-pointer transition-all duration-200 flex gap-4 ${
                      isSelected
                        ? "border-[#E3C56A] bg-[#FBF3DE]/30 shadow-sm"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-[#E3C56A]/20 text-[#B8860B]" : "bg-gray-100 text-gray-500"
                    }`}>
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 pr-6">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900">{addr.addressType}</h4>
                        {addr.isDefault && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{formatAddress(addr)}</p>
                      <div className="mt-2 flex gap-2">
                        {!addr.isDefault && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleSetDefault(addr.id); }}
                            disabled={defaultMutation.isPending}
                            className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-600 disabled:opacity-50"
                          >
                            <FiStar size={12} /> Set default
                          </button>
                        )}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(addr.id); }}
                          disabled={deleteMutation.isPending}
                          aria-label={`Delete address ${addr.addressType}`}
                          className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-500 disabled:opacity-50"
                        >
                          <FiTrash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="absolute top-4 right-4 text-[#B8860B]">
                        <FiCheckCircle size={20} className="fill-current text-white bg-[#B8860B] rounded-full overflow-hidden" />
                      </div>
                    )}
                  </div>
                );
              })}

              {showForm ? (
                <div className="rounded-xl border border-[#E3C56A] p-4 space-y-3 bg-[#FBF3DE]/20">
                  <h4 className="font-semibold text-gray-900">New address</h4>
                  <div className="flex gap-2">
                    {(Object.keys(TYPE_ICONS) as AddressType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, addressType: t }))}
                        className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${
                          form.addressType === t
                            ? "border-[#E3C56A] bg-[#E3C56A]/15 text-[#B8860B]"
                            : "border-gray-200 text-gray-600"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <input
                    value={form.addressLine1}
                    onChange={(e) => setForm((f) => ({ ...f, addressLine1: e.target.value }))}
                    placeholder="Address line 1 *"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#E3C56A]"
                  />
                  <input
                    value={form.addressLine2 ?? ""}
                    onChange={(e) => setForm((f) => ({ ...f, addressLine2: e.target.value }))}
                    placeholder="Address line 2 (optional)"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#E3C56A]"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      placeholder="City *"
                      className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#E3C56A]"
                    />
                    <input
                      value={form.state}
                      onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                      placeholder="State *"
                      className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#E3C56A]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={form.pincode}
                      onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
                      placeholder="Pincode (4-10 digits) *"
                      inputMode="numeric"
                      className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#E3C56A]"
                    />
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={form.isDefault}
                        onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
                        className="h-4 w-4 accent-[#B8860B]"
                      />
                      Default address
                    </label>
                  </div>
                  {detected && (
                    <p className="text-xs text-gray-500">
                      Coordinates attached: {detected.latitude.toFixed(5)}, {detected.longitude.toFixed(5)}
                    </p>
                  )}
                  {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
                  <button
                    onClick={handleAdd}
                    disabled={addMutation.isPending}
                    className="w-full rounded-xl bg-gradient-to-r from-[#E3C56A] to-[#B8860B] py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {addMutation.isPending ? "Saving..." : "Save address"}
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => setShowForm(true)}
                  className="rounded-xl border-2 border-dashed border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-gray-500"
                >
                  <FiPlus />
                  <span className="font-medium text-sm">Add New Address</span>
                </div>
              )}
            </div>
          </motion.section>

        </motion.div>

        {/* Bottom Sticky Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 max-w-3xl mx-auto z-10">
          <div className="flex gap-3">
            <button
              onClick={handleBack}
              className="px-6 py-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleContinue}
              disabled={!activeId}
              className={`flex-1 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-opacity ${
                activeId
                  ? "bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white shadow-md shadow-[#E3C56A]/20 hover:opacity-90"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              Continue to Schedule
              <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SelectAddress() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading address details...</div>}>
      <SelectAddressContent />
    </Suspense>
  );
}
