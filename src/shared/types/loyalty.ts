export type MemberRole = "mason" | "painter" | "customer" | "";

export type PaymentMethod = "Cash" | "UPI";

export interface Member {
  phone: string; // 10-digit ID
  name: string;
  village: string;
  role: MemberRole;
  totalBags: number; // lifetime total cement bags
  cycleBags: number; // bags in current 500-bag reward cycle
  rewardsGivenCount: number; // how many 500-bag rewards received
  totalAmount: number;
  totalPaid?: number;
  totalDue?: number;
  totalCommission: number; // 8% commission earned by painters
  commissionPaid: number;
  points: number;
  stamps: number; // 1 stamp per 50 bags in current cycle
  status: "Active" | "Inactive";
  updatedAt?: unknown;
}

export interface PurchaseTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  createdAt?: number; // epoch ms when entered
  itemSummary: string; // e.g., "50 Cements" or "Asian Paints Buckets"
  otherItemName?: string; // specific item name when purchaseType is "other"
  bags: number;
  amount: number;
  paidAmount?: number;
  dueAmount?: number;
  paymentMethod?: PaymentMethod;
  commissionEarned: number; // 8% of amount for painters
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
  unit: string;
  price: number;
  stock: number;
  description: string;
  imageUrl?: string;
  updatedAt?: unknown;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type PermissionRequestStatus = "pending" | "contacted" | "completed";

export interface PermissionRequest {
  id: string;
  name: string;
  phone: string;
  region: string;
  serviceType: string;
  status: PermissionRequestStatus;
  createdAt?: unknown;
}

export interface Booking {
  id: string;
  billId: string;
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
export const BAGS_FOR_REWARD = 500;
export const STAMPS_FOR_REWARD = 10;
export const POINTS_GOAL = 200;
export const PAINTER_COMMISSION_RATE = 0.08; // 8%

export function calculateStamps(totalBags: number): number {
  return Math.floor(Math.max(0, totalBags) / BAGS_PER_STAMP);
}

export function calculatePainterCommission(amount: number): number {
  return Math.round(Math.max(0, amount) * PAINTER_COMMISSION_RATE);
}

export function generateBillId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SGS-${y}${m}${d}-${rand}`;
}

export function getMemberLevel(points: number): {
  level: number;
  labelTe: string;
  labelEn: string;
} {
  if (points >= 200) {
    return { level: 4, labelTe: "మెగా గిఫ్ట్ అర్హత!", labelEn: "Mega Gift Eligible" };
  }
  if (points >= 150) {
    return { level: 3, labelTe: "గోల్డ్ లెవెల్ (Level 3)", labelEn: "Gold Level" };
  }
  if (points >= 100) {
    return { level: 2, labelTe: "సిల్వర్ స్టార్ (Level 2)", labelEn: "Silver Star" };
  }
  if (points >= 50) {
    return { level: 1, labelTe: "బ్రాంజ్ లెవెల్ (Level 1)", labelEn: "Bronze Level" };
  }
  return { level: 0, labelTe: "స్టార్టర్ మెంబర్", labelEn: "Starter Member" };
}

export function formatLocalYMD(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateWithTime(dateStr: string, createdAt?: number): string {
  if (typeof createdAt === "number" && createdAt > 0) {
    return new Date(createdAt).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return dateStr;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  cement: "Cement",
  steel: "Steel & Iron",
  paints: "Paints",
  hardware: "Roofing & Hardware",
};
