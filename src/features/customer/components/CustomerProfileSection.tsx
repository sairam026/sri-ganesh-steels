import React, { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Hammer,
  IndianRupee,
  LogOut,
  MapPin,
  Paintbrush,
  Phone,
  Receipt,
  User,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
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
import {
  BAGS_FOR_REWARD,
  formatDateWithTime,
  getMemberLevel,
  STAMPS_FOR_REWARD,
  type Member,
  type PurchaseTransaction,
  type RewardRedemption,
} from "@/shared/types/loyalty";

interface CustomerProfileSectionProps {
  customerPhone: string;
  member: Member | null;
  transactions: PurchaseTransaction[];
  redemptions: RewardRedemption[];
  shopPhone: string;
  onLogout: () => void;
}

export const CustomerProfileSection: React.FC<CustomerProfileSectionProps> = ({
  customerPhone,
  member,
  transactions,
  redemptions,
  shopPhone,
  onLogout,
}) => {
  const { t, lang } = useLanguage();
  const [historyPage, setHistoryPage] = useState(1);

  useEffect(() => {
    setHistoryPage(1);
  }, [customerPhone, transactions.length]);

  if (!member) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
        <div>
          <p className="text-sm font-bold text-[#0F294A]">
            {t.customer.authLoggedInBadge}: {customerPhone}
          </p>
          <p className="text-xs text-[#64748B]">
            {t.customer.notFoundDesc} {shopPhone}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout}>
          <LogOut className="size-4" />
          {t.customer.authLogoutBtn}
        </Button>
      </div>
    );
  }

  const progressPct = Math.min(
    100,
    Math.round((member.cycleBags / BAGS_FOR_REWARD) * 100),
  );
  const remainingBags = Math.max(0, BAGS_FOR_REWARD - member.cycleBags);
  const remainingStamps = Math.max(0, STAMPS_FOR_REWARD - member.stamps);
  const pendingCommission = Math.max(
    0,
    member.totalCommission - member.commissionPaid,
  );

  const {
    pagedItems: pagedTransactions,
    totalPages: historyTotalPages,
    safePage: historySafePage,
  } = paginateItems(transactions, historyPage, 10);

  return (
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
            <Badge variant="success">{t.customer.authLoggedInBadge}</Badge>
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
          <Button variant="outline" size="sm" onClick={onLogout}>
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
              <span className="text-xs text-[#64748B]">Rewards Received</span>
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
          <p className="text-xs text-[#64748B]">{t.customer.noHistory}</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.customer.colDate}</TableHead>
                  <TableHead>{t.customer.colItem}</TableHead>
                  <TableHead>{lang === "en" ? "Other Item" : "ఇతర ఐటమ్"}</TableHead>
                  <TableHead>{t.customer.colBags}</TableHead>
                  <TableHead>{t.customer.colAmount}</TableHead>
                  <TableHead>{lang === "en" ? "Paid" : "చెల్లించినది"}</TableHead>
                  <TableHead>{lang === "en" ? "Due" : "బాకీ"}</TableHead>
                  <TableHead>{lang === "en" ? "Payment" : "విధానం"}</TableHead>
                  {member.role === "painter" && (
                    <TableHead>{t.customer.colCommission}</TableHead>
                  )}
                  <TableHead>{t.customer.colPoints}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedTransactions.map((tx) => {
                  const txDue = Math.max(0, tx.dueAmount ?? 0);
                  const txPaid = Math.max(
                    0,
                    tx.paidAmount ?? Math.max(0, tx.amount - txDue),
                  );
                  return (
                  <TableRow key={tx.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDateWithTime(tx.date, tx.createdAt)}
                    </TableCell>
                    <TableCell>{tx.itemSummary}</TableCell>
                    <TableCell className="text-[#475569]">
                      {tx.otherItemName || "—"}
                    </TableCell>
                    <TableCell>{tx.bags}</TableCell>
                    <TableCell>₹{tx.amount.toLocaleString("en-IN")}</TableCell>
                    <TableCell className="font-semibold text-[#059669]">
                      ₹{txPaid.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell
                      className={`font-semibold ${
                        txDue > 0 ? "text-[#DC2626]" : "text-[#64748B]"
                      }`}
                    >
                      ₹{txDue.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="font-semibold text-[#0F294A]">
                      {tx.paymentMethod || "—"}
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
                  );
                })}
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
  );
};

export default CustomerProfileSection;
