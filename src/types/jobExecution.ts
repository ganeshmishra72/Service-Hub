// types/jobExecution.ts
import type { IconType } from "react-icons";

export type ExecutionStage =
  | "navigation"     // Navigation to customer
  | "arrived"        // Arrived at customer location
  | "start_service"  // Pre-service check & start confirmation
  | "in_progress"    // Service in progress (Before/After photos & Materials)
  | "completed";     // Completed & invoice

export interface GeoLocation {
  address: string;
  landmark?: string;
  city?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface CustomerContact {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  rating: number;
  totalBookings: number;
  memberSince: string;
  preferredLanguage?: string;
}

export interface JobImageItem {
  id: string;
  phase: "before" | "after";
  name: string;
  url: string;
  timestamp: string;
  notes?: string;
  uploadProgress?: number; // 0 to 100
  isUploading?: boolean;
}

export interface MaterialItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number; // quantity * unitPrice
  notes?: string;
  category?: string;
  addedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "provider" | "customer";
  text: string;
  time: string;
}

export interface ExecutionJob {
  id: string;
  serviceTitle: string;
  category: string;
  basePrice: number;
  customer: CustomerContact;
  customerLocation: GeoLocation;
  providerLocation: GeoLocation & {
    gpsStatus: "active" | "searching" | "offline";
    accuracy: string;
    lastUpdated: string;
  };
  navigation: {
    distance: string;
    eta: string;
    trafficCondition: "low" | "moderate" | "heavy";
    nextTurnInstruction: string;
  };
  customerProblem: {
    title: string;
    description: string;
    urgency: "normal" | "urgent" | "emergency";
    customerProvidedPhotos?: string[];
  };
  schedule: {
    date: string;
    scheduledTime: string;
    actualArrivalTime?: string;
    actualStartTime?: string;
    completedTime?: string;
  };
  providerNotes: string;
  images: JobImageItem[];
  materials: MaterialItem[];
  stage: ExecutionStage;
}
