export enum UserRole {
  RESTAURANT = 'RESTAURANT', // Donor
  SHELTER = 'SHELTER', // Recipient (NGO)
  DRIVER = 'DRIVER', // Courier (Volunteer)
  ADMIN = 'ADMIN' // System Admin
}

export enum DonationStatus {
  AVAILABLE = 'AVAILABLE',
  ASSIGNED = 'ASSIGNED', // Claimed by Shelter
  IN_TRANSIT = 'IN_TRANSIT', // Picked up by Driver
  DELIVERED = 'DELIVERED'
}

export interface Location {
  id: string;
  x: number; // Percentage 0-100 for mock map visuals
  y: number; // Percentage 0-100 for mock map visuals
  lat?: number; // Real latitude for navigation
  lng?: number; // Real longitude for navigation
  name: string;
  type: 'restaurant' | 'shelter' | 'store';
}

export interface NutritionInfo {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
}

export interface DonationItem {
  id: string;
  donorName: string;
  donorId: string;
  items: string[];
  type: 'prepared_food' | 'groceries';
  expiryTime: string; // ISO string
  status: DonationStatus;
  location: Location;
  weightKg: number;
  nutrition?: NutritionInfo;
  proofProvided?: boolean;
  claimedBy?: string; // ID of Shelter/NGO
  courierId?: string; // ID of Driver/Volunteer
}

export interface UserProfile {
  id: string;
  mobile: string;
  role: UserRole;
  location: { lat: number; lng: number };
  licenseVerified?: boolean;
  isVerified?: boolean; // For NGO/Admin verification
}

export interface Delivery {
  id: string;
  donationId: string;
  driverId: string;
  currentLat: number; 
  currentLng: number;
  etaMinutes: number;
  status: 'picking_up' | 'delivering' | 'completed';
}