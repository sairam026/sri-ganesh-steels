export type MemberRole = "mason" | "painter" | "customer";

export interface Member {
  phone: string; // 10-digit ID
  name: string;
  village: string;
  role: MemberRole;
  totalBags: number;
  totalAmount: number;
  points: number;
  stamps: number; // 1 stamp per 50 bags
  status: "Active" | "Inactive";
  updatedAt?: unknown;
}

export interface PurchaseTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  itemSummary: string; // e.g., "50 Cements"
  bags: number;
  amount: number;
  pointsAdded: number;
}

export interface RewardRedemption {
  id: string;
  redeemedAt: string;
  rewardLabel: string;
  pointsDeducted: number;
}

export type ProductCategory = "cement" | "steel" | "paints" | "hardware";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  brand: string;
  unit: string; // e.g. "Bag", "Kg", "Ton", "Litre", "Piece"
  price: number; // 0 means "Call for Best Wholesale Price"
  stock: number; // 0 means "No Stock"
  description: string;
  imageUrl?: string;
  updatedAt?: unknown;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export interface Booking {
  id: string;
  productId: string;
  productName: string;
  unit: string;
  customerName: string;
  customerPhone: string;
  village: string;
  quantity: number;
  note?: string;
  status: BookingStatus;
  createdAt?: unknown;
}

export interface SiteSettings {
  shopName: string;
  proprietor: string;
  address: string;
  phone: string;
  logoUrl: string;
  galleryUrls: string[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  shopName: "శ్రీ గణేష్ స్టీల్స్ అండ్ సిమెంట్",
  proprietor: "సంగెపు గణేష్",
  address: "హైదరాబాద్ రోడ్డు - చండూరు, చిట్టి వాగు ప్రక్కన, చేనేత సహకార సంఘం ఎదురుగా",
  phone: "8686249595",
  logoUrl: "",
  galleryUrls: [],
};

export const BAGS_PER_STAMP = 50;
export const STAMPS_FOR_VOUCHER = 10;
export const POINTS_GOAL = 200;

export function calculateStamps(totalBags: number): number {
  return Math.floor(Math.max(0, totalBags) / BAGS_PER_STAMP);
}

export function getMemberLevel(points: number): {
  level: number;
  labelTe: string;
  labelEn: string;
} {
  if (points >= 200) {
    return { level: 4, labelTe: "🏆 మెగా గిఫ్ట్ అర్హత!", labelEn: "Mega Gift Eligible" };
  }
  if (points >= 150) {
    return { level: 3, labelTe: "🥇 గోల్డ్ లెవెల్ (Level 3)", labelEn: "Gold Level" };
  }
  if (points >= 100) {
    return { level: 2, labelTe: "🥈 సిల్వర్ స్టార్ (Level 2)", labelEn: "Silver Star" };
  }
  if (points >= 50) {
    return { level: 1, labelTe: "⭐ బ్రాంజ్ లెవెల్ (Level 1)", labelEn: "Bronze Level" };
  }
  return { level: 0, labelTe: "🧱 స్టార్టర్ మెంబర్", labelEn: "Starter Member" };
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  cement: "🧱 సిమెంట్ (Cement)",
  steel: "🔩 స్టీల్ & ఐరన్ (Steel)",
  paints: "🎨 పెయింట్స్ (Paints)",
  hardware: "🏠 రూఫింగ్ & హార్డ్‌వేర్",
};
