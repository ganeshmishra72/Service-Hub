// Shared provider data used across Map, List, and Profile screens

export interface Provider {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  specialty: string;
  skills: string[];
  experience: number; // years
  rating: number;
  reviews: number;
  distance: string;
  distanceKm: number;
  priceFrom: number;
  badge: string;
  badgeColor: string;
  available: string;
  availableColor: string;
  verified: boolean;
  jobs: number;
  // Map coordinates as % of map container (0-100)
  mapX: number;
  mapY: number;
}

export const PROVIDERS: Provider[] = [
  {
    id: "p1",
    name: "Rajesh Kumar",
    initials: "RK",
    avatarBg: "from-orange-400 to-amber-500",
    specialty: "AC & Appliance Expert",
    skills: ["AC Repair", "Gas Refill", "Split AC", "Window AC"],
    experience: 9,
    rating: 4.9,
    reviews: 312,
    distance: "1.2 km",
    distanceKm: 1.2,
    priceFrom: 399,
    badge: "Top Rated",
    badgeColor: "bg-amber-100 text-amber-700 border-amber-200",
    available: "Available now",
    availableColor: "text-emerald-600",
    verified: true,
    jobs: 840,
    mapX: 58,
    mapY: 36,
  },
  {
    id: "p2",
    name: "Kiran Thakur",
    initials: "KT",
    avatarBg: "from-emerald-400 to-teal-500",
    specialty: "HVAC Certified Technician",
    skills: ["HVAC", "Duct Cleaning", "Thermostat", "Ventilation"],
    experience: 7,
    rating: 4.9,
    reviews: 198,
    distance: "0.9 km",
    distanceKm: 0.9,
    priceFrom: 449,
    badge: "Nearest",
    badgeColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    available: "Available now",
    availableColor: "text-emerald-600",
    verified: true,
    jobs: 620,
    mapX: 44,
    mapY: 52,
  },
  {
    id: "p3",
    name: "Sunita Marathe",
    initials: "SM",
    avatarBg: "from-violet-400 to-purple-500",
    specialty: "Home Appliance Specialist",
    skills: ["Washing Machine", "Refrigerator", "AC Service", "Microwave"],
    experience: 6,
    rating: 4.7,
    reviews: 154,
    distance: "2.8 km",
    distanceKm: 2.8,
    priceFrom: 379,
    badge: "Best Value",
    badgeColor: "bg-blue-100 text-blue-700 border-blue-200",
    available: "In 30 min",
    availableColor: "text-amber-600",
    verified: true,
    jobs: 410,
    mapX: 72,
    mapY: 63,
  },
  {
    id: "p4",
    name: "Amit Pawar",
    initials: "AP",
    avatarBg: "from-blue-400 to-indigo-500",
    specialty: "Multi-Service Technician",
    skills: ["Electrical", "Plumbing", "AC Repair", "Fan Repair"],
    experience: 11,
    rating: 4.8,
    reviews: 276,
    distance: "3.5 km",
    distanceKm: 3.5,
    priceFrom: 429,
    badge: "Experienced",
    badgeColor: "bg-violet-100 text-violet-700 border-violet-200",
    available: "In 1 hr",
    availableColor: "text-amber-600",
    verified: true,
    jobs: 720,
    mapX: 30,
    mapY: 30,
  },
  {
    id: "p5",
    name: "Priya Salvi",
    initials: "PS",
    avatarBg: "from-rose-400 to-pink-500",
    specialty: "Electrical & AC Repair",
    skills: ["Electrical Wiring", "AC Installation", "MCB", "Switch Repair"],
    experience: 4,
    rating: 4.6,
    reviews: 89,
    distance: "4.1 km",
    distanceKm: 4.1,
    priceFrom: 359,
    badge: "Rising Star",
    badgeColor: "bg-rose-100 text-rose-700 border-rose-200",
    available: "Tomorrow",
    availableColor: "text-neutral-500",
    verified: false,
    jobs: 130,
    mapX: 20,
    mapY: 68,
  },
];
