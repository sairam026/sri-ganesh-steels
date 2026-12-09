import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  Search,
  ShoppingCart,
  Award,
  AlertCircle,
  Phone,
  MapPin,
  Hammer,
  Paintbrush,
  User,
  Receipt,
  IndianRupee,
  XCircle,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { PrimaryModal } from "@/shared/components/widgets/Modal/PrimaryModal";
import { AppLoader } from "@/shared/components/loader/AppLoader";
import { LanguageToggle } from "@/shared/components/widgets/LanguageToggle";
import {
  PaginationBar,
  paginateItems,
} from "@/shared/components/ui/pagination";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  createBooking,
  fetchMemberByPhone,
  fetchProducts,
  fetchSiteSettings,
} from "@/core/services/shopService";
import {
  BAGS_FOR_REWARD,
  DEFAULT_SITE_SETTINGS,
  getMemberLevel,
  POINTS_GOAL,
  STAMPS_FOR_REWARD,
  type Member,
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
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ProductCategory
  >("all");
  const [productsPage, setProductsPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);

  // Booking Modal State
  const [bookingProduct, setBookingProduct] = useState<Product | null>(null);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custVillage, setCustVillage] = useState("");
  const [bookQty, setBookQty] = useState("1");
  const [bookNote, setBookNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBillId, setConfirmedBillId] = useState<string | null>(null);

  // Loyalty Lookup State
  const [lookupPhone, setLookupPhone] = useState("");
  const [searchingMember, setSearchingMember] = useState(false);
  const [lookupDone, setLookupDone] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [transactions, setTransactions] = useState<PurchaseTransaction[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);

  useEffect(() => {
    fetchSiteSettings().then(setSettings).catch(() => {});
    fetchProducts()
      .then(setProducts)
      .catch(() => appToast.error("Failed to load products"))
      .finally(() => setLoadingProducts(false));
  }, []);

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category === selectedCategory);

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
      setCustName("");
      setCustPhone("");
      setCustVillage("");
      setBookQty("1");
      setBookNote("");
    } catch {
      appToast.error("Failed to submit booking. Please try again.");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = lookupPhone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      appToast.error(
        lang === "en"
          ? "Please enter a 10-digit mobile number"
          : "దయచేసి 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి",
      );
      return;
    }

    setSearchingMember(true);
    setLookupDone(false);
    try {
      const res = await fetchMemberByPhone(cleanPhone);
      setMember(res.member);
      setTransactions(res.transactions);
      setRedemptions(res.redemptions);
      setHistoryPage(1);
      setLookupDone(true);
    } catch {
      appToast.error("Error fetching member details");
    } finally {
      setSearchingMember(false);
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
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#F59E0B]/30 bg-gradient-to-r from-[#091C34] to-[#163B6B] text-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Button
              variant="outlineLight"
              size="sm"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="size-4" />
              {t.common.home}
            </Button>
            <div className="size-10 shrink-0 overflow-hidden rounded-lg border border-[#FBBF24] bg-white">
              <img
                src={settings.logoUrl || SHOP_IMAGES.logo}
                alt={displayShopName}
                className="size-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-[#FBBF24] sm:text-lg">
                {displayShopName} — {t.customer.portalTitle}
              </h1>
              <p className="text-xs text-[#CBD5E1]">
                {t.customer.portalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <a href={`tel:${settings.phone}`}>
              <Button variant="gold" size="sm">
                <Phone className="size-4" />
                {settings.phone}
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* SECTION 1: LOYALTY POINTS / PAINTER 8% COMMISSION LOOKUP */}
        <section className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-[#0F294A]">
            <Award className="size-5 text-[#F59E0B]" />
            {t.customer.lookupTitle}
          </h2>

          <form
            onSubmit={handleLookup}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <FormInput
              type="tel"
              maxLength={10}
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value.replace(/\D/g, ""))}
              placeholder={t.customer.lookupPlaceholder}
              leftIcon={<Search className="size-4" />}
            />
            <Button
              type="submit"
              variant="paintBlue"
              size="lg"
              disabled={searchingMember}
              className="shrink-0"
            >
              <Search className="size-4" />
              {searchingMember ? t.customer.searchingBtn : t.customer.lookupBtn}
            </Button>
          </form>

          {lookupDone && !member && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]">
              <AlertCircle className="mt-0.5 size-5 shrink-0" />
              <div>
                <strong>{t.customer.notFoundTitle}</strong>
                <p className="mt-0.5 text-xs">
                  {t.customer.notFoundDesc} {settings.phone}
                </p>
              </div>
            </div>
          )}

          {lookupDone && member && (
            <div className="mt-5 space-y-4 rounded-2xl border-2 border-[#2563EB]/30 bg-[#F8FAFC] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-[#0F294A]">
                      {member.name}
                    </h3>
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
                    <Badge variant="success">{member.status}</Badge>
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

                <Badge variant="gold" className="px-3 py-1 text-sm">
                  <Award className="size-3.5" />
                  {lang === "en"
                    ? getMemberLevel(member.points).labelEn
                    : getMemberLevel(member.points).labelTe}
                </Badge>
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
                        {member.points} / {POINTS_GOAL}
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
                          <TableCell>{tx.date}</TableCell>
                          <TableCell>{tx.itemSummary}</TableCell>
                          <TableCell>{tx.bags}</TableCell>
                          <TableCell>
                            ₹{tx.amount.toLocaleString("en-IN")}
                          </TableCell>
                          {member.role === "painter" && (
                            <TableCell className="font-bold text-[#DB2777]">
                              +₹{(tx.commissionEarned ?? 0).toLocaleString("en-IN")}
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

        {/* SECTION 2: PRODUCTS & QUANTITY BOOKING */}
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
                        variant={outOfStock ? "secondary" : "gold"}
                        disabled={outOfStock}
                        onClick={() => {
                          setBookingProduct(product);
                          setBookQty("1");
                        }}
                      >
                        <ShoppingCart className="size-4" />
                        {outOfStock ? t.customer.noStock : t.customer.bookBtn}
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
