// components/Admin/Locations/LocationManagement.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FiMapPin,
  FiUsers,
  FiTrendingUp,
  FiClock,
  FiPlus,
  FiEdit2,
  FiToggleLeft,
  FiToggleRight,
  FiTrash2,
  FiEye,
  FiSearch,
  FiGlobe,
  FiZap,
  FiActivity,
  FiChevronRight,
  FiX,
  FiCheck,
  FiCheckCircle,
  FiAlertCircle,
  FiSliders,
} from "react-icons/fi";

export interface ServiceZone {
  id: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  providerCount: number;
  activeProviders: number;
  customerCount: number;
  bookingsThisMonth: number;
  avgResponseTimeMin: number;
  coveragePercent: number;
  isEnabled: boolean;
  launchedAt: string;
  topServices: string[];
  serviceAvailability: Record<string, boolean>;
}

export interface City {
  id: string;
  name: string;
  state: string;
  zones: ServiceZone[];
  totalProviders: number;
  totalCustomers: number;
  monthlyBookings: number;
  monthlyRevenue: number;
  isEnabled: boolean;
  launchedAt: string;
  mapColor: string;
}

const AVAILABLE_SERVICES_LIST = [
  "AC & HVAC Repair",
  "Plumbing Services",
  "Electrical & Wiring",
  "Home Deep Cleaning",
  "Carpentry & Furniture",
  "Appliance Repair",
  "Pest Control",
  "RO Water Purifier",
];

