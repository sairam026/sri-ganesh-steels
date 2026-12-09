import {
  get,
  push,
  ref,
  remove,
  runTransaction,
  serverTimestamp,
  set,
  update,
} from "firebase/database";
import { rtdb } from "@/core/services/firebase";
import {
  calculateStamps,
  DEFAULT_SITE_SETTINGS,
  type Booking,
  type BookingStatus,
  type Member,
  type MemberRole,
  type Product,
  type PurchaseTransaction,
  type RewardRedemption,
  type SiteSettings,
} from "@/shared/types/loyalty";

// ---------------- SITE SETTINGS ----------------
export async function fetchSiteSettings(): Promise<SiteSettings> {
  const snap = await get(ref(rtdb, "siteSettings/main"));
  if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
  const data = snap.val() as Partial<SiteSettings>;
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...data,
    galleryUrls: Array.isArray(data.galleryUrls) ? data.galleryUrls : [],
  };
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  await set(ref(rtdb, "siteSettings/main"), settings);
}

// ---------------- PRODUCTS & STOCK ----------------
export async function fetchProducts(): Promise<Product[]> {
  const snap = await get(ref(rtdb, "products"));
  if (!snap.exists()) return [];
  const raw = snap.val() as Record<string, Omit<Product, "id">>;
  return Object.entries(raw)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createProduct(
  product: Omit<Product, "id" | "updatedAt">,
): Promise<string> {
  const newRef = push(ref(rtdb, "products"));
  await set(newRef, {
    ...product,
    updatedAt: serverTimestamp(),
  });
  return newRef.key ?? "";
}

export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, "id">>,
): Promise<void> {
  await update(ref(rtdb, `products/${id}`), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await remove(ref(rtdb, `products/${id}`));
}

// ---------------- BOOKINGS ----------------
export async function createBooking(
  booking: Omit<Booking, "id" | "status" | "createdAt">,
): Promise<string> {
  const newRef = push(ref(rtdb, "bookings"));
  await set(newRef, {
    ...booking,
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return newRef.key ?? "";
}

export async function fetchBookings(): Promise<Booking[]> {
  const snap = await get(ref(rtdb, "bookings"));
  if (!snap.exists()) return [];
  const raw = snap.val() as Record<string, Omit<Booking, "id">>;
  return Object.entries(raw)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => Number(b.createdAt ?? 0) - Number(a.createdAt ?? 0));
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
): Promise<void> {
  await update(ref(rtdb, `bookings/${id}`), { status });
}

export async function deleteBooking(id: string): Promise<void> {
  await remove(ref(rtdb, `bookings/${id}`));
}

// ---------------- MEMBERS & LOYALTY ----------------
interface StoredMemberNode extends Member {
  transactions?: Record<string, Omit<PurchaseTransaction, "id">>;
  redemptions?: Record<string, Omit<RewardRedemption, "id">>;
}

export async function fetchMemberByPhone(phone: string): Promise<{
  member: Member | null;
  transactions: PurchaseTransaction[];
  redemptions: RewardRedemption[];
}> {
  const cleanPhone = phone.replace(/\D/g, "");
  const snap = await get(ref(rtdb, `members/${cleanPhone}`));
  if (!snap.exists()) {
    return { member: null, transactions: [], redemptions: [] };
  }

  const node = snap.val() as StoredMemberNode;
  const transactions = node.transactions
    ? Object.entries(node.transactions)
        .map(([id, tx]) => ({ id, ...tx }))
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const redemptions = node.redemptions
    ? Object.entries(node.redemptions)
        .map(([id, r]) => ({ id, ...r }))
        .sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt))
    : [];

  const { transactions: _t, redemptions: _r, ...member } = node;
  return { member, transactions, redemptions };
}

export async function fetchAllMembers(): Promise<Member[]> {
  const snap = await get(ref(rtdb, "members"));
  if (!snap.exists()) return [];
  const raw = snap.val() as Record<string, StoredMemberNode>;
  return Object.values(raw)
    .map(({ transactions: _t, redemptions: _r, ...member }) => member)
    .sort((a, b) => Number(b.updatedAt ?? 0) - Number(a.updatedAt ?? 0));
}

export async function recordCustomerPurchase(params: {
  phone: string;
  name: string;
  village: string;
  role: MemberRole;
  date: string;
  itemSummary: string;
  bags: number;
  amount: number;
  pointsAdded: number;
}): Promise<Member> {
  const cleanPhone = params.phone.replace(/\D/g, "");
  const memberRef = ref(rtdb, `members/${cleanPhone}`);

  const result = await runTransaction(memberRef, (current) => {
    const prev = (current as StoredMemberNode | null) ?? null;
    const newBags = (prev?.totalBags ?? 0) + params.bags;
    const newAmount = (prev?.totalAmount ?? 0) + params.amount;
    const newPoints = (prev?.points ?? 0) + params.pointsAdded;

    return {
      ...(prev ?? {}),
      phone: cleanPhone,
      name: params.name.trim() || prev?.name || "Customer",
      village: params.village.trim() || prev?.village || "Chandur",
      role: params.role,
      totalBags: newBags,
      totalAmount: newAmount,
      points: newPoints,
      stamps: calculateStamps(newBags),
      status: "Active",
      updatedAt: Date.now(),
    };
  });

  if (params.bags > 0 || params.amount > 0 || params.pointsAdded > 0) {
    const txRef = push(ref(rtdb, `members/${cleanPhone}/transactions`));
    await set(txRef, {
      date: params.date,
      itemSummary: params.itemSummary.trim() || `${params.bags} Bags`,
      bags: params.bags,
      amount: params.amount,
      pointsAdded: params.pointsAdded,
    });
  }

  const saved = result.snapshot.val() as StoredMemberNode;
  const { transactions: _t, redemptions: _r, ...member } = saved;
  return member;
}

export async function giveMemberReward(
  phone: string,
  rewardLabel: string,
  pointsToDeduct = 200,
): Promise<void> {
  const cleanPhone = phone.replace(/\D/g, "");
  const memberRef = ref(rtdb, `members/${cleanPhone}`);

  await runTransaction(memberRef, (current) => {
    if (!current) return current;
    const prev = current as StoredMemberNode;
    return {
      ...prev,
      points: Math.max(0, (prev.points ?? 0) - pointsToDeduct),
      updatedAt: Date.now(),
    };
  });

  const redemptionRef = push(ref(rtdb, `members/${cleanPhone}/redemptions`));
  await set(redemptionRef, {
    redeemedAt: new Date().toISOString().slice(0, 10),
    rewardLabel,
    pointsDeducted: pointsToDeduct,
  });
}

export async function deleteMember(phone: string): Promise<void> {
  await remove(ref(rtdb, `members/${phone.replace(/\D/g, "")}`));
}
