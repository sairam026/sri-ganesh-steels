import React, { useMemo, useState } from "react";
import {
  BarChart3,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  Package,
  Paintbrush,
  Receipt,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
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
import { useLanguage } from "@/core/context/LanguageContext";
import type { MemberTransactionRow } from "@/core/services/shopService";
import { formatDateWithTime, type MemberRole } from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";
import {
  exportSalesReportCsv,
  exportSalesReportPdf,
} from "@/features/admin/utils/salesReportExport";

type ReportPeriod = "today" | "7days" | "30days" | "lifetime";

function formatLocalYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface ReportsTabProps {
  transactions: MemberTransactionRow[];
}

export const ReportsTab: React.FC<ReportsTabProps> = ({ transactions }) => {
  const { t, lang } = useLanguage();
  const [period, setPeriod] = useState<ReportPeriod>("today");
  const [roleFilter, setRoleFilter] = useState<"all" | MemberRole>("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (period === "lifetime") {
      return transactions.filter(
        (tx) => roleFilter === "all" || tx.memberRole === roleFilter,
      );
    }

    const now = new Date();
    const todayStr = formatLocalYMD(now);
    const daysBack = period === "today" ? 0 : period === "7days" ? 6 : 29;
    const start = new Date(now);
    start.setDate(now.getDate() - daysBack);
    const startStr = formatLocalYMD(start);

    return transactions.filter(
      (tx) =>
        (roleFilter === "all" || tx.memberRole === roleFilter) &&
        tx.date >= startStr &&
        tx.date <= todayStr,
    );
  }, [transactions, period, roleFilter]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, tx) => {
        acc.amount += tx.amount;
        acc.bags += tx.bags;
        acc.commission += tx.commissionEarned ?? 0;
        return acc;
      },
      { amount: 0, bags: 0, commission: 0 },
    );
  }, [filtered]);

  const { pagedItems, totalPages, safePage } = paginateItems(filtered, page, 10);

  const periodLabel =
    period === "today"
      ? t.admin.periodToday
      : period === "7days"
        ? t.admin.period7Days
        : period === "30days"
          ? t.admin.period30Days
          : lang === "en"
            ? "Lifetime"
            : "లైఫ్‌టైమ్ (అన్నీ)";

  const roleLabel =
    roleFilter === "all"
      ? lang === "en"
        ? "All Members"
        : "అందరు సభ్యులు"
      : roleFilter === "mason"
        ? t.admin.sectionMasons
        : roleFilter === "painter"
          ? t.admin.sectionPainters
          : t.admin.sectionCustomers;

  const handleDownloadCsv = () => {
    if (period === "lifetime" || filtered.length === 0) return;
    exportSalesReportCsv({
      rows: filtered,
      summary,
      periodSlug: period,
      periodLabel,
      roleSlug: roleFilter,
      roleLabel,
    });
    appToast.success(
      lang === "en" ? "Excel (.csv) downloaded!" : "Excel (.csv) డౌన్‌లోడ్ అయింది!",
    );
  };

  const handleDownloadPdf = () => {
    if (period === "lifetime" || filtered.length === 0) return;
    const opened = exportSalesReportPdf({
      rows: filtered,
      summary,
      periodSlug: period,
      periodLabel,
      roleSlug: roleFilter,
      roleLabel,
    });
    if (!opened) {
      appToast.error(
        lang === "en"
          ? "Please allow pop-ups to save or print the PDF"
          : "PDF సేవ్ చేయడానికి దయచేసి pop-ups అనుమతించండి",
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Period Filter Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <BarChart3 className="size-5 text-[#F59E0B]" />
          {t.admin.reportsTitle}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <FormDropDown
            containerClassName="w-48"
            value={roleFilter}
            onValueChange={(v) => {
              setRoleFilter(v as "all" | MemberRole);
              setPage(1);
            }}
            options={[
              {
                label: lang === "en" ? "All Members" : "అందరు సభ్యులు",
                value: "all",
              },
              { label: t.admin.sectionMasons, value: "mason" },
              { label: t.admin.sectionPainters, value: "painter" },
              { label: t.admin.sectionCustomers, value: "customer" },
            ]}
          />
          <Button
            size="sm"
            variant={period === "today" ? "default" : "outline"}
            onClick={() => {
              setPeriod("today");
              setPage(1);
            }}
          >
            {t.admin.periodToday}
          </Button>
          <Button
            size="sm"
            variant={period === "7days" ? "default" : "outline"}
            onClick={() => {
              setPeriod("7days");
              setPage(1);
            }}
          >
            {t.admin.period7Days}
          </Button>
          <Button
            size="sm"
            variant={period === "30days" ? "default" : "outline"}
            onClick={() => {
              setPeriod("30days");
              setPage(1);
            }}
          >
            {t.admin.period30Days}
          </Button>
          <Button
            size="sm"
            variant={period === "lifetime" ? "default" : "outline"}
            onClick={() => {
              setPeriod("lifetime");
              setPage(1);
            }}
          >
            {lang === "en" ? "Lifetime" : "లైఫ్‌టైమ్ (అన్నీ)"}
          </Button>
          {period !== "lifetime" && (
            <>
              <Button
                size="sm"
                variant="success"
                disabled={filtered.length === 0}
                onClick={handleDownloadCsv}
              >
                <FileSpreadsheet className="size-4" />
                {lang === "en" ? "Excel" : "ఎక్సెల్"}
              </Button>
              <Button
                size="sm"
                variant="gold"
                disabled={filtered.length === 0}
                onClick={handleDownloadPdf}
              >
                <FileText className="size-4" />
                PDF
              </Button>
            </>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{t.admin.totalSales}</span>
            <IndianRupee className="size-4 text-[#10B981]" />
          </div>
          <strong className="mt-1 block text-xl font-black text-[#0F294A]">
            ₹{summary.amount.toLocaleString("en-IN")}
          </strong>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{t.admin.totalBagsSold}</span>
            <Package className="size-4 text-[#2563EB]" />
          </div>
          <strong className="mt-1 block text-xl font-black text-[#0F294A]">
            {summary.bags} Bags
          </strong>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{t.admin.totalBills}</span>
            <Receipt className="size-4 text-[#F59E0B]" />
          </div>
          <strong className="mt-1 block text-xl font-black text-[#0F294A]">
            {filtered.length}
          </strong>
        </div>

        <div className="rounded-2xl border border-[#FCE7F3] bg-[#FDF2F8] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#9D174D]">
            <span>{t.admin.totalCommAccrued}</span>
            <Paintbrush className="size-4 text-[#DB2777]" />
          </div>
          <strong className="mt-1 block text-xl font-black text-[#DB2777]">
            ₹{summary.commission.toLocaleString("en-IN")}
          </strong>
        </div>
      </div>

      {/* Sales Table */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#64748B]">
            {t.admin.noSalesInPeriod}
          </p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.customer.colDate}</TableHead>
                  <TableHead>{t.admin.nameLabel.replace(" *", "")}</TableHead>
                  <TableHead>{t.admin.roleLabel}</TableHead>
                  <TableHead>{t.customer.colItem}</TableHead>
                  <TableHead>{t.customer.colBags}</TableHead>
                  <TableHead>{t.customer.colAmount}</TableHead>
                  <TableHead>{t.customer.colCommission}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedItems.map((tx) => (
                  <TableRow key={`${tx.memberPhone}-${tx.id}`}>
                    <TableCell className="whitespace-nowrap">
                      {formatDateWithTime(tx.date, tx.createdAt)}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-[#0F294A]">
                        {tx.memberName}
                      </span>
                      <span className="block text-[11px] text-[#64748B]">
                        {tx.memberPhone}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          tx.memberRole === "painter"
                            ? "painter"
                            : tx.memberRole === "mason"
                              ? "mason"
                              : "default"
                        }
                      >
                        {tx.memberRole}
                      </Badge>
                    </TableCell>
                    <TableCell>{tx.itemSummary}</TableCell>
                    <TableCell>{tx.bags}</TableCell>
                    <TableCell className="font-bold text-[#0F294A]">
                      ₹{tx.amount.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="font-bold text-[#DB2777]">
                      {tx.commissionEarned > 0
                        ? `₹${tx.commissionEarned.toLocaleString("en-IN")}`
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
};
