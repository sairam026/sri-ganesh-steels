import React, { useEffect, useState } from "react";
import { CheckCircle2, Pencil, Receipt } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { PrimaryModal } from "@/shared/components/widgets/Modal/PrimaryModal";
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
  fetchMemberByPhone,
  updateCustomerTransaction,
} from "@/core/services/shopService";
import {
  calculatePainterCommission,
  formatDateWithTime,
  formatLocalYMD,
  POINTS_GOAL,
  type Member,
  type PaymentMethod,
  type PurchaseTransaction,
  type RewardRedemption,
} from "@/shared/types/loyalty";
import { appToast } from "@/shared/utils/helpers/appToast";

interface MemberHistoryModalsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: Member | null;
  transactions: PurchaseTransaction[];
  redemptions: RewardRedemption[];
  onUpdated: (data: {
    member: Member | null;
    transactions: PurchaseTransaction[];
    redemptions: RewardRedemption[];
  }) => void;
  onRefreshAll: () => void;
}

export const MemberHistoryModals: React.FC<MemberHistoryModalsProps> = ({
  open,
  onOpenChange,
  member,
  transactions,
  redemptions,
  onUpdated,
  onRefreshAll,
}) => {
  const { t, lang } = useLanguage();
  const [modalHistoryPage, setModalHistoryPage] = useState(1);

  // Edit Bill Modal State
  const [editingTx, setEditingTx] = useState<PurchaseTransaction | null>(null);
  const [editTxDate, setEditTxDate] = useState("");
  const [editTxItem, setEditTxItem] = useState("");
  const [editTxOtherItem, setEditTxOtherItem] = useState("");
  const [editTxBags, setEditTxBags] = useState("0");
  const [editTxAmount, setEditTxAmount] = useState("0");
  const [editTxPaid, setEditTxPaid] = useState("0");
  const [editTxPaymentMethod, setEditTxPaymentMethod] =
    useState<PaymentMethod>("Cash");
  const [editTxPoints, setEditTxPoints] = useState("0");
  const [editTxApplyComm, setEditTxApplyComm] = useState(false);
  const [savingTxEdit, setSavingTxEdit] = useState(false);

  useEffect(() => {
    setModalHistoryPage(1);
  }, [member?.phone, open]);

  const {
    pagedItems: pagedSelectedTx,
    totalPages: modalTxTotalPages,
    safePage: modalTxSafePage,
  } = paginateItems(transactions, modalHistoryPage, 8);

  const openEditTxModal = (tx: PurchaseTransaction) => {
    setEditingTx(tx);
    setEditTxDate(
      typeof tx.createdAt === "number" && tx.createdAt > 0
        ? formatLocalYMD(new Date(tx.createdAt))
        : tx.date,
    );
    setEditTxItem(tx.itemSummary);
    setEditTxOtherItem(tx.otherItemName ?? "");
    setEditTxBags(String(tx.bags ?? 0));
    setEditTxAmount(String(tx.amount ?? 0));
    const existingDue = Math.max(0, tx.dueAmount ?? 0);
    const existingPaid = Math.max(
      0,
      tx.paidAmount ?? Math.max(0, (tx.amount ?? 0) - existingDue),
    );
    setEditTxPaid(String(existingPaid));
    setEditTxPaymentMethod(tx.paymentMethod ?? "Cash");
    setEditTxPoints(String(tx.pointsAdded ?? 0));
    setEditTxApplyComm((tx.commissionEarned ?? 0) > 0);
  };

  const handleSaveTxEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member || !editingTx) return;
    if (!editTxDate) {
      appToast.error(
        lang === "en" ? "Please select a date" : "దయచేసి తేదీ ఎంచుకోండి",
      );
      return;
    }
    const parsedBags = Math.max(0, Number(editTxBags) || 0);
    const parsedAmount = Math.max(0, Number(editTxAmount) || 0);
    const parsedPaid = Math.min(
      parsedAmount,
      Math.max(0, Number(editTxPaid) || 0),
    );
    const parsedPoints = Math.max(0, Number(editTxPoints) || 0);
    if (!editTxItem.trim()) {
      appToast.error(
        lang === "en"
          ? "Please enter item details"
          : "దయచేసి ఐటమ్ వివరాలు ఎంటర్ చేయండి",
      );
      return;
    }

    setSavingTxEdit(true);
    try {
      await updateCustomerTransaction({
        phone: member.phone,
        txId: editingTx.id,
        date: editTxDate,
        itemSummary: editTxItem.trim(),
        otherItemName: editTxOtherItem.trim(),
        bags: parsedBags,
        amount: parsedAmount,
        paidAmount: parsedPaid,
        paymentMethod: editTxPaymentMethod,
        pointsAdded: parsedPoints,
        applyPainterCommission: editTxApplyComm,
      });
      const updated = await fetchMemberByPhone(member.phone);
      onUpdated(updated);
      setEditingTx(null);
      appToast.success(
        lang === "en"
          ? "Bill updated successfully!"
          : "బిల్ విజయవంతంగా అప్‌డేట్ చేయబడింది!",
      );
      onRefreshAll();
    } catch {
      appToast.error("Failed to update bill");
    } finally {
      setSavingTxEdit(false);
    }
  };

  return (
    <>
      <PrimaryModal
        open={open}
        onOpenChange={onOpenChange}
        title={
          member
            ? `${t.admin.fullHistoryTitle}: ${member.name} (${member.phone})`
            : t.admin.fullHistoryTitle
        }
        description={member ? `${member.village} • ${member.status}` : ""}
        size="xl"
      >
        {member && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <span className="text-[#64748B]">Total Spent</span>
                <strong className="mt-0.5 block text-base text-[#0F294A]">
                  ₹{member.totalAmount.toLocaleString("en-IN")}
                </strong>
                <span className="mt-0.5 block text-[11px] font-semibold text-[#059669]">
                  Paid: ₹
                  {(member.totalPaid ?? member.totalAmount).toLocaleString(
                    "en-IN",
                  )}
                </span>
                <span
                  className={`block text-[11px] font-semibold ${
                    (member.totalDue ?? 0) > 0
                      ? "text-[#DC2626]"
                      : "text-[#64748B]"
                  }`}
                >
                  Due: ₹{(member.totalDue ?? 0).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <span className="text-[#64748B]">Total Bags / Stamps</span>
                <strong className="mt-0.5 block text-base text-[#0F294A]">
                  {member.totalBags} Bags ({member.stamps} Stamps)
                </strong>
              </div>
              {member.role === "painter" ? (
                <div className="rounded-xl border border-[#FCE7F3] bg-[#FDF2F8] p-3 text-xs">
                  <span className="text-[#9D174D]">Total 8% Commission</span>
                  <strong className="mt-0.5 block text-base text-[#DB2777]">
                    ₹{member.totalCommission.toLocaleString("en-IN")} (Pending: ₹
                    {Math.max(
                      0,
                      member.totalCommission - member.commissionPaid,
                    ).toLocaleString("en-IN")}
                    )
                  </strong>
                </div>
              ) : (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                  <span className="text-[#64748B]">Reward Points</span>
                  <strong className="mt-0.5 block text-base text-[#10B981]">
                    {member.points} / {POINTS_GOAL}
                  </strong>
                </div>
              )}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <span className="text-[#64748B]">Transactions</span>
                <strong className="mt-0.5 block text-base text-[#0F294A]">
                  {transactions.length}
                </strong>
              </div>
            </div>

            {transactions.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                No transactions recorded yet.
              </p>
            ) : (
              <div className="max-h-72 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t.customer.colDate}</TableHead>
                      <TableHead>{t.customer.colItem}</TableHead>
                      <TableHead>
                        {lang === "en" ? "Other Item" : "ఇతర ఐటమ్"}
                      </TableHead>
                      <TableHead>{t.customer.colBags}</TableHead>
                      <TableHead>{t.customer.colAmount}</TableHead>
                      <TableHead>
                        {lang === "en" ? "Paid" : "చెల్లించినది"}
                      </TableHead>
                      <TableHead>{lang === "en" ? "Due" : "బాకీ"}</TableHead>
                      <TableHead>{lang === "en" ? "Payment" : "విధానం"}</TableHead>
                      {member.role === "painter" && (
                        <TableHead>{t.customer.colCommission}</TableHead>
                      )}
                      <TableHead>{t.customer.colPoints}</TableHead>
                      <TableHead>{lang === "en" ? "Edit" : "ఎడిట్"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedSelectedTx.map((tx) => {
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
                          <TableCell>
                            ₹{tx.amount.toLocaleString("en-IN")}
                          </TableCell>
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
                              +₹
                              {(tx.commissionEarned ?? 0).toLocaleString(
                                "en-IN",
                              )}
                            </TableCell>
                          )}
                          <TableCell className="font-bold text-[#10B981]">
                            +{tx.pointsAdded}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              title={lang === "en" ? "Edit Bill" : "బిల్ ఎడిట్"}
                              onClick={() => openEditTxModal(tx)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <PaginationBar
                  page={modalTxSafePage}
                  totalPages={modalTxTotalPages}
                  totalItems={transactions.length}
                  onPageChange={setModalHistoryPage}
                />
              </div>
            )}

            {redemptions.length > 0 && (
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3">
                <h4 className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-[#92400E]">
                  <Receipt className="size-3.5" />
                  Rewards &amp; Commission History
                </h4>
                <ul className="space-y-1 text-xs text-[#78350F]">
                  {redemptions.map((r) => (
                    <li key={r.id}>
                      ✅ {r.redeemedAt} — {r.rewardLabel}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </PrimaryModal>

      {/* Edit Bill Modal */}
      <PrimaryModal
        open={Boolean(editingTx)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setEditingTx(null);
        }}
        title={lang === "en" ? "Edit Customer Bill" : "కస్టమర్ బిల్ ఎడిట్"}
        description={member ? `${member.name} (${member.phone})` : ""}
        size="md"
      >
        <form onSubmit={handleSaveTxEdit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label={t.customer.colDate}
              type="date"
              value={editTxDate}
              onChange={(e) => setEditTxDate(e.target.value)}
            />
            <FormInput
              label={t.customer.colItem}
              value={editTxItem}
              onChange={(e) => setEditTxItem(e.target.value)}
              placeholder="e.g., 50 Cements"
            />
          </div>
          {(Boolean(editingTx?.otherItemName) || Boolean(editTxOtherItem)) && (
            <FormInput
              label={
                lang === "en" ? "Item Name (Others)" : "ఐటమ్ పేరు (ఇతరాలు)"
              }
              value={editTxOtherItem}
              onChange={(e) => setEditTxOtherItem(e.target.value)}
              placeholder="e.g., Binding Wire, Nails"
            />
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <FormInput
              label={t.customer.colBags}
              type="number"
              min={0}
              value={editTxBags}
              onChange={(e) => setEditTxBags(e.target.value)}
            />
            <FormInput
              label={t.customer.colAmount}
              type="number"
              min={0}
              value={editTxAmount}
              onChange={(e) => setEditTxAmount(e.target.value)}
            />
            <FormInput
              label={t.customer.colPoints}
              type="number"
              min={0}
              value={editTxPoints}
              onChange={(e) => setEditTxPoints(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <FormInput
              label={lang === "en" ? "Paid (₹)" : "చెల్లించినది (₹)"}
              type="number"
              min={0}
              max={Math.max(0, Number(editTxAmount) || 0)}
              value={editTxPaid}
              onChange={(e) => setEditTxPaid(e.target.value)}
            />
            <FormInput
              label={lang === "en" ? "Due (₹)" : "బాకీ (₹)"}
              type="number"
              readOnly
              value={String(
                Math.max(
                  0,
                  (Number(editTxAmount) || 0) -
                    Math.min(
                      Math.max(0, Number(editTxAmount) || 0),
                      Math.max(0, Number(editTxPaid) || 0),
                    ),
                ),
              )}
              className="bg-[#F8FAFC] font-bold text-[#DC2626]"
            />
            <FormDropDown
              label={lang === "en" ? "Payment Method" : "చెల్లింపు విధానం"}
              value={editTxPaymentMethod}
              onValueChange={(v) => setEditTxPaymentMethod(v as PaymentMethod)}
              options={[
                { label: lang === "en" ? "Cash" : "నగదు (Cash)", value: "Cash" },
                { label: "UPI", value: "UPI" },
              ]}
            />
          </div>

          {member?.role === "painter" && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#FCE7F3] bg-[#FDF2F8] px-3 py-2 text-xs font-bold text-[#9D174D]">
              <input
                type="checkbox"
                checked={editTxApplyComm}
                onChange={(e) => setEditTxApplyComm(e.target.checked)}
                className="size-4 accent-[#DB2777]"
              />
              <span>
                {lang === "en"
                  ? `Apply 8% Painter Commission (₹${calculatePainterCommission(
                      Number(editTxAmount) || 0,
                    ).toLocaleString("en-IN")})`
                  : `8% పెయింటర్ కమిషన్ జతచేయండి (₹${calculatePainterCommission(
                      Number(editTxAmount) || 0,
                    ).toLocaleString("en-IN")})`}
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingTx(null)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="gold" disabled={savingTxEdit}>
              <CheckCircle2 className="size-4" />
              {savingTxEdit
                ? t.common.loading
                : lang === "en"
                  ? "Update Bill"
                  : "బిల్ అప్‌డేట్ చేయండి"}
            </Button>
          </div>
        </form>
      </PrimaryModal>
    </>
  );
};
