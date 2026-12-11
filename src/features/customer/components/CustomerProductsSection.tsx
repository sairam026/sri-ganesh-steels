import React, { useState } from "react";
import {
  CheckCircle2,
  Lock,
  Package,
  Receipt,
  ShoppingCart,
  XCircle,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { PrimaryModal } from "@/shared/components/widgets/Modal/PrimaryModal";
import { AppLoader } from "@/shared/components/loader/AppLoader";
import {
  PaginationBar,
  paginateItems,
} from "@/shared/components/ui/pagination";
import { useLanguage } from "@/core/context/LanguageContext";
import { createBooking } from "@/core/services/shopService";
import {
  type Member,
  type Product,
  type ProductCategory,
} from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";

interface CustomerProductsSectionProps {
  products: Product[];
  loadingProducts: boolean;
  customerPhone: string | null;
  member: Member | null;
  onRequireLogin: () => void;
}

export const CustomerProductsSection: React.FC<
  CustomerProductsSectionProps
> = ({
  products,
  loadingProducts,
  customerPhone,
  member,
  onRequireLogin,
}) => {
  const { t, lang } = useLanguage();

  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ProductCategory
  >("all");
  const [productsPage, setProductsPage] = useState(1);

  // Booking Modal State
  const [bookingProduct, setBookingProduct] = useState<Product | null>(null);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custVillage, setCustVillage] = useState("");
  const [bookQty, setBookQty] = useState("1");
  const [bookNote, setBookNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBillId, setConfirmedBillId] = useState<string | null>(null);

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const {
    pagedItems: pagedProducts,
    totalPages: productTotalPages,
    safePage: productSafePage,
  } = paginateItems(filteredProducts, productsPage, 9);

  const openBookingModal = (product: Product) => {
    if (!customerPhone) {
      appToast.info(t.customer.loginRequiredToast);
      onRequireLogin();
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

  return (
    <>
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
            <Button type="submit" variant="gold" disabled={submittingBooking}>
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
    </>
  );
};

export default CustomerProductsSection;
