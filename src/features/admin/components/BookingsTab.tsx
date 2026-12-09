import React from "react";
import { Check, Phone, Trash2, X, MessageCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  deleteBooking,
  updateBookingStatus,
} from "@/core/services/shopService";
import type { Booking, BookingStatus } from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";

interface BookingsTabProps {
  bookings: Booking[];
  onRefresh: () => void;
}

export const BookingsTab: React.FC<BookingsTabProps> = ({
  bookings,
  onRefresh,
}) => {
  const { t, lang } = useLanguage();

  const handleStatus = async (id: string, status: BookingStatus) => {
    try {
      await updateBookingStatus(id, status);
      appToast.success(
        status === "confirmed"
          ? lang === "en"
            ? "Order confirmed"
            : "ఆర్డర్ కన్ఫర్మ్ చేయబడింది"
          : lang === "en"
            ? "Order cancelled"
            : "ఆర్డర్ రద్దు చేయబడింది",
      );
      onRefresh();
    } catch {
      appToast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(lang === "en" ? "Delete this booking?" : "ఈ బుకింగ్‌ను తొలగించాలా?"))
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
        {t.admin.noBookings}
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {bookings.map((b) => (
        <div
          key={b.id}
          className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-[#0F294A]">
                {b.customerName} ({b.customerPhone})
              </h3>
              <p className="text-xs text-[#64748B]">📍 {b.village}</p>
            </div>
            <Badge
              variant={
                b.status === "confirmed"
                  ? "success"
                  : b.status === "cancelled"
                    ? "danger"
                    : "gold"
              }
            >
              {b.status === "confirmed"
                ? t.admin.confirmed
                : b.status === "cancelled"
                  ? t.admin.cancelled
                  : t.admin.pendingCall}
            </Badge>
          </div>

          <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm">
            <p className="font-bold text-[#0F172A]">
              📦 {b.productName} —{" "}
              <span className="text-[#2563EB]">
                {b.quantity} {b.unit}
              </span>
            </p>
            {b.note && (
              <p className="mt-1 text-xs text-[#64748B]">Note: {b.note}</p>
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
                `Hello ${b.customerName}, contacting you from Sri Ganesh Steels & Cement regarding your booking for ${b.productName} (${b.quantity} ${b.unit}).`,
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
                onClick={() => handleStatus(b.id, "confirmed")}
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
  );
};
