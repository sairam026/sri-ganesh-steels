import {
  get,
  onValue,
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
  calculatePainterCommission,
  calculateStamps,
  DEFAULT_SITE_SETTINGS,
  generateBillId,
  type Booking,
  type BookingStatus,
  type Member,
  type MemberRole,
  type PermissionRequest,
  type PermissionRequestStatus,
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
  booking: Omit<Booking, "id" | "billId" | "status" | "createdAt">,
): Promise<{ id: string; billId: string }> {
  const billId = generateBillId();
  const newRef = push(ref(rtdb, "bookings"));
  await set(newRef, {
    ...booking,
    billId,
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return { id: newRef.key ?? "", billId };
}

function mapBookingsSnapshot(
  raw: Record<string, Omit<Booking, "id">> | null,
): Booking[] {
  if (!raw) return [];
  return Object.entries(raw)
    .map(([id, data]) => ({
      ...data,
      id,
      billId: data.billId ?? `SGS-${id.slice(-6).toUpperCase()}`,
    }))
    .sort((a, b) => Number(b.createdAt ?? 0) - Number(a.createdAt ?? 0));
}

export async function fetchBookings(): Promise<Booking[]> {
  const snap = await get(ref(rtdb, "bookings"));
  if (!snap.exists()) return [];
  return mapBookingsSnapshot(
    snap.val() as Record<string, Omit<Booking, "id">>,
  );
}

export function subscribeBookings(
  onData: (bookings: Booking[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const bookingsRef = ref(rtdb, "bookings");
  return onValue(
    bookingsRef,
    (snap) => {
      const val = snap.exists()
        ? (snap.val() as Record<string, Omit<Booking, "id">>)
        : null;
      onData(mapBookingsSnapshot(val));
    },
    (err) => {
      onError?.(err);
    },
  );
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
): Promise<void> {
  await update(ref(rtdb, `bookings/${id}`), { status });
}

export async function confirmBookingAndReduceStock(
  booking: Booking,
): Promise<void> {
  if (booking.status === "confirmed") return;

  const productRef = ref(rtdb, `products/${booking.productId}`);
  const productSnap = await get(productRef);

  if (productSnap.exists()) {
    const prod = productSnap.val() as Omit<Product, "id">;
    if ((prod.stock ?? 0) < booking.quantity) {
      throw new Error(
        `Insufficient stock: only ${prod.stock ?? 0} ${prod.unit ?? booking.unit} available in store.`,
      );
    }

    await runTransaction(productRef, (current) => {
      if (!current) return current;
      const prev = current as Omit<Product, "id">;
      return {
        ...prev,
        stock: Math.max(0, (prev.stock ?? 0) - booking.quantity),
        updatedAt: Date.now(),
      };
    });
  }

  await update(ref(rtdb, `bookings/${booking.id}`), { status: "confirmed" });
}

export async function deleteBooking(id: string): Promise<void> {
  await remove(ref(rtdb, `bookings/${id}`));
}

// ---------------- MEMBERS & LOYALTY ----------------
interface StoredMemberNode extends Member {
  transactions?: Record<string, Omit<PurchaseTransaction, "id">>;
  redemptions?: Record<string, Omit<RewardRedemption, "id">>;
}

function normalizeMember(node: StoredMemberNode): Member {
  const totalBags = node.totalBags ?? 0;
  const rewardsGivenCount = node.rewardsGivenCount ?? 0;
  const cycleBags =
    node.cycleBags ?? Math.max(0, totalBags - rewardsGivenCount * 500);

  return {
    ...node,
    totalBags,
    cycleBags,
    rewardsGivenCount,
    totalAmount: node.totalAmount ?? 0,
    totalCommission: node.totalCommission ?? 0,
    commissionPaid: node.commissionPaid ?? 0,
    points: node.points ?? 0,
    stamps: calculateStamps(cycleBags),
  };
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
        .map(([id, tx]) => ({
          ...tx,
          id,
          commissionEarned: tx.commissionEarned ?? 0,
        }))
        .sort(
          (a, b) =>
            (b.createdAt ?? 0) - (a.createdAt ?? 0) ||
            b.date.localeCompare(a.date),
        )
    : [];

  const redemptions = node.redemptions
    ? Object.entries(node.redemptions)
        .map(([id, r]) => ({ id, ...r }))
        .sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt))
    : [];

  const { transactions: _t, redemptions: _r, ...member } = node;
  return { member: normalizeMember(member), transactions, redemptions };
}

export async function fetchAllMembers(): Promise<Member[]> {
  const snap = await get(ref(rtdb, "members"));
  if (!snap.exists()) return [];
  const raw = snap.val() as Record<string, StoredMemberNode>;
  return Object.values(raw)
    .map(({ transactions: _t, redemptions: _r, ...member }) =>
      normalizeMember(member),
    )
    .sort((a, b) => Number(b.updatedAt ?? 0) - Number(a.updatedAt ?? 0));
}

export async function ensureCustomerMemberProfile(params: {
  phone: string;
  name: string;
  village: string;
  role: MemberRole;
}): Promise<void> {
  const cleanPhone = params.phone.replace(/\D/g, "");
  const memberRef = ref(rtdb, `members/${cleanPhone}`);
  const snap = await get(memberRef);
  if (snap.exists()) return;

  await set(memberRef, {
    phone: cleanPhone,
    name: params.name.trim() || "Customer",
    village: params.village.trim() || "Chandur",
    role: params.role,
    totalBags: 0,
    cycleBags: 0,
    rewardsGivenCount: 0,
    totalAmount: 0,
    totalCommission: 0,
    commissionPaid: 0,
    points: 0,
    stamps: 0,
    status: "Active",
    updatedAt: Date.now(),
  });
}

export interface MemberTransactionRow extends PurchaseTransaction {
  memberPhone: string;
  memberName: string;
  memberRole: MemberRole;
}

export async function fetchAllTransactions(): Promise<MemberTransactionRow[]> {
  const snap = await get(ref(rtdb, "members"));
  if (!snap.exists()) return [];
  const raw = snap.val() as Record<string, StoredMemberNode>;
  const rows: MemberTransactionRow[] = [];

  for (const node of Object.values(raw)) {
    if (!node.transactions) continue;
    for (const [id, tx] of Object.entries(node.transactions)) {
      rows.push({
        ...tx,
        id,
        commissionEarned: tx.commissionEarned ?? 0,
        memberPhone: node.phone,
        memberName: node.name,
        memberRole: node.role,
      });
    }
  }

  return rows.sort(
    (a, b) =>
      (b.createdAt ?? 0) - (a.createdAt ?? 0) || b.date.localeCompare(a.date),
  );
}

export async function recordCustomerPurchase(params: {
  phone: string;
  name: string;
  village: string;
  role: MemberRole;
  purchaseType?: "cement" | "paints" | "other";
  date: string;
  itemSummary: string;
  bags: number;
  amount: number;
  pointsAdded: number;
}): Promise<Member> {
  const cleanPhone = params.phone.replace(/\D/g, "");
  const memberRef = ref(rtdb, `members/${cleanPhone}`);
  const purchaseType = params.purchaseType ?? (params.role === "painter" ? "paints" : "cement");

  const result = await runTransaction(memberRef, (current) => {
    const prev = (current as StoredMemberNode | null) ?? null;
    // Keep existing member's registered role locked
    const effectiveRole: MemberRole = prev?.role ?? params.role;
    const prevRewards = prev?.rewardsGivenCount ?? 0;
    const prevCycleBags =
      prev?.cycleBags ??
      Math.max(0, (prev?.totalBags ?? 0) - prevRewards * 500);

    // Only cement bag purchases increase the bags count & 500-bag progress bar
    const bagsToCredit = purchaseType === "cement" ? params.bags : 0;
    // Only paint purchases by a registered painter earn 8% commission
    const commissionEarned =
      effectiveRole === "painter" && purchaseType === "paints"
        ? calculatePainterCommission(params.amount)
        : 0;

    const newBags = (prev?.totalBags ?? 0) + bagsToCredit;
    const newCycleBags = prevCycleBags + bagsToCredit;
    const newAmount = (prev?.totalAmount ?? 0) + params.amount;
    const newPoints = (prev?.points ?? 0) + params.pointsAdded;
    const newCommission = (prev?.totalCommission ?? 0) + commissionEarned;

    return {
      ...(prev ?? {}),
      phone: cleanPhone,
      name: params.name.trim() || prev?.name || "Customer",
      village: params.village.trim() || prev?.village || "Chandur",
      role: effectiveRole,
      totalBags: newBags,
      cycleBags: newCycleBags,
      rewardsGivenCount: prevRewards,
      totalAmount: newAmount,
      totalCommission: newCommission,
      commissionPaid: prev?.commissionPaid ?? 0,
      points: newPoints,
      stamps: calculateStamps(newCycleBags),
      status: "Active",
      updatedAt: Date.now(),
    };
  });

  const saved = result.snapshot.val() as StoredMemberNode;
  const effectiveRole = saved.role;
  const bagsToCredit = purchaseType === "cement" ? params.bags : 0;
  const commissionEarned =
    effectiveRole === "painter" && purchaseType === "paints"
      ? calculatePainterCommission(params.amount)
      : 0;

  if (params.bags > 0 || params.amount > 0 || params.pointsAdded > 0) {
    const txRef = push(ref(rtdb, `members/${cleanPhone}/transactions`));
    await set(txRef, {
      date: params.date,
      createdAt: Date.now(),
      itemSummary:
        params.itemSummary.trim() ||
        (purchaseType === "paints" ? "Paint Buckets" : `${params.bags} Bags`),
      bags: bagsToCredit,
      amount: params.amount,
      commissionEarned,
      pointsAdded: params.pointsAdded,
    });
  }

  const { transactions: _t, redemptions: _r, ...member } = saved;
  return normalizeMember(member);
}

export async function settlePainterCommission(
  phone: string,
  amountToPay: number,
): Promise<void> {
  const cleanPhone = phone.replace(/\D/g, "");
  const memberRef = ref(rtdb, `members/${cleanPhone}`);

  await runTransaction(memberRef, (current) => {
    if (!current) return current;
    const prev = current as StoredMemberNode;
    return {
      ...prev,
      commissionPaid: (prev.commissionPaid ?? 0) + Math.max(0, amountToPay),
      updatedAt: Date.now(),
    };
  });

  const redemptionRef = push(ref(rtdb, `members/${cleanPhone}/redemptions`));
  await set(redemptionRef, {
    redeemedAt: new Date().toISOString().slice(0, 10),
    rewardLabel: `8% Painter Commission Paid: ₹${amountToPay.toLocaleString("en-IN")}`,
    pointsDeducted: 0,
  });
}

export async function giveMemberReward(phone: string): Promise<void> {
  const cleanPhone = phone.replace(/\D/g, "");
  const memberRef = ref(rtdb, `members/${cleanPhone}`);

  await runTransaction(memberRef, (current) => {
    if (!current) return current;
    const prev = current as StoredMemberNode;
    const prevRewards = prev.rewardsGivenCount ?? 0;
    const prevCycleBags =
      prev.cycleBags ??
      Math.max(0, (prev.totalBags ?? 0) - prevRewards * 500);
    const nextCycleBags = Math.max(0, prevCycleBags - 500);

    return {
      ...prev,
      cycleBags: nextCycleBags,
      rewardsGivenCount: prevRewards + 1,
      stamps: calculateStamps(nextCycleBags),
      points: Math.max(0, (prev.points ?? 0) - 200),
      updatedAt: Date.now(),
    };
  });

  const redemptionRef = push(ref(rtdb, `members/${cleanPhone}/redemptions`));
  await set(redemptionRef, {
    redeemedAt: new Date().toISOString().slice(0, 10),
    rewardLabel: "Reward Given (500 Cement Bags Completed)",
    pointsDeducted: 0,
  });
}

export async function deleteMember(phone: string): Promise<void> {
  await remove(ref(rtdb, `members/${phone.replace(/\D/g, "")}`));
}

// ---------------- PERMISSION / LRS / BRS REQUESTS ----------------
export async function createPermissionRequest(
  req: Omit<PermissionRequest, "id" | "status" | "createdAt">,
): Promise<string> {
  const newRef = push(ref(rtdb, "permissionRequests"));
  await set(newRef, {
    ...req,
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return newRef.key ?? "";
}

export async function fetchPermissionRequests(): Promise<PermissionRequest[]> {
  const snap = await get(ref(rtdb, "permissionRequests"));
  if (!snap.exists()) return [];
  const raw = snap.val() as Record<string, Omit<PermissionRequest, "id">>;
  return Object.entries(raw)
    .map(([id, data]) => ({ ...data, id }))
    .sort((a, b) => Number(b.createdAt ?? 0) - Number(a.createdAt ?? 0));
}

export async function updatePermissionRequestStatus(
  id: string,
  status: PermissionRequestStatus,
): Promise<void> {
  await update(ref(rtdb, `permissionRequests/${id}`), { status });
}

export async function deletePermissionRequest(id: string): Promise<void> {
  await remove(ref(rtdb, `permissionRequests/${id}`));
}
