import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Landmark,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Trash2,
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
  deletePermissionRequest,
  updatePermissionRequestStatus,
} from "@/core/services/shopService";
import {
  formatDateWithTime,
  type PermissionRequest,
  type PermissionRequestStatus,
} from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";

interface PermissionsTabProps {
  requests: PermissionRequest[];
  onRefresh: () => void;
}

export const PermissionsTab: React.FC<PermissionsTabProps> = ({
  requests,
  onRefresh,
}) => {
  const { lang } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const q = searchQuery.trim().toLowerCase();
  const cleanDigits = searchQuery.replace(/\D/g, "");
  const filtered = q
    ? requests.filter(
        (r) =>
          (cleanDigits && r.phone.includes(cleanDigits)) ||
          r.name.toLowerCase().includes(q) ||
          r.region.toLowerCase().includes(q) ||
          r.serviceType.toLowerCase().includes(q),
      )
    : requests;

  const { pagedItems, totalPages, safePage } = paginateItems(filtered, page, 8);

  const handleStatusChange = async (
    id: string,
    status: PermissionRequestStatus,
  ) => {
    try {
      await updatePermissionRequestStatus(id, status);
      appToast.success(
        lang === "en"
          ? `Marked as ${status}`
          : `స్టేటస్ ${status} గా అప్‌డేట్ చేయబడింది`,
      );
      onRefresh();
    } catch {
      appToast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePermissionRequest(id);
      appToast.info(
        lang === "en" ? "Permission request deleted" : "రిక్వెస్ట్ తొలగించబడింది",
      );
      onRefresh();
    } catch {
      appToast.error("Failed to delete request");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
        <FormInput
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
          }}
          placeholder={
            lang === "en"
              ? "Search by mobile number, name, or region..."
              : "ఫోన్ నంబర్, పేరు లేదా ప్రాంతంతో వెతకండి..."
          }
          leftIcon={<Search className="size-4" />}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-8 text-center text-sm text-[#64748B]">
          {q
            ? lang === "en"
              ? "No matching permission requests found."
              : "మీరు వెతికిన రిక్వెస్ట్లు కనబడలేదు."
            : lang === "en"
              ? "No permission / LRS / BRS requests yet."
              : "ఇప్పటివరకు ఎటువంటి పర్మిషన్ రిక్వెస్ట్లు లేవు."}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {pagedItems.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="default">
                      <Landmark className="size-3" />
                      {req.serviceType}
                    </Badge>
                    <Badge
                      variant={
                        req.status === "completed"
                          ? "success"
                          : req.status === "contacted"
                            ? "gold"
                            : "outline"
                      }
                    >
                      {req.status === "completed"
                        ? lang === "en"
                          ? "Completed"
                          : "పూర్తయింది"
                        : req.status === "contacted"
                          ? lang === "en"
                            ? "Contacted"
                            : "మాట్లాడాము"
                          : lang === "en"
                            ? "Pending"
                            : "పెండింగ్"}
                    </Badge>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0F294A]">
                    {req.name}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1 text-[#0F294A]">
                      <Phone className="size-3.5 text-[#10B981]" />
                      {req.phone}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5 text-[#F59E0B]" />
                      {req.region}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3.5 text-[#2563EB]" />
                      {formatDateWithTime(
                        "",
                        typeof req.createdAt === "number"
                          ? req.createdAt
                          : undefined,
                      )}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                  <a href={`tel:${req.phone}`}>
                    <Button size="sm" variant="default">
                      <Phone className="size-3.5" />
                      {lang === "en" ? "Call" : "కాల్"}
                    </Button>
                  </a>
                  <a
                    href={`https://wa.me/91${req.phone}?text=${encodeURIComponent(
                      `నమస్కారం ${req.name} గారు 🙏\nశ్రీ గణేష్ స్టీల్స్ అండ్ సిమెంట్ (చండూరు) నుండి మీ ${req.serviceType} (${req.region}) రిక్వెస్ట్ గురించి సంప్రదిస్తున్నాము.\n\nWebsite: https://sri-ganesh-steels.web.app`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button size="sm" variant="success">
                      <MessageCircle className="size-3.5" />
                      WhatsApp
                    </Button>
                  </a>
                  {req.status === "pending" && (
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => handleStatusChange(req.id, "contacted")}
                    >
                      {lang === "en" ? "Mark Contacted" : "మాట్లాడాము"}
                    </Button>
                  )}
                  {req.status !== "completed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(req.id, "completed")}
                    >
                      <CheckCircle2 className="size-3.5 text-[#10B981]" />
                      {lang === "en" ? "Complete" : "పూర్తి"}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(req.id)}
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
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
};