const INITIAL_CITIES: City[] = [
  {
    id: "pune",
    name: "Pune",
    state: "Maharashtra",
    mapColor: "from-indigo-500 to-violet-600",
    totalProviders: 1021,
    totalCustomers: 27330,
    monthlyBookings: 4240,
    monthlyRevenue: 5820000,
    isEnabled: true,
    launchedAt: "Mar 2024",
    zones: [
      {
        id: "hinjewadi",
        area: "Hinjewadi Phase 1",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411057",
        providerCount: 342,
        activeProviders: 287,
        customerCount: 8240,
        bookingsThisMonth: 1420,
        avgResponseTimeMin: 8,
        coveragePercent: 94,
        isEnabled: true,
        launchedAt: "Mar 2024",
        topServices: ["AC & HVAC Repair", "Plumbing Services", "Electrical & Wiring"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "baner",
        area: "Baner",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411045",
        providerCount: 198,
        activeProviders: 164,
        customerCount: 5120,
        bookingsThisMonth: 890,
        avgResponseTimeMin: 9,
        coveragePercent: 88,
        isEnabled: true,
        launchedAt: "Mar 2024",
        topServices: ["Home Deep Cleaning", "Pest Control", "AC & HVAC Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "kothrud",
        area: "Kothrud",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411038",
        providerCount: 156,
        activeProviders: 128,
        customerCount: 4380,
        bookingsThisMonth: 710,
        avgResponseTimeMin: 11,
        coveragePercent: 82,
        isEnabled: true,
        launchedAt: "May 2024",
        topServices: ["Plumbing Services", "Electrical & Wiring", "Carpentry & Furniture"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": false,
          "RO Water Purifier": true,
        },
      },
      {
        id: "wakad",
        area: "Wakad",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411057",
        providerCount: 124,
        activeProviders: 98,
        customerCount: 3210,
        bookingsThisMonth: 580,
        avgResponseTimeMin: 13,
        coveragePercent: 79,
        isEnabled: true,
        launchedAt: "Jun 2024",
        topServices: ["RO Water Purifier", "Appliance Repair", "Home Deep Cleaning"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": false,
          "RO Water Purifier": true,
        },
      },
      {
        id: "hadapsar",
        area: "Hadapsar",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411028",
        providerCount: 89,
        activeProviders: 62,
        customerCount: 2840,
        bookingsThisMonth: 390,
        avgResponseTimeMin: 16,
        coveragePercent: 70,
        isEnabled: true,
        launchedAt: "Aug 2024",
        topServices: ["Electrical & Wiring", "Plumbing Services", "AC & HVAC Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": false,
          "RO Water Purifier": false,
        },
      },
      {
        id: "vimannagar",
        area: "Viman Nagar",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411014",
        providerCount: 112,
        activeProviders: 88,
        customerCount: 3540,
        bookingsThisMonth: 250,
        avgResponseTimeMin: 14,
        coveragePercent: 58,
        isEnabled: false,
        launchedAt: "Sep 2024",
        topServices: ["Home Deep Cleaning", "Electrical & Wiring"],
        serviceAvailability: {
          "AC & HVAC Repair": false,
          "Plumbing Services": false,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": false,
          "RO Water Purifier": false,
        },
      },
    ],
  },
  {
    id: "bengaluru",
    name: "Bengaluru",
    state: "Karnataka",
    mapColor: "from-emerald-500 to-teal-600",
    totalProviders: 1397,
    totalCustomers: 34820,
    monthlyBookings: 5610,
    monthlyRevenue: 7840000,
    isEnabled: true,
    launchedAt: "Jan 2024",
    zones: [
      {
        id: "whitefield",
        area: "Whitefield",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560048",
        providerCount: 412,
        activeProviders: 358,
        customerCount: 9840,
        bookingsThisMonth: 1820,
        avgResponseTimeMin: 7,
        coveragePercent: 96,
        isEnabled: true,
        launchedAt: "Jan 2024",
        topServices: ["AC & HVAC Repair", "Home Deep Cleaning", "Electrical & Wiring"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "bellandur",
        area: "Bellandur",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560103",
        providerCount: 287,
        activeProviders: 241,
        customerCount: 6920,
        bookingsThisMonth: 1240,
        avgResponseTimeMin: 8,
        coveragePercent: 91,
        isEnabled: true,
        launchedAt: "Jan 2024",
        topServices: ["Carpentry & Furniture", "Plumbing Services", "AC & HVAC Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "koramangala",
        area: "Koramangala",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560034",
        providerCount: 324,
        activeProviders: 278,
        customerCount: 7840,
        bookingsThisMonth: 1480,
        avgResponseTimeMin: 9,
        coveragePercent: 93,
        isEnabled: true,
        launchedAt: "Feb 2024",
        topServices: ["Home Deep Cleaning", "Electrical & Wiring", "Pest Control"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "indiranagar",
        area: "Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        providerCount: 198,
        activeProviders: 162,
        customerCount: 5240,
        bookingsThisMonth: 680,
        avgResponseTimeMin: 10,
        coveragePercent: 85,
        isEnabled: true,
        launchedAt: "Mar 2024",
        topServices: ["Appliance Repair", "Plumbing Services", "Home Deep Cleaning"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "hsr",
        area: "HSR Layout",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560102",
        providerCount: 176,
        activeProviders: 139,
        customerCount: 4980,
        bookingsThisMonth: 390,
        avgResponseTimeMin: 15,
        coveragePercent: 64,
        isEnabled: false,
        launchedAt: "Jul 2024",
        topServices: ["Electrical & Wiring", "AC & HVAC Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": false,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": false,
          "RO Water Purifier": false,
        },
      },
    ],
  },
  {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    mapColor: "from-blue-500 to-cyan-600",
    totalProviders: 1077,
    totalCustomers: 28440,
    monthlyBookings: 4120,
    monthlyRevenue: 6240000,
    isEnabled: true,
    launchedAt: "Feb 2024",
    zones: [
      {
        id: "andheri",
        area: "Andheri West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400053",
        providerCount: 356,
        activeProviders: 298,
        customerCount: 9120,
        bookingsThisMonth: 1560,
        avgResponseTimeMin: 9,
        coveragePercent: 92,
        isEnabled: true,
        launchedAt: "Feb 2024",
        topServices: ["Electrical & Wiring", "Plumbing Services", "Home Deep Cleaning"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "powai",
        area: "Powai",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400076",
        providerCount: 234,
        activeProviders: 189,
        customerCount: 6240,
        bookingsThisMonth: 980,
        avgResponseTimeMin: 11,
        coveragePercent: 86,
        isEnabled: true,
        launchedAt: "Feb 2024",
        topServices: ["AC & HVAC Repair", "Appliance Repair", "Plumbing Services"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": false,
          "RO Water Purifier": true,
        },
      },
      {
        id: "bandra",
        area: "Bandra West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
        providerCount: 189,
        activeProviders: 142,
        customerCount: 5840,
        bookingsThisMonth: 840,
        avgResponseTimeMin: 13,
        coveragePercent: 78,
        isEnabled: true,
        launchedAt: "Apr 2024",
        topServices: ["Home Deep Cleaning", "Electrical & Wiring", "Pest Control"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": true,
          "RO Water Purifier": false,
        },
      },
      {
        id: "thane",
        area: "Thane West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400601",
        providerCount: 298,
        activeProviders: 224,
        customerCount: 7240,
        bookingsThisMonth: 740,
        avgResponseTimeMin: 17,
        coveragePercent: 62,
        isEnabled: false,
        launchedAt: "Oct 2024",
        topServices: ["Plumbing Services", "Electrical & Wiring"],
        serviceAvailability: {
          "AC & HVAC Repair": false,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": false,
          "RO Water Purifier": false,
        },
      },
    ],
  },
  {
    id: "gurugram",
    name: "Gurugram",
    state: "Haryana",
    mapColor: "from-violet-500 to-purple-600",
    totalProviders: 676,
    totalCustomers: 18740,
    monthlyBookings: 2840,
    monthlyRevenue: 4120000,
    isEnabled: true,
    launchedAt: "Apr 2024",
    zones: [
      {
        id: "dlf",
        area: "DLF Phase 1–5",
        city: "Gurugram",
        state: "Haryana",
        pincode: "122002",
        providerCount: 298,
        activeProviders: 241,
        customerCount: 7840,
        bookingsThisMonth: 1280,
        avgResponseTimeMin: 10,
        coveragePercent: 90,
        isEnabled: true,
        launchedAt: "Apr 2024",
        topServices: ["Home Deep Cleaning", "AC & HVAC Repair", "Electrical & Wiring"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "sec56",
        area: "Sector 56",
        city: "Gurugram",
        state: "Haryana",
        pincode: "122011",
        providerCount: 156,
        activeProviders: 118,
        customerCount: 4120,
        bookingsThisMonth: 680,
        avgResponseTimeMin: 12,
        coveragePercent: 81,
        isEnabled: true,
        launchedAt: "May 2024",
        topServices: ["Plumbing Services", "Carpentry & Furniture", "Appliance Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": false,
          "RO Water Purifier": true,
        },
      },
      {
        id: "gcr",
        area: "Golf Course Road",
        city: "Gurugram",
        state: "Haryana",
        pincode: "122018",
        providerCount: 124,
        activeProviders: 89,
        customerCount: 3840,
        bookingsThisMonth: 540,
        avgResponseTimeMin: 14,
        coveragePercent: 74,
        isEnabled: true,
        launchedAt: "Jun 2024",
        topServices: ["Home Deep Cleaning", "Pest Control", "AC & HVAC Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": false,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": true,
          "RO Water Purifier": false,
        },
      },
      {
        id: "sohna",
        area: "Sohna Road",
        city: "Gurugram",
        state: "Haryana",
        pincode: "122018",
        providerCount: 98,
        activeProviders: 64,
        customerCount: 2940,
        bookingsThisMonth: 340,
        avgResponseTimeMin: 19,
        coveragePercent: 55,
        isEnabled: false,
        launchedAt: "Sep 2024",
        topServices: ["Plumbing Services", "Electrical & Wiring"],
        serviceAvailability: {
          "AC & HVAC Repair": false,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": false,
          "RO Water Purifier": false,
        },
      },
    ],
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    mapColor: "from-amber-500 to-orange-600",
    totalProviders: 640,
    totalCustomers: 17440,
    monthlyBookings: 2140,
    monthlyRevenue: 3080000,
    isEnabled: true,
    launchedAt: "Jun 2024",
    zones: [
      {
        id: "gachibowli",
        area: "Gachibowli",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500032",
        providerCount: 212,
        activeProviders: 178,
        customerCount: 5840,
        bookingsThisMonth: 840,
        avgResponseTimeMin: 9,
        coveragePercent: 88,
        isEnabled: true,
        launchedAt: "Jun 2024",
        topServices: ["AC & HVAC Repair", "Electrical & Wiring", "Home Deep Cleaning"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": true,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": true,
        },
      },
      {
        id: "madhapur",
        area: "Madhapur",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500081",
        providerCount: 187,
        activeProviders: 152,
        customerCount: 4920,
        bookingsThisMonth: 720,
        avgResponseTimeMin: 11,
        coveragePercent: 83,
        isEnabled: true,
        launchedAt: "Jun 2024",
        topServices: ["Plumbing Services", "Appliance Repair", "Home Deep Cleaning"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": true,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": false,
          "RO Water Purifier": true,
        },
      },
      {
        id: "kondapur",
        area: "Kondapur",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500084",
        providerCount: 143,
        activeProviders: 108,
        customerCount: 3840,
        bookingsThisMonth: 420,
        avgResponseTimeMin: 13,
        coveragePercent: 76,
        isEnabled: true,
        launchedAt: "Jul 2024",
        topServices: ["Electrical & Wiring", "Pest Control", "AC & HVAC Repair"],
        serviceAvailability: {
          "AC & HVAC Repair": true,
          "Plumbing Services": false,
          "Electrical & Wiring": true,
          "Home Deep Cleaning": false,
          "Carpentry & Furniture": false,
          "Appliance Repair": true,
          "Pest Control": true,
          "RO Water Purifier": false,
        },
      },
      {
        id: "banjara",
        area: "Banjara Hills",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500034",
        providerCount: 98,
        activeProviders: 72,
        customerCount: 2840,
        bookingsThisMonth: 160,
        avgResponseTimeMin: 22,
        coveragePercent: 48,
        isEnabled: false,
        launchedAt: "Oct 2024",
        topServices: ["Home Deep Cleaning", "Plumbing Services"],
        serviceAvailability: {
          "AC & HVAC Repair": false,
          "Plumbing Services": true,
          "Electrical & Wiring": false,
          "Home Deep Cleaning": true,
          "Carpentry & Furniture": false,
          "Appliance Repair": false,
          "Pest Control": false,
          "RO Water Purifier": false,
        },
      },
    ],
  },
];

const ZONE_MAP_POSITIONS: Record<string, { x: number; y: number; size: number }> = {
  hinjewadi: { x: 22, y: 32, size: 56 },
  baner: { x: 38, y: 44, size: 44 },
  kothrud: { x: 26, y: 62, size: 40 },
  wakad: { x: 16, y: 50, size: 36 },
  hadapsar: { x: 68, y: 66, size: 30 },
  vimannagar: { x: 74, y: 38, size: 32 },
  whitefield: { x: 74, y: 36, size: 58 },
  bellandur: { x: 64, y: 56, size: 46 },
  koramangala: { x: 44, y: 64, size: 50 },
  indiranagar: { x: 32, y: 46, size: 44 },
  hsr: { x: 50, y: 74, size: 40 },
  andheri: { x: 26, y: 36, size: 52 },
  powai: { x: 70, y: 40, size: 44 },
  bandra: { x: 20, y: 60, size: 38 },
  thane: { x: 76, y: 24, size: 46 },
  dlf: { x: 36, y: 42, size: 52 },
  sec56: { x: 66, y: 40, size: 38 },
  gcr: { x: 56, y: 60, size: 36 },
  sohna: { x: 64, y: 74, size: 30 },
  gachibowli: { x: 30, y: 44, size: 48 },
  madhapur: { x: 50, y: 36, size: 44 },
  kondapur: { x: 42, y: 58, size: 38 },
  banjara: { x: 68, y: 60, size: 30 },
};

function getCoverageColor(pct: number) {
  if (pct >= 85) return "bg-emerald-500";
  if (pct >= 70) return "bg-amber-500";
  return "bg-rose-500";
}

export default function LocationManagement() {
  const [cities, setCities] = useState<City[]>(INITIAL_CITIES);
  const [selectedCityId, setSelectedCityId] = useState<string>("all");
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [expandedZone, setExpandedZone] = useState<string | null>(null);

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingZone, setEditingZone] = useState<{ zone: ServiceZone; cityId: string } | null>(null);

  // New Zone Form
  const [newCityId, setNewCityId] = useState("pune");
  const [newArea, setNewArea] = useState("");
  const [newPincode, setNewPincode] = useState("");
  const [newServices, setNewServices] = useState<Record<string, boolean>>({
    "AC & HVAC Repair": true,
    "Plumbing Services": true,
    "Electrical & Wiring": true,
    "Home Deep Cleaning": true,
  });

  const selectedCity = cities.find((c) => c.id === selectedCityId);
  const allZones = cities.flatMap((c) => c.zones);

  const displayZones =
    selectedCityId === "all"
      ? allZones
      : selectedCity?.zones ?? [];

  const filteredZones = displayZones.filter(
    (z) =>
      z.area.toLowerCase().includes(search.toLowerCase()) ||
      z.city.toLowerCase().includes(search.toLowerCase()) ||
      z.pincode.includes(search)
  );

  const totalProviders = cities.reduce((s, c) => s + c.totalProviders, 0);
  const totalCustomers = cities.reduce((s, c) => s + c.totalCustomers, 0);
  const totalBookings = cities.reduce((s, c) => s + c.monthlyBookings, 0);
  const totalZones = allZones.length;
  const activeZones = allZones.filter((z) => z.isEnabled).length;

  // Toggle Zone Availability
  const toggleZone = (zoneId: string, cityId: string) => {
    setCities((prev) =>
      prev.map((c) => {
        if (c.id === cityId) {
          const updated = c.zones.map((z) =>
            z.id === zoneId ? { ...z, isEnabled: !z.isEnabled } : z
          );
          return { ...c, zones: updated };
        }
        return c;
      })
    );
  };

  // Add Zone
  const handleAddZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArea.trim() || !newPincode.trim()) return;

    const targetCity = cities.find((c) => c.id === newCityId);
    if (!targetCity) return;

    const newZoneObj: ServiceZone = {
      id: `zone-${Date.now()}`,
      area: newArea.trim(),
      city: targetCity.name,
      state: targetCity.state,
      pincode: newPincode.trim(),
      providerCount: 45,
      activeProviders: 32,
      customerCount: 1200,
      bookingsThisMonth: 180,
      avgResponseTimeMin: 14,
      coveragePercent: 78,
      isEnabled: true,
      launchedAt: "Just launched",
      topServices: Object.keys(newServices).filter((k) => newServices[k]),
      serviceAvailability: newServices,
    };

    setCities((prev) =>
      prev.map((c) =>
        c.id === newCityId
          ? {
              ...c,
              zones: [newZoneObj, ...c.zones],
              totalProviders: c.totalProviders + 45,
              totalCustomers: c.totalCustomers + 1200,
              monthlyBookings: c.monthlyBookings + 180,
            }
          : c
      )
    );

    setNewArea("");
    setNewPincode("");
    setShowAddModal(false);
  };

  // Save Edited Zone
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingZone) return;

    const { zone, cityId } = editingZone;
    setCities((prev) =>
      prev.map((c) => {
        if (c.id === cityId) {
          return {
            ...c,
            zones: c.zones.map((z) => (z.id === zone.id ? zone : z)),
          };
        }
        return c;
      })
    );

    setEditingZone(null);
  };

  const currentCityZones = selectedCity?.zones ?? [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              Operations & Geometry
            </Badge>
            <span className="text-xs text-slate-500">Service Area & Territory Coverage</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Location & Service Area Management
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 text-xs font-semibold shadow-sm shadow-indigo-500/20"
          >
            <FiPlus className="h-4 w-4" /> Add Service Zone
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Active Metros", value: cities.filter((c) => c.isEnabled).length, total: cities.length, icon: FiGlobe, color: "from-indigo-500 to-violet-600", shadow: "shadow-indigo-500/20" },
          { label: "Operational Zones", value: activeZones, total: totalZones, icon: FiMapPin, color: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/20" },
          { label: "Fleet Providers", value: totalProviders.toLocaleString("en-IN"), icon: FiUsers, color: "from-blue-500 to-cyan-600", shadow: "shadow-blue-500/20" },
          { label: "Monthly Demand", value: `${totalBookings.toLocaleString("en-IN")} Bookings`, icon: FiActivity, color: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/20" },
        ].map((kpi) => (
          <Card
            key={kpi.label}
            className="border border-slate-200/80 bg-white/90 p-5 dark:border-white/10 dark:bg-neutral-900/80 shadow-xs"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</p>
                {"total" in kpi && (
                  <p className="text-[11px] text-slate-400 mt-0.5">{kpi.total} total configured</p>
                )}
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.color} shadow-lg ${kpi.shadow}`}>
                <kpi.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* City Tabs and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-white/10">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => { setSelectedCityId("all"); setSelectedZoneId(null); }}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
              selectedCityId === "all"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
            }`}
          >
            All Cities ({cities.length})
          </button>
          {cities.map((city) => (
            <button
              key={city.id}
              onClick={() => { setSelectedCityId(city.id); setSelectedZoneId(null); }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                selectedCityId === city.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
              }`}
            >
              {city.name}
              <span className="ml-1.5 opacity-70 text-[10px]">
                ({city.zones.filter((z) => z.isEnabled).length}/{city.zones.length})
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-xs">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search areas, pincodes, cities..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
          />
        </div>
      </div>

      {/* Main Layout: Interactive Map Visual + Data Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Map Style Overview (4 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border border-slate-200/80 bg-white/90 p-5 dark:border-white/10 dark:bg-neutral-900/80 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {selectedCity ? `${selectedCity.name} Metro Grid` : "Pan-India Operational Density"}
                </p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Territory & Fleet Coverage
                </h3>
              </div>
              <Badge className="bg-indigo-50 text-[10px] text-indigo-700 font-semibold dark:bg-indigo-500/20 dark:text-indigo-300">
                Interactive Grid
              </Badge>
            </div>

            {/* Simulated Map Canvas */}
            <div className="relative h-64 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-neutral-900 p-4">
              {/* Grid texture */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(148,163,184,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.2) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />

              {/* Road lines */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
                <polyline points="0,70 120,60 240,110 360,90 480,120" stroke="rgba(148,163,184,0.15)" strokeWidth="3" fill="none" />
                <polyline points="0,180 140,150 280,190 420,160 480,200" stroke="rgba(148,163,184,0.15)" strokeWidth="3" fill="none" />
                <polyline points="100,0 120,80 140,160 160,260" stroke="rgba(148,163,184,0.12)" strokeWidth="2.5" fill="none" />
                <polyline points="280,0 270,100 290,190 310,260" stroke="rgba(148,163,184,0.12)" strokeWidth="2.5" fill="none" />
              </svg>

              {/* Zones plotted */}
              {(selectedCity ? selectedCity.zones : allZones.slice(0, 10)).map((zone) => {
                const pos = ZONE_MAP_POSITIONS[zone.id] ?? { x: 50, y: 50, size: 38 };
                const isSelected = selectedZoneId === zone.id;

                return (
                  <div
                    key={zone.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    onClick={() => setSelectedZoneId(isSelected ? null : zone.id)}
                    title={`${zone.area}: ${zone.activeProviders} active providers (${zone.coveragePercent}% coverage)`}
                  >
                    {isSelected && (
                      <div
                        className="absolute inset-0 animate-ping rounded-full bg-indigo-400/50"
                        style={{ width: pos.size + 14, height: pos.size + 14, margin: -7 }}
                      />
                    )}
                    <div
                      className={`flex items-center justify-center rounded-full font-bold text-white shadow-lg transition-all ${
                        !zone.isEnabled
                          ? "bg-slate-600/70 border border-slate-400/40 text-[9px]"
                          : isSelected
                          ? "bg-gradient-to-br from-indigo-500 to-violet-600 ring-2 ring-white scale-110"
                          : "bg-indigo-600/85 hover:bg-indigo-500"
                      }`}
                      style={{ width: pos.size, height: pos.size, fontSize: Math.max(9, pos.size / 4.2) }}
                    >
                      {zone.area.slice(0, 3).toUpperCase()}
                    </div>
                  </div>
                );
              })}

              {/* Legend & Controls */}
              <div className="absolute bottom-2.5 left-2.5 flex items-center gap-3 rounded-lg bg-black/60 px-2.5 py-1 text-[10px] text-slate-300 backdrop-blur-xs">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" /> Active Area
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-slate-500" /> Disabled Area
                </span>
              </div>
              <div className="absolute top-2.5 right-2.5 text-[9px] text-slate-400 bg-black/40 px-2 py-0.5 rounded-md">
                Click zone pin to filter
              </div>
            </div>

            {/* Selected Zone Quick Details */}
            {selectedZoneId && (() => {
              const cur = allZones.find((z) => z.id === selectedZoneId);
              if (!cur) return null;
              const parentCity = cities.find((c) => c.name === cur.city);

              return (
                <div className="mt-4 rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 dark:border-indigo-500/20 dark:bg-indigo-500/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-xs text-indigo-950 dark:text-indigo-200">{cur.area}</span>
                      <p className="text-[11px] text-slate-500">{cur.city} · Pincode {cur.pincode}</p>
                    </div>
                    <Badge className={cur.isEnabled ? "bg-emerald-100 text-emerald-700 text-[10px]" : "bg-slate-200 text-slate-700 text-[10px]"}>
                      {cur.isEnabled ? "Active Service Area" : "Temporarily Offline"}
                    </Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-white p-2 shadow-2xs dark:bg-neutral-800">
                      <p className="text-[10px] text-slate-400">Providers</p>
                      <p className="font-bold text-slate-900 dark:text-white">{cur.activeProviders}/{cur.providerCount}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-2xs dark:bg-neutral-800">
                      <p className="text-[10px] text-slate-400">Response</p>
                      <p className="font-bold text-slate-900 dark:text-white">{cur.avgResponseTimeMin} min</p>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-2xs dark:bg-neutral-800">
                      <p className="text-[10px] text-slate-400">Coverage</p>
                      <p className="font-bold text-indigo-600 dark:text-indigo-400">{cur.coveragePercent}%</p>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingZone({ zone: cur, cityId: parentCity?.id ?? "pune" })}
                      className="h-8 flex-1 text-xs font-semibold"
                    >
                      <FiEdit2 className="mr-1 h-3 w-3" /> Edit Area & Services
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => toggleZone(cur.id, parentCity?.id ?? "pune")}
                      className={`h-8 flex-1 text-xs font-semibold text-white ${
                        cur.isEnabled ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      {cur.isEnabled ? "Disable Area" : "Enable Area"}
                    </Button>
                  </div>
                </div>
              );
            })()}
          </Card>
        </div>

        {/* Right Column: Zone & Area Directory Table (7 cols) */}
        <div className="lg:col-span-7">
          <Card className="border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3.5 dark:border-white/10">
              <div className="flex items-center gap-2">
                <FiMapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-neutral-200">
                  Service Area Directory ({filteredZones.length})
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">
                Click row for service availability checklist
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wide dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                    <th className="px-4 py-3">City & Area</th>
                    <th className="px-4 py-3">Fleet (Active/Total)</th>
                    <th className="px-4 py-3">Customers</th>
                    <th className="px-4 py-3">Bookings</th>
                    <th className="px-4 py-3">Coverage</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredZones.map((zone) => {
                    const parentCity = cities.find((c) => c.name === zone.city);
                    const isSelected = selectedZoneId === zone.id;
                    const isExpanded = expandedZone === zone.id;

                    return (
                      <React.Fragment key={zone.id}>
                        <tr
                          className={`transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02] ${
                            isSelected ? "bg-indigo-50/60 dark:bg-indigo-500/10" : ""
                          }`}
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setExpandedZone(isExpanded ? null : zone.id)}
                              className="flex items-center gap-1.5 text-left font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                            >
                              <FiChevronRight
                                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                              />
                              <div>
                                <span>{zone.area}</span>
                                <div className="text-[10px] font-normal text-slate-400">
                                  {zone.city} · {zone.pincode}
                                </div>
                              </div>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-bold text-slate-900 dark:text-white">{zone.activeProviders}</span>
                            <span className="text-slate-400"> / {zone.providerCount}</span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-700 dark:text-neutral-300">
                            {zone.customerCount.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-700 dark:text-neutral-300">
                            {zone.bookingsThisMonth.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <div
                                  className={`h-full rounded-full ${getCoverageColor(zone.coveragePercent)}`}
                                  style={{ width: `${zone.coveragePercent}%` }}
                                />
                              </div>
                              <span className="font-bold text-[11px] text-slate-700 dark:text-neutral-300">
                                {zone.coveragePercent}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleZone(zone.id, parentCity?.id ?? "pune")}
                              className="group flex items-center gap-1"
                              title={zone.isEnabled ? "Click to disable area" : "Click to enable area"}
                            >
                              {zone.isEnabled ? (
                                <Badge className="bg-emerald-50 text-emerald-700 font-bold dark:bg-emerald-500/15 dark:text-emerald-300 group-hover:bg-emerald-100">
                                  Live
                                </Badge>
                              ) : (
                                <Badge className="bg-slate-100 text-slate-500 font-semibold dark:bg-white/10 dark:text-neutral-400 group-hover:bg-slate-200">
                                  Disabled
                                </Badge>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setSelectedZoneId(isSelected ? null : zone.id)}
                                title="Locate on Map"
                                className="h-7 w-7 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                              >
                                <FiEye className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setEditingZone({ zone, cityId: parentCity?.id ?? "pune" })}
                                title="Edit Location & Services"
                                className="h-7 w-7 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                              >
                                <FiEdit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => toggleZone(zone.id, parentCity?.id ?? "pune")}
                                title={zone.isEnabled ? "Disable Area" : "Enable Area"}
                                className={`h-7 w-7 rounded-lg ${
                                  zone.isEnabled ? "text-emerald-600" : "text-slate-400"
                                }`}
                              >
                                {zone.isEnabled ? (
                                  <FiToggleRight className="h-4 w-4" />
                                ) : (
                                  <FiToggleLeft className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </td>
                        </tr>

                        {/* Collapsible Service Availability Checklist */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.tr
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                            >
                              <td colSpan={7} className="bg-slate-50/80 px-6 py-3.5 dark:bg-neutral-800/40">
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                      Active Service Availability in {zone.area}
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                      Avg arrival SLA: {zone.avgResponseTimeMin} mins
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {AVAILABLE_SERVICES_LIST.map((srv) => {
                                      const isAvail = zone.serviceAvailability?.[srv] ?? true;
                                      return (
                                        <div
                                          key={srv}
                                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                                            isAvail
                                              ? "border-emerald-200/80 bg-emerald-50/60 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                                              : "border-slate-200 bg-white text-slate-400 opacity-60 dark:border-white/5 dark:bg-neutral-800"
                                          }`}
                                        >
                                          {isAvail ? (
                                            <FiCheckCircle className="h-3.5 w-3.5 text-emerald-600 flex-none" />
                                          ) : (
                                            <FiX className="h-3.5 w-3.5 text-slate-400 flex-none" />
                                          )}
                                          <span className="truncate font-medium">{srv}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </td>
                            </motion.tr>
                          )}
                        </AnimatePresence>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* ADD LOCATION MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setShowAddModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              className="relative w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Add New Service Territory</h2>
                  <p className="text-xs text-slate-500">Configure new operational area, pincode and service coverage</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddZone} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">Target Metro</label>
                    <select
                      value={newCityId}
                      onChange={(e) => setNewCityId(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.state})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">Pincode</label>
                    <input
                      required
                      value={newPincode}
                      onChange={(e) => setNewPincode(e.target.value)}
                      placeholder="e.g. 411045"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">Area Name</label>
                  <input
                    required
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    placeholder="e.g. Magarpatta City"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                    Active Service Availability Checklist
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto rounded-xl border border-slate-200/80 p-2 dark:border-white/10">
                    {AVAILABLE_SERVICES_LIST.map((srv) => (
                      <label key={srv} className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs hover:bg-slate-50 dark:hover:bg-white/5">
                        <input
                          type="checkbox"
                          checked={newServices[srv] ?? false}
                          onChange={(e) =>
                            setNewServices({ ...newServices, [srv]: e.target.checked })
                          }
                          className="accent-indigo-600 rounded"
                        />
                        <span className="truncate">{srv}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                    <FiCheck className="mr-1.5 h-4 w-4" /> Save Service Area
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT LOCATION MODAL */}
      <AnimatePresence>
        {editingZone && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setEditingZone(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              className="relative w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Edit Service Area</h2>
                  <p className="text-xs text-slate-500">
                    Modify area boundaries, response SLA and service switches
                  </p>
                </div>
                <button
                  onClick={() => setEditingZone(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">Area Name</label>
                    <input
                      required
                      value={editingZone.zone.area}
                      onChange={(e) =>
                        setEditingZone({
                          ...editingZone,
                          zone: { ...editingZone.zone, area: e.target.value },
                        })
                      }
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">Pincode</label>
                    <input
                      required
                      value={editingZone.zone.pincode}
                      onChange={(e) =>
                        setEditingZone({
                          ...editingZone,
                          zone: { ...editingZone.zone, pincode: e.target.value },
                        })
                      }
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                      Average Arrival SLA (minutes)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={60}
                      value={editingZone.zone.avgResponseTimeMin}
                      onChange={(e) =>
                        setEditingZone({
                          ...editingZone,
                          zone: { ...editingZone.zone, avgResponseTimeMin: Number(e.target.value) },
                        })
                      }
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                      Territory Status
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingZone({
                          ...editingZone,
                          zone: { ...editingZone.zone, isEnabled: !editingZone.zone.isEnabled },
                        })
                      }
                      className={`h-9 w-full rounded-xl flex items-center justify-center gap-2 text-xs font-bold border transition ${
                        editingZone.zone.isEnabled
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-slate-100 border-slate-200 text-slate-600 dark:bg-white/5 dark:text-neutral-400"
                      }`}
                    >
                      {editingZone.zone.isEnabled ? (
                        <>
                          <FiCheckCircle className="h-4 w-4" /> Operational
                        </>
                      ) : (
                        <>
                          <FiAlertCircle className="h-4 w-4" /> Disabled
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                    Service Switches (Enable / Disable per service category)
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto rounded-xl border border-slate-200/80 p-2 dark:border-white/10">
                    {AVAILABLE_SERVICES_LIST.map((srv) => {
                      const enabled = editingZone.zone.serviceAvailability?.[srv] ?? true;
                      return (
                        <label
                          key={srv}
                          className="flex cursor-pointer items-center justify-between rounded-lg p-1.5 text-xs hover:bg-slate-50 dark:hover:bg-white/5"
                        >
                          <span className="truncate">{srv}</span>
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={(e) =>
                              setEditingZone({
                                ...editingZone,
                                zone: {
                                  ...editingZone.zone,
                                  serviceAvailability: {
                                    ...editingZone.zone.serviceAvailability,
                                    [srv]: e.target.checked,
                                  },
                                },
                              })
                            }
                            className="accent-indigo-600 rounded"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <Button type="button" variant="outline" onClick={() => setEditingZone(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                    <FiCheck className="mr-1.5 h-4 w-4" /> Save Changes
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
