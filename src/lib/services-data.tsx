import { FiTool, FiZap, FiDroplet } from "react-icons/fi";
import { MdAcUnit, MdCleaningServices, MdFormatPaint } from "react-icons/md";
import { GiHammerNails } from "react-icons/gi";
import { FaBug, FaCut, FaTruckMoving } from "react-icons/fa";
import { TbCarFan1 } from "react-icons/tb";

export interface Category {
  id: string;
  name: string;
  subtitle: string;
  icon: React.ReactNode | string;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  priceFrom: number;
  rating: number;
  icon: React.ReactNode;
  popular?: boolean;
}

export const CATEGORIES: Category[] = [
  { id: "plumbing", name: "Plumbing", subtitle: "Taps, pipes & leaks", icon: <FiTool className="h-6 w-6" /> },
  { id: "electrical", name: "Electrical", subtitle: "Wiring & repairs", icon: <FiZap className="h-6 w-6" /> },
  { id: "carpentry", name: "Carpentry", subtitle: "Furniture & fittings", icon: <GiHammerNails className="h-6 w-6" /> },
  { id: "ac-appliance", name: "AC & Appliance", subtitle: "Service & repair", icon: <MdAcUnit className="h-6 w-6" /> },
  { id: "cleaning", name: "Cleaning", subtitle: "Home & office", icon: <MdCleaningServices className="h-6 w-6" /> },
  { id: "painting", name: "Painting", subtitle: "Interior & exterior", icon: <MdFormatPaint className="h-6 w-6" /> },
  { id: "pest-control", name: "Pest Control", subtitle: "Safe & effective", icon: <FaBug className="h-5 w-5" /> },
  { id: "ro-water-purifier", name: "RO & Water Purifier", subtitle: "Install & service", icon: <FiDroplet className="h-6 w-6" /> },
  { id: "salon-at-home", name: "Salon at Home", subtitle: "Grooming & spa", icon: <FaCut className="h-5 w-5" /> },
  { id: "packers-movers", name: "Packers & Movers", subtitle: "Safe relocation", icon: <FaTruckMoving className="h-5 w-5" /> },
];

export const SERVICES: Service[] = [
  // popular rail (home page)
  { id: "ac-service", categoryId: "ac-appliance", name: "AC Service", description: "Full service, gas refill & repairs.", priceFrom: 399, rating: 4.7, icon: <MdAcUnit className="h-6 w-6" />, popular: true },
  { id: "tap-repair", categoryId: "plumbing", name: "Tap Repair", description: "Leaky or broken taps fixed fast.", priceFrom: 199, rating: 4.6, icon: <FiTool className="h-6 w-6" />, popular: true },
  { id: "fan-installation", categoryId: "electrical", name: "Fan Installation", description: "Ceiling or wall fan setup.", priceFrom: 299, rating: 4.8, icon: <TbCarFan1 className="h-6 w-6" />, popular: true },
  { id: "home-cleaning", categoryId: "cleaning", name: "Home Cleaning", description: "Deep cleaning for your entire home.", priceFrom: 349, rating: 4.9, icon: <MdCleaningServices className="h-6 w-6" />, popular: true },
  { id: "furniture-assembly", categoryId: "carpentry", name: "Furniture Assembly", description: "Assembly & fitting of new furniture.", priceFrom: 249, rating: 4.5, icon: <GiHammerNails className="h-6 w-6" />, popular: true },
  { id: "geyser-repair", categoryId: "ac-appliance", name: "Geyser Repair", description: "Diagnosis and repair of geysers.", priceFrom: 279, rating: 4.6, icon: <FiTool className="h-6 w-6" />, popular: true },
  { id: "haircut-at-home", categoryId: "salon-at-home", name: "Haircut at Home", description: "Professional stylist at your doorstep.", priceFrom: 349, rating: 4.9, icon: <FaCut className="h-5 w-5" />, popular: true },
  // extra catalog items for the full select-service grid
  { id: "pipe-leakage-repair", categoryId: "plumbing", name: "Pipe Leakage Repair", description: "Diagnose and fix pipe leaks.", priceFrom: 299, rating: 4.7, icon: <FiDroplet className="h-6 w-6" /> },
  { id: "bathroom-fitting", categoryId: "plumbing", name: "Bathroom Fitting", description: "Install or replace bathroom fixtures.", priceFrom: 399, rating: 4.6, icon: <FiDroplet className="h-6 w-6" /> },
  { id: "switch-socket-fix", categoryId: "electrical", name: "Switch & Socket Fix", description: "Repair or replace switches, sockets.", priceFrom: 129, rating: 4.9, icon: <FiZap className="h-6 w-6" /> },
  { id: "ac-installation", categoryId: "ac-appliance", name: "AC Installation", description: "Split or window AC installation.", priceFrom: 699, rating: 4.6, icon: <MdAcUnit className="h-6 w-6" /> },
  { id: "kitchen-cleaning", categoryId: "cleaning", name: "Kitchen Cleaning", description: "Degreasing and deep kitchen clean.", priceFrom: 449, rating: 4.7, icon: <MdCleaningServices className="h-6 w-6" /> },
  { id: "wall-painting", categoryId: "painting", name: "Wall Painting", description: "Interior wall painting, per room.", priceFrom: 1499, rating: 4.7, icon: <MdFormatPaint className="h-6 w-6" /> },
  { id: "pest-control-general", categoryId: "pest-control", name: "General Pest Control", description: "Cockroach, ant & pest treatment.", priceFrom: 599, rating: 4.8, icon: <FaBug className="h-5 w-5" /> },
  { id: "ro-installation", categoryId: "ro-water-purifier", name: "RO Installation", description: "Water purifier install & service.", priceFrom: 599, rating: 4.5, icon: <FiDroplet className="h-6 w-6" /> },
  { id: "home-shifting", categoryId: "packers-movers", name: "Home Shifting", description: "Safe, insured packing & moving.", priceFrom: 1999, rating: 4.6, icon: <FaTruckMoving className="h-5 w-5" /> },
];