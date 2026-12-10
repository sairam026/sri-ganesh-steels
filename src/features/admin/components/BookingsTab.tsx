import React from "react";
import {
  Calendar,
  Check,
  Phone,
  Trash2,
  X,
  MessageCircle,
  Receipt,
  MapPin,
  Package,
  Clock,
  CheckCircle2,
  Search,
  XCircle,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import {
  PaginationBar,
  paginateItems,
} from "@/shared/components/ui/pagination";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  confirmBookingAndReduceStock,
  deleteBooking,
  updateBookingStatus,
} from "@/core/services/shopService";
import type { Booking, BookingStatus } from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";

interface BookingsTabProps {
  bookings: Booking[];
  onRefresh: () => void;
  emptyMessage?: string;
}

export const BookingsTab: React.FC<BookingsTabProps> = ({
  bookings,
  onRefresh,
  emptyMessage,
}) => {
  const { t, lang } = useLanguage();
  const [page, setPage] = React.useState(1);
  const [phoneSearch, setPhoneSearch] = React.useState("");

  const cleanSearch = phoneSearch.replace(/\D/g, "");
  const filteredBookings = cleanSearch
    ? bookings.filter((b) => b.customerPhone.includes(cleanSearch))
    : bookings;

  const { pagedItems, totalPages, safePage } = paginateItems(
    filteredBookings,
    page,
    8,
  );

  const handleConfirm = async (booking: Booking) => {
    try {
      await confirmBookingAndReduceStock(booking);
      appToast.success(
        lang === "en"
          ? `Order confirmed & stock reduced by ${booking.quantity} ${booking.unit}`
          : `ఆర్డర్ కన్ఫర్మ్ అయింది & స్టాక్ ${booking.quantity} ${booking.unit} తగ్గించబడింది`,
      );
      onRefresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to confirm order";
      appToast.error(msg);
    }
  };

  const handleStatus = async (id: string, status: BookingStatus) => {
    try {
      await updateBookingStatus(id, status);
      appToast.success(
        lang === "en" ? "Order cancelled" : "ఆర్డర్ రద్దు చేయబడింది",
      );
      onRefresh();
    } catch {
      appToast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        lang === "en" ? "Delete this booking?" : "ఈ బుకింగ్‌ను తొలగించాలా?",
      )
    )
      return;
    try {
      await deleteBooking(id);
      appToast.success("Deleted");
      onRefresh();
    } catch {
      appToast.error("Failed to delete");
    }
  };

  if (bookings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
        {emptyMessage ?? t.admin.noBookings}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bookings by Phone Number */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-3.5 shadow-sm sm:flex-row sm:items-center">
        <FormInput
          type="tel"
          maxLength={10}
          value={phoneSearch}
          onChange={(e) => {
            setPhoneSearch(e.target.value.replace(/\D/g, ""));
            setPage(1);
          }}
          placeholder={
            lang === "en"
              ? "Search bookings by mobile number..."
              : "మొబైల్ నంబర్‌తో బుకింగ్స్ వెతకండి..."
          }
          leftIcon={<Search className="size-4" />}
          rightElement={
            phoneSearch ? (
              <button
                type="button"
                onClick={() => {
                  setPhoneSearch("");
                  setPage(1);
                }}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            ) : undefined
          }
        />
      </div>

      {filteredBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
          {lang === "en"
            ? `No bookings found for "${cleanSearch}".`
            : `"${cleanSearch}" నంబర్‌తో బుకింగ్స్ ఏవీ లేవు.`}
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
        {pagedItems.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant="default" className="font-mono text-[11px]">
                    <Receipt className="size-3" />
                    {b.billId}
                  </Badge>
                  <Badge
                    variant={
                      b.status === "confirmed"
                        ? "success"
                        : b.status === "cancelled"
                          ? "danger"
                          : "gold"
                    }
                  >
                    {b.status === "confirmed" ? (
                      <CheckCircle2 className="size-3" />
                    ) : b.status === "cancelled" ? (
                      <XCircle className="size-3" />
                    ) : (
                      <Clock className="size-3" />
                    )}
                    {b.status === "confirmed"
                      ? t.admin.confirmed
                      : b.status === "cancelled"
                        ? t.admin.cancelled
                        : t.admin.pendingCall}
                  </Badge>
                </div>
                <h3 className="font-extrabold text-[#0F294A]">
                  {b.customerName}
                </h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F294A]">
                    <Phone className="size-3 text-[#10B981]" />
                    {b.customerPhone}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3" />
                    {b.village}
                  </span>
                  {typeof b.createdAt === "number" && b.createdAt > 0 && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#475569]">
                        <Calendar className="size-3 text-[#2563EB]" />
                        {new Date(b.createdAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2 font-bold text-[#0F172A]">
                <Package className="size-4 shrink-0 text-[#2563EB]" />
                <span>{b.productName}</span>
                <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 text-xs font-extrabold text-[#1E40AF]">
                  {b.quantity} {lang === "en" ? "Ordered" : "ఆర్డర్"}
                </span>
                <span className="rounded-md bg-[#E2E8F0] px-2 py-0.5 text-xs font-semibold text-[#0F294A]">
                  {lang === "en" ? "Unit" : "యూనిట్"}: {b.unit}
                </span>
              </div>
              {b.note && (
                <p className="mt-1.5 text-xs text-[#64748B]">Note: {b.note}</p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`tel:${b.customerPhone}`}>
                <Button size="sm" variant="default">
                  <Phone className="size-3.5" />
                  {t.common.call}
                </Button>
              </a>
              <a
                href={`https://wa.me/91${b.customerPhone}?text=${encodeURIComponent(
                  `Hello ${b.customerName}, contacting you from Sri Ganesh Steels & Cement regarding Bill ID ${b.billId} for ${b.productName} (${b.quantity} ${b.unit}).\n\nWebsite: https://sri-ganesh-steels.web.app`,
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button size="sm" variant="success">
                  <MessageCircle className="size-3.5" />
                  {t.common.whatsapp}
                </Button>
              </a>

              {b.status !== "confirmed" && (
                <Button
                  size="sm"
                  variant="paintBlue"
                  onClick={() => handleConfirm(b)}
                >
                  <Check className="size-3.5" />
                  {t.admin.confirmOrder}
                </Button>
              )}
              {b.status === "pending" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatus(b.id, "cancelled")}
                >
                  <X className="size-3.5" />
                  {t.common.cancel}
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(b.id)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
          <PaginationBar
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredBookings.length}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
};
