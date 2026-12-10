import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  ShoppingCart,
  Award,
  Phone,
  MapPin,
  Hammer,
  Paintbrush,
  User,
  Receipt,
  IndianRupee,
  XCircle,
  LogIn,
  LogOut,
  UserPlus,
  Lock,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { PrimaryModal } from "@/shared/components/widgets/Modal/PrimaryModal";
import { AppLoader } from "@/shared/components/loader/AppLoader";
import { ShopNavbar } from "@/shared/components/layout/ShopNavbar";
import {
  PaginationBar,
  paginateItems,
} from "@/shared/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useAuth } from "@/core/context/AuthContext";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  createBooking,
  ensureCustomerMemberProfile,
  fetchMemberByPhone,
  fetchProducts,
  fetchSiteSettings,
} from "@/core/services/shopService";
import {
  BAGS_FOR_REWARD,
  DEFAULT_SITE_SETTINGS,
  formatDateWithTime,
  getMemberLevel,
  STAMPS_FOR_REWARD,
  type Member,
  type MemberRole,
  type Product,
  type ProductCategory,
  type PurchaseTransaction,
  type RewardRedemption,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";
import { appToast } from "@/shared/utils/helpers/appToast";

export const CustomerPortalScreen: React.FC = () => {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const {
    customerPhone,
    loading: authLoading,
    loginCustomer,
    registerCustomer,
    logout,
  } = useAuth();

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ProductCategory
  >("all");
  const [activeTab, setActiveTab] = useState<"account" | "products">("account");
  const [productsPage, setProductsPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);

  // Customer Auth Form State (Option 2: Mobile + 6-digit PIN)
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [regName, setRegName] = useState("");
  const [regVillage, setRegVillage] = useState("");
  const [regRole, setRegRole] = useState<MemberRole>("customer");
  const [authBusy, setAuthBusy] = useState(false);

  // Logged-in Customer Account State
  const [loadingMember, setLoadingMember] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [transactions, setTransactions] = useState<PurchaseTransaction[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);

  // Booking Modal State
  const [bookingProduct, setBookingProduct] = useState<Product | null>(null);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custVillage, setCustVillage] = useState("");
  const [bookQty, setBookQty] = useState("1");
  const [bookNote, setBookNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBillId, setConfirmedBillId] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteSettings().then(setSettings).catch(() => {});
    fetchProducts()
      .then(setProducts)
      .catch(() => appToast.error("Failed to load products"))
      .finally(() => setLoadingProducts(false));
  }, []);

  const loadCustomerAccount = useCallback(async (phone: string) => {
    setLoadingMember(true);
    try {
      const res = await fetchMemberByPhone(phone);
      setMember(res.member);
      setTransactions(res.transactions);
      setRedemptions(res.redemptions);
      setHistoryPage(1);
    } catch {
      appToast.error("Error loading your account");
    } finally {
      setLoadingMember(false);
    }
  }, []);

  useEffect(() => {
    if (customerPhone) {
      loadCustomerAccount(customerPhone);
    } else {
      setMember(null);
      setTransactions([]);
      setRedemptions([]);
    }
  }, [customerPhone, loadCustomerAccount]);

  const handleCustomerAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = authPhone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      appToast.error(
        lang === "en"
          ? "Please enter a valid 10-digit mobile number"
          : "దయచేసి 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి",
      );
      return;
    }
    if (authPin.length < 6) {
      appToast.error(
        lang === "en"
          ? "PIN / Password must be at least 6 characters"
          : "PIN / పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి",
      );
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === "login") {
        await loginCustomer(cleanPhone, authPin);
        appToast.success(
          lang === "en" ? "Welcome back!" : "లాగిన్ విజయవంతమైంది!",
        );
      } else {
        if (!regName.trim()) {
          appToast.error(
            lang === "en"
              ? "Please enter your name"
              : "దయచేసి మీ పేరు ఎంటర్ చేయండి",
          );
          setAuthBusy(false);
          return;
        }
        await registerCustomer(cleanPhone, authPin);
        await ensureCustomerMemberProfile({
          phone: cleanPhone,
          name: regName.trim(),
          village: regVillage.trim() || "Chandur",
          role: regRole,
        });
        await loadCustomerAccount(cleanPhone);
        appToast.success(
          lang === "en"
            ? "Account created & logged in!"
            : "ఖాతా తెరవబడింది & లాగిన్ అయ్యారు!",
        );
      }
      setAuthPin("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      appToast.error(
        authMode === "login" ? "Invalid mobile number or PIN" : "Registration failed",
        msg,
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const openBookingModal = (product: Product) => {
    if (!customerPhone) {
      appToast.info(t.customer.loginRequiredToast);
      setActiveTab("account");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setBookingProduct(product);
    setBookQty("1");
    setCustName(member?.name ?? "");
    setCustPhone(member?.phone ?? customerPhone);
    setCustVillage(member?.village ?? "");
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingProduct) return;

    const cleanPhone = custPhone.replace(/\D/g, "");
    const qty = Number(bookQty);

    if (!custName.trim()) {
      appToast.error(
        lang === "en" ? "Please enter your name" : "దయచేసి మీ పేరు ఎంటర్ చేయండి",
      );
      return;
    }
    if (cleanPhone.length !== 10) {
      appToast.error(
        lang === "en"
          ? "Please enter a valid 10-digit mobile number"
          : "దయచేసి 10 అంకెల సరైన ఫోన్ నంబర్ ఎంటర్ చేయండి",
      );
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      appToast.error(
        lang === "en"
          ? "Please enter a valid quantity"
          : "దయచేసి సరైన పరిమాణం ఎంటర్ చేయండి",
      );
      return;
    }
    if (qty > bookingProduct.stock) {
      appToast.error(
        lang === "en"
          ? `Only ${bookingProduct.stock} ${bookingProduct.unit} available in store`
          : `స్టోర్‌లో ${bookingProduct.stock} ${bookingProduct.unit} మాత్రమే అందుబాటులో ఉన్నాయి`,
      );
      return;
    }

    setSubmittingBooking(true);
    try {
      const res = await createBooking({
        productId: bookingProduct.id,
        productName: bookingProduct.name,
        unit: bookingProduct.unit,
        customerName: custName.trim(),
        customerPhone: cleanPhone,
        village: custVillage.trim() || (lang === "en" ? "Chandur" : "చండూరు"),
        quantity: qty,
        note: bookNote.trim(),
      });
      appToast.success(
        t.customer.bookingSuccessTitle,
        `${t.customer.billIdLabel}: ${res.billId}`,
      );
      setBookingProduct(null);
      setConfirmedBillId(res.billId);
      setBookQty("1");
      setBookNote("");
    } catch {
      appToast.error("Failed to submit booking. Please try again.");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const progressPct = member
    ? Math.min(100, Math.round((member.cycleBags / BAGS_FOR_REWARD) * 100))
    : 0;
  const remainingBags = member
    ? Math.max(0, BAGS_FOR_REWARD - member.cycleBags)
    : 0;
  const remainingStamps = member
    ? Math.max(0, STAMPS_FOR_REWARD - member.stamps)
    : 0;
  const {
    pagedItems: pagedProducts,
    totalPages: productTotalPages,
    safePage: productSafePage,
  } = paginateItems(filteredProducts, productsPage, 9);

  const {
    pagedItems: pagedTransactions,
    totalPages: historyTotalPages,
    safePage: historySafePage,
  } = paginateItems(transactions, historyPage, 10);
  const pendingCommission = member
    ? Math.max(0, member.totalCommission - member.commissionPaid)
    : 0;

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Sticky Header with Mobile Hamburger */}
      <ShopNavbar
        logoUrl={settings.logoUrl || SHOP_IMAGES.logo}
        title={`${displayShopName} — ${t.customer.portalTitle}`}
        subtitle={t.customer.portalSubtitle}
        leadingAction={
          <Button
            variant="outlineLight"
            size="sm"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">{t.common.home}</span>
          </Button>
        }
        desktopActions={
          <>
            <a href={`tel:${settings.phone}`}>
              <Button variant="gold" size="sm">
                <Phone className="size-4" />
                {settings.phone}
              </Button>
            </a>
            {customerPhone && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => logout()}
              >
                <LogOut className="size-4" />
                {t.customer.authLogoutBtn}
              </Button>
            )}
          </>
        }
        mobileActions={(closeMenu) => (
          <>
            <Button
              variant="outlineLight"
              className="w-full justify-start"
              onClick={() => {
                closeMenu();
                navigate("/");
              }}
            >
              <ArrowLeft className="size-4" />
              {t.common.backToHome}
            </Button>
            <a href={`tel:${settings.phone}`} onClick={closeMenu}>
              <Button variant="gold" className="w-full justify-start">
                <Phone className="size-4" />
                {t.landing.callNow}: {settings.phone}
              </Button>
            </a>
            {customerPhone && (
              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={() => {
                  closeMenu();
                  logout();
                }}
              >
                <LogOut className="size-4" />
                {t.customer.authLogoutBtn}
              </Button>
            )}
          </>
        )}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        {/* 2-Tab Navigation: (Login or Profile) | (Shop Products) */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-2.5 shadow-sm">
          <Button
            variant={activeTab === "account" ? "default" : "ghost"}
            onClick={() => setActiveTab("account")}
          >
            {customerPhone ? (
              <>
                <User className="size-4" />
                {t.customer.tabMyAccount}
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                {t.customer.authLoginTab}
              </>
            )}
          </Button>
          <Button
            variant={activeTab === "products" ? "default" : "ghost"}
            onClick={() => setActiveTab("products")}
          >
            <Package className="size-4" />
            {t.customer.tabShopProducts} ({products.length})
          </Button>
        </div>

        {/* TAB 1: CUSTOMER LOGIN/REGISTER OR PROFILE & REWARDS */}
        {activeTab === "account" && (
        <section className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm">
          {authLoading || loadingMember ? (
            <AppLoader label={t.common.loading} />
          ) : !customerPhone ? (
            <div className="mx-auto max-w-xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A] sm:text-lg">
                  <Lock className="size-5 text-[#F59E0B]" />
                  {authMode === "login"
                    ? t.customer.authLoginTitle
                    : t.customer.authRegisterTitle}
                </h2>
              </div>

              {/* Login / Register Mode Switch */}
              <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F1F5F9] p-1">
                <Button
                  type="button"
                  size="sm"
                  variant={authMode === "login" ? "default" : "ghost"}
                  onClick={() => setAuthMode("login")}
                >
                  <LogIn className="size-4" />
                  {t.customer.authLoginTab}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={authMode === "register" ? "default" : "ghost"}
                  onClick={() => setAuthMode("register")}
                >
                  <UserPlus className="size-4" />
                  {t.customer.authRegisterTab}
                </Button>
              </div>

              <form onSubmit={handleCustomerAuth} className="space-y-3">
                {authMode === "register" && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <FormInput
                      label={t.customer.yourName}
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g., Sidhu"
                    />
                    <FormInput
                      label={t.customer.villageArea}
                      value={regVillage}
                      onChange={(e) => setRegVillage(e.target.value)}
                      placeholder="Chandur"
                    />
                    <FormDropDown
                      label={t.admin.roleLabel}
                      value={regRole}
                      onValueChange={(v) => setRegRole(v as MemberRole)}
                      options={[
                        { label: t.customer.roleCustomer, value: "customer" },
                        { label: t.customer.roleMason, value: "mason" },
                        { label: t.customer.rolePainter, value: "painter" },
                      ]}
                    />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <FormInput
                    label={t.customer.authPhoneLabel}
                    type="tel"
                    maxLength={10}
                    value={authPhone}
                    onChange={(e) =>
                      setAuthPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="9848012345"
                    leftIcon={<Phone className="size-4" />}
                  />
                  <FormInput
                    label={
                      authMode === "login"
                        ? t.customer.authPinLabel
                        : t.customer.authCreatePinLabel
                    }
                    type="password"
                    value={authPin}
                    onChange={(e) => setAuthPin(e.target.value)}
                    placeholder="••••••"
                    leftIcon={<Lock className="size-4" />}
                  />
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  className="w-full"
                  disabled={authBusy}
                >
                  {authMode === "login" ? (
                    <LogIn className="size-4" />
                  ) : (
                    <UserPlus className="size-4" />
                  )}
                  {authBusy
                    ? t.common.loading
                    : authMode === "login"
                      ? t.customer.authLoginBtn
                      : t.customer.authRegisterBtn}
                </Button>
              </form>
            </div>
          ) : !member ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <div>
                <p className="text-sm font-bold text-[#0F294A]">
                  {t.customer.authLoggedInBadge}: {customerPhone}
                </p>
                <p className="text-xs text-[#64748B]">
                  {t.customer.notFoundDesc} {settings.phone}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => logout()}>
                <LogOut className="size-4" />
                {t.customer.authLogoutBtn}
              </Button>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border-2 border-[#2563EB]/30 bg-[#F8FAFC] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-[#0F294A]">
                      {member.name}
                    </h2>
                    <Badge
                      variant={
                        member.role === "painter"
                          ? "painter"
                          : member.role === "mason"
                            ? "mason"
                            : "default"
                      }
                    >
                      {member.role === "painter" ? (
                        <Paintbrush className="size-3" />
                      ) : member.role === "mason" ? (
                        <Hammer className="size-3" />
                      ) : (
                        <User className="size-3" />
                      )}
                      {member.role === "painter"
                        ? t.customer.rolePainter
                        : member.role === "mason"
                          ? t.customer.roleMason
                          : t.customer.roleCustomer}
                    </Badge>
                    <Badge variant="success">
                      {t.customer.authLoggedInBadge}
                    </Badge>
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3" /> {member.village}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3" /> {member.phone}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="gold" className="px-3 py-1 text-sm">
                    <Award className="size-3.5" />
                    {lang === "en"
                      ? getMemberLevel(member.points).labelEn
                      : getMemberLevel(member.points).labelTe}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={() => logout()}>
                    <LogOut className="size-3.5" />
                    {t.customer.authLogoutBtn}
                  </Button>
                </div>
              </div>

              {/* Key Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {member.role === "painter" ? (
                  <>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        {t.customer.totalSpent}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#0F294A]">
                        ₹{member.totalAmount.toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-[#FCE7F3] bg-[#FDF2F8] p-3">
                      <span className="text-xs text-[#9D174D]">
                        {t.customer.commission10Label}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#DB2777]">
                        ₹{member.totalCommission.toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        {t.customer.pendingCommissionLabel}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#D97706]">
                        ₹{pendingCommission.toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        {t.customer.pointsLabel}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#10B981]">
                        {member.points}
                      </strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        {t.customer.totalBags}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#0F294A]">
                        {member.totalBags} Bags
                      </strong>
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        Cycle: {member.cycleBags} / {BAGS_FOR_REWARD}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        {t.customer.totalSpent}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#0F294A]">
                        ₹{member.totalAmount.toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        {t.customer.stampsLabel}
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#D97706]">
                        {member.stamps} / {STAMPS_FOR_REWARD}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                      <span className="text-xs text-[#64748B]">
                        Rewards Received
                      </span>
                      <strong className="mt-0.5 block text-lg text-[#10B981]">
                        {member.rewardsGivenCount}
                      </strong>
                    </div>
                  </>
                )}
              </div>

              {/* Progress Bar */}
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold text-[#334155]">
                  <span>{t.customer.progressLabel}</span>
                  <span>{progressPct}%</span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#10B981] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#0F294A]">
                  <Award className="size-4 text-[#F59E0B]" />
                  {remainingBags === 0 || remainingStamps === 0
                    ? t.customer.eligibleMsg
                    : t.customer.remainingMsg(remainingBags, remainingStamps)}
                </p>
              </div>

              {/* Purchase History Table */}
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#0F294A]">
                  <Receipt className="size-4 text-[#2563EB]" />
                  {t.customer.historyTitle}
                </h4>
                {transactions.length === 0 ? (
                  <p className="text-xs text-[#64748B]">
                    {t.customer.noHistory}
                  </p>
                ) : (
                  <>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t.customer.colDate}</TableHead>
                          <TableHead>{t.customer.colItem}</TableHead>
                          <TableHead>{t.customer.colBags}</TableHead>
                          <TableHead>{t.customer.colAmount}</TableHead>
                          {member.role === "painter" && (
                            <TableHead>{t.customer.colCommission}</TableHead>
                          )}
                          <TableHead>{t.customer.colPoints}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pagedTransactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="whitespace-nowrap">
                              {formatDateWithTime(tx.date, tx.createdAt)}
                            </TableCell>
                            <TableCell>{tx.itemSummary}</TableCell>
                            <TableCell>{tx.bags}</TableCell>
                            <TableCell>
                              ₹{tx.amount.toLocaleString("en-IN")}
                            </TableCell>
                            {member.role === "painter" && (
                              <TableCell className="font-bold text-[#DB2777]">
                                +₹
                                {(tx.commissionEarned ?? 0).toLocaleString(
                                  "en-IN",
                                )}
                              </TableCell>
                            )}
                            <TableCell className="font-bold text-[#10B981]">
                              +{tx.pointsAdded}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <PaginationBar
                      page={historySafePage}
                      totalPages={historyTotalPages}
                      totalItems={transactions.length}
                      onPageChange={setHistoryPage}
                    />
                  </>
                )}
              </div>

              {redemptions.length > 0 && (
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3">
                  <h4 className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-[#92400E]">
                    <IndianRupee className="size-3.5" />
                    {t.customer.redeemedTitle}
                  </h4>
                  <ul className="space-y-1 text-xs text-[#78350F]">
                    {redemptions.map((r) => (
                      <li key={r.id} className="flex items-center gap-1.5">
                        <CheckCircle2 className="size-3.5 text-[#10B981]" />
                        <span>
                          {r.redeemedAt} — {r.rewardLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
        )}

        {/* TAB 2: PRODUCTS & QUANTITY BOOKING */}
        {activeTab === "products" && (
        <section className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F294A]">
                <Package className="size-5 text-[#2563EB]" />
                {t.customer.productsTitle}
              </h2>
              <p className="text-xs text-[#64748B]">
                {t.customer.productsSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant={selectedCategory === "all" ? "default" : "outline"}
                onClick={() => {
                  setSelectedCategory("all");
                  setProductsPage(1);
                }}
              >
                {t.customer.allCategories}
              </Button>
              {(["cement", "steel", "paints", "hardware"] as ProductCategory[]).map(
                (cat) => (
                  <Button
                    key={cat}
                    size="sm"
                    variant={selectedCategory === cat ? "default" : "outline"}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setProductsPage(1);
                    }}
                  >
                    {t.categories[cat]}
                  </Button>
                ),
              )}
            </div>
          </div>

          {loadingProducts ? (
            <AppLoader label={t.common.loading} />
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
              {t.customer.noProducts}
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pagedProducts.map((product) => {
                  const outOfStock = product.stock <= 0;
                  return (
                    <div
                      key={product.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        {product.imageUrl && (
                          <div className="mb-3 h-36 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="size-full object-cover"
                            />
                          </div>
                        )}

                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <Badge variant="outline">
                            {t.categories[product.category]}
                          </Badge>
                          {outOfStock ? (
                            <Badge variant="danger">
                              <XCircle className="size-3" />
                              {t.customer.noStock}
                            </Badge>
                          ) : (
                            <Badge variant="success">
                              <CheckCircle2 className="size-3" />
                              {t.customer.inStock(product.stock)}
                            </Badge>
                          )}
                        </div>

                        <h3 className="text-base font-extrabold text-[#0F294A]">
                          {product.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#64748B]">
                          {product.brand && (
                            <span>
                              {t.customer.brandLabel}: {product.brand}
                            </span>
                          )}
                          <span className="rounded-md bg-[#E2E8F0] px-2 py-0.5 text-[#0F294A]">
                            Unit: {product.unit}
                          </span>
                        </div>
                        {product.description && (
                          <p className="mt-1.5 text-xs text-[#475569]">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                        <span className="text-sm font-extrabold text-[#0F294A]">
                          {product.price > 0
                            ? `₹${product.price} / ${product.unit}`
                            : t.common.wholesalePrice}
                        </span>

                        <Button
                          size="sm"
                          variant={
                            outOfStock
                              ? "secondary"
                              : customerPhone
                                ? "gold"
                                : "outline"
                          }
                          disabled={outOfStock}
                          onClick={() => openBookingModal(product)}
                        >
                          {outOfStock ? (
                            <>
                              <XCircle className="size-4" />
                              {t.customer.noStock}
                            </>
                          ) : customerPhone ? (
                            <>
                              <ShoppingCart className="size-4" />
                              {t.customer.bookBtn}
                            </>
                          ) : (
                            <>
                              <Lock className="size-4" />
                              {t.customer.loginToBookBtn}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <PaginationBar
                page={productSafePage}
                totalPages={productTotalPages}
                totalItems={filteredProducts.length}
                onPageChange={setProductsPage}
              />
            </>
          )}
        </section>
        )}
      </main>

      {/* Quantity Booking Modal */}
      <PrimaryModal
        open={Boolean(bookingProduct)}
        onOpenChange={(open) => {
          if (!open) setBookingProduct(null);
        }}
        title={
          bookingProduct
            ? t.customer.bookingModalTitle(bookingProduct.name)
            : "Order Booking"
        }
        description={t.customer.bookingModalDesc}
        size="md"
      >
        <form onSubmit={handleBookingSubmit} className="space-y-3">
          <FormInput
            label={t.customer.yourName}
            value={custName}
            onChange={(e) => setCustName(e.target.value)}
            placeholder={lang === "en" ? "e.g., Sidhu" : "ఉదా: సిద్ధు"}
          />
          <FormInput
            label={t.customer.yourPhone}
            type="tel"
            maxLength={10}
            value={custPhone}
            onChange={(e) => setCustPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="9848012345"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label={t.customer.requiredQty(bookingProduct?.unit ?? "Units")}
              type="number"
              min={1}
              max={bookingProduct?.stock ?? undefined}
              value={bookQty}
              onChange={(e) => setBookQty(e.target.value)}
            />
            <FormInput
              label={t.customer.villageArea}
              value={custVillage}
              onChange={(e) => setCustVillage(e.target.value)}
              placeholder={lang === "en" ? "Chandur" : "చండూరు"}
            />
          </div>
          <FormInput
            label={t.customer.extraNote}
            value={bookNote}
            onChange={(e) => setBookNote(e.target.value)}
            placeholder={t.customer.extraNotePlaceholder}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBookingProduct(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              variant="gold"
              disabled={submittingBooking}
            >
              <CheckCircle2 className="size-4" />
              {submittingBooking
                ? t.customer.bookingBtnBusy
                : t.customer.confirmBookingBtn}
            </Button>
          </div>
        </form>
      </PrimaryModal>

      {/* Booking Confirmed with Bill ID Modal */}
      <PrimaryModal
        open={Boolean(confirmedBillId)}
        onOpenChange={(open) => {
          if (!open) setConfirmedBillId(null);
        }}
        title={t.customer.bookingSuccessTitle}
        description={t.customer.bookingSuccessDesc}
        size="sm"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#D1FAE5] text-[#059669]">
            <Receipt className="size-7" />
          </div>
          <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3">
            <span className="text-xs font-semibold text-[#64748B]">
              {t.customer.billIdLabel}
            </span>
            <p className="mt-0.5 text-lg font-black tracking-wider text-[#0F294A]">
              {confirmedBillId}
            </p>
          </div>
          <Button
            variant="gold"
            className="w-full"
            onClick={() => setConfirmedBillId(null)}
          >
            OK
          </Button>
        </div>
      </PrimaryModal>
    </div>
  );
};
