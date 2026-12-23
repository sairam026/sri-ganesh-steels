import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  Hammer,
  History,
  IndianRupee,
  MapPin,
  MessageCircle,
  Paintbrush,
  Pencil,
  Phone,
  Receipt,
  Search,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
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
  deleteMember,
  fetchMemberByPhone,
  giveMemberReward,
  settlePainterCommission,
  updateCustomerTransaction,
} from "@/core/services/shopService";
import {
  BAGS_FOR_REWARD,
  calculatePainterCommission,
  formatDateWithTime,
  formatLocalYMD,
  getMemberLevel,
  POINTS_GOAL,
  STAMPS_FOR_REWARD,
  type Member,
  type MemberRole,
  type PaymentMethod,
  type PurchaseTransaction,
  type RewardRedemption,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { openMemberWhatsApp } from "@/shared/utils/helpers/whatsapp";
import { appToast } from "@/shared/utils/helpers/appToast";
import { MultiItemBillingForm } from "@/features/admin/components/MultiItemBillingForm";

interface CustomersTabProps {
  members: Member[];
  settings: SiteSettings;
  onRefresh: () => void;
}

export const CustomersTab: React.FC<CustomersTabProps> = ({
  members,
  settings,
  onRefresh,
}) => {
  const { t, lang } = useLanguage();

  // Separate Sections: mason | painter | customer
  const [activeSection, setActiveSection] = useState<MemberRole>("mason");
  const [membersPage, setMembersPage] = useState(1);
  const [modalHistoryPage, setModalHistoryPage] = useState(1);

  // Search by Mobile Number for Complete Purchase History
  const [searchPhone, setSearchPhone] = useState("");
  const [searchingHistory, setSearchingHistory] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedTx, setSelectedTx] = useState<PurchaseTransaction[]>([]);
  const [selectedRedemptions, setSelectedRedemptions] = useState<
    RewardRedemption[]
  >([]);
  const [prefillMember, setPrefillMember] = useState<{
    member: Member;
    seq: number;
  } | null>(null);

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
    if (!selectedMember || !editingTx) return;
    if (!editTxDate) {
      appToast.error(lang === "en" ? "Please select a date" : "దయచేసి తేదీ ఎంచుకోండి");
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
        lang === "en" ? "Please enter item details" : "దయచేసి ఐటమ్ వివరాలు ఎంటర్ చేయండి",
      );
      return;
    }

    setSavingTxEdit(true);
    try {
      await updateCustomerTransaction({
        phone: selectedMember.phone,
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
      const updated = await fetchMemberByPhone(selectedMember.phone);
      setSelectedMember(updated.member);
      setSelectedTx(updated.transactions);
      setSelectedRedemptions(updated.redemptions);
      setEditingTx(null);
      appToast.success(
        lang === "en" ? "Bill updated successfully!" : "బిల్ విజయవంతంగా అప్‌డేట్ చేయబడింది!",
      );
      onRefresh();
    } catch {
      appToast.error("Failed to update bill");
    } finally {
      setSavingTxEdit(false);
    }
  };

  const openMemberHistory = async (targetPhone: string) => {
    const cleanPhone = targetPhone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      appToast.error("Enter a valid 10-digit mobile number");
      return;
    }

    setSearchingHistory(true);
    try {
      const res = await fetchMemberByPhone(cleanPhone);
      if (!res.member) {
        appToast.error(`No record found for ${cleanPhone}`);
        return;
      }
      setSelectedMember(res.member);
      setSelectedTx(res.transactions);
      setSelectedRedemptions(res.redemptions);
      setModalHistoryPage(1);
      setHistoryOpen(true);
    } catch {
      appToast.error("Failed to fetch purchase history");
    } finally {
      setSearchingHistory(false);
    }
  };

  const handlePayCommission = async (m: Member) => {
    const pending = Math.max(0, m.totalCommission - m.commissionPaid);
    if (pending <= 0) return;
    if (
      !confirm(
        `Mark 8% commission of ₹${pending.toLocaleString("en-IN")} as paid to ${m.name}?`,
      )
    ) {
      return;
    }
    try {
      await settlePainterCommission(m.phone, pending);
      appToast.success(
        `Commission ₹${pending.toLocaleString("en-IN")} paid to ${m.name}`,
      );
      onRefresh();
    } catch {
      appToast.error("Failed to settle commission");
    }
  };

  const handleGiveReward = async (m: Member) => {
    if (
      !confirm(
        `Mark reward as given to ${m.name} (500 cement bags completed) and start next 500-bag cycle?`,
      )
    ) {
      return;
    }
    try {
      await giveMemberReward(m.phone);
      appToast.success(`Reward marked as given for ${m.name}!`);
      onRefresh();
    } catch {
      appToast.error("Failed to update reward");
    }
  };

  const handleDelete = async (m: Member) => {
    if (!confirm(`Delete ${m.name} (${m.phone})?`)) return;
    try {
      await deleteMember(m.phone);
      appToast.success("Member deleted");
      onRefresh();
    } catch {
      appToast.error("Failed to delete member");
    }
  };

  const masons = members.filter((m) => m.role === "mason");
  const painters = members.filter((m) => m.role === "painter");
  const normalCustomers = members.filter((m) => m.role === "customer");
  const visibleMembers =
    activeSection === "mason"
      ? masons
      : activeSection === "painter"
        ? painters
        : normalCustomers;

  const {
    pagedItems: pagedMembers,
    totalPages: membersTotalPages,
    safePage: membersSafePage,
  } = paginateItems(visibleMembers, membersPage, 9);

  const {
    pagedItems: pagedSelectedTx,
    totalPages: modalTxTotalPages,
    safePage: modalTxSafePage,
  } = paginateItems(selectedTx, modalHistoryPage, 8);

  return (
    <div className="space-y-6">
      {/* 1. Mobile Number Search for Entire Purchase History */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            openMemberHistory(searchPhone);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <FormInput
            type="tel"
            maxLength={10}
            value={searchPhone}
            onChange={(e) => setSearchPhone(e.target.value.replace(/\D/g, ""))}
            placeholder={t.admin.searchMobilePlaceholder}
            leftIcon={<Search className="size-4" />}
          />
          <Button
            type="submit"
            variant="paintBlue"
            size="lg"
            disabled={searchingHistory}
            className="shrink-0"
          >
            <History className="size-4" />
            {searchingHistory ? t.common.loading : t.admin.searchHistoryBtn}
          </Button>
        </form>
      </div>

      {/* 2. Multi-Item Cement, Steel & Others Billing */}
      <MultiItemBillingForm
        members={members}
        settings={settings}
        prefillMember={prefillMember}
        onSaved={(updated) => {
          setActiveSection(updated.role);
          onRefresh();
        }}
      />

      {/* 3. Separate Sections for Masons, Painters, and Normal Customers */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-2 shadow-sm">
          <Button
            variant={activeSection === "mason" ? "default" : "ghost"}
            onClick={() => {
              setActiveSection("mason");
              setMembersPage(1);
            }}
          >
            <Hammer className="size-4" />
            {t.admin.sectionMasons} ({masons.length})
          </Button>
          <Button
            variant={activeSection === "painter" ? "default" : "ghost"}
            onClick={() => {
              setActiveSection("painter");
              setMembersPage(1);
            }}
          >
            <Paintbrush className="size-4" />
            {t.admin.sectionPainters} ({painters.length})
          </Button>
          <Button
            variant={activeSection === "customer" ? "default" : "ghost"}
            onClick={() => {
              setActiveSection("customer");
              setMembersPage(1);
            }}
          >
            <User className="size-4" />
            {t.admin.sectionCustomers} ({normalCustomers.length})
          </Button>
        </div>

        {visibleMembers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
            No records in this section yet.
          </div>
        ) : (
          <>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {pagedMembers.map((m) => {
              const eligible =
                m.cycleBags >= BAGS_FOR_REWARD || m.stamps >= STAMPS_FOR_REWARD;
              const pendingComm = Math.max(
                0,
                m.totalCommission - m.commissionPaid,
              );
              return (
                <div
                  key={m.phone}
                  className="flex flex-col justify-between rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-extrabold text-[#0F294A]">
                          {m.name}
                        </h4>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3" /> {m.phone}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3" /> {m.village}
                          </span>
                        </p>
                      </div>
                      <Badge
                        variant={
                          m.role === "painter"
                            ? "painter"
                            : m.role === "mason"
                              ? "mason"
                              : "default"
                        }
                      >
                        {m.role === "painter" ? (
                          <Paintbrush className="size-3" />
                        ) : m.role === "mason" ? (
                          <Hammer className="size-3" />
                        ) : (
                          <User className="size-3" />
                        )}
                        {m.role}
                      </Badge>
                    </div>

                    {m.role === "painter" ? (
                      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#FCE7F3] bg-[#FDF2F8] p-2.5 text-xs">
                        <div>
                          Total Paint:{" "}
                          <strong>
                            ₹{m.totalAmount.toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div className="text-[#9D174D]">
                          8% Comm:{" "}
                          <strong>
                            ₹{m.totalCommission.toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div className="text-[#D97706]">
                          Comm. Pending:{" "}
                          <strong>
                            ₹{pendingComm.toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div>
                          Comm. Paid:{" "}
                          <strong>
                            ₹{m.commissionPaid.toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div className="text-[#059669]">
                          Bill Paid:{" "}
                          <strong>
                            ₹{(m.totalPaid ?? m.totalAmount).toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div className={(m.totalDue ?? 0) > 0 ? "text-[#DC2626]" : "text-[#64748B]"}>
                          Bill Due:{" "}
                          <strong>
                            ₹{(m.totalDue ?? 0).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F8FAFC] p-2.5 text-xs">
                        <div>
                          Cycle Bags: <strong>{m.cycleBags} / {BAGS_FOR_REWARD}</strong>
                        </div>
                        <div>
                          Stamps: <strong>{m.stamps} / {STAMPS_FOR_REWARD}</strong>
                        </div>
                        <div>
                          Lifetime Bags: <strong>{m.totalBags}</strong>
                        </div>
                        <div>
                          Rewards Given: <strong>{m.rewardsGivenCount}</strong>
                        </div>
                        <div className="text-[#059669]">
                          Paid:{" "}
                          <strong>
                            ₹{(m.totalPaid ?? m.totalAmount).toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div className={(m.totalDue ?? 0) > 0 ? "text-[#DC2626]" : "text-[#64748B]"}>
                          Due:{" "}
                          <strong>
                            ₹{(m.totalDue ?? 0).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">
                        {lang === "en"
                          ? getMemberLevel(m.points).labelEn
                          : getMemberLevel(m.points).labelTe}
                      </Badge>
                      {eligible && (
                        <Badge variant="gold">
                          <Award className="size-3" />
                          {t.admin.giftEligibleBadge}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-3">
                    <Button
                      size="sm"
                      variant="paintBlue"
                      onClick={() => openMemberHistory(m.phone)}
                    >
                      <History className="size-3.5" />
                      {t.admin.viewHistoryBtn}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setPrefillMember({ member: m, seq: Date.now() });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {t.admin.addPurchaseBtn}
                    </Button>
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => openMemberWhatsApp(m, settings)}
                    >
                      <MessageCircle className="size-3.5" />
                    </Button>
                    {m.role === "painter" && pendingComm > 0 && (
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={() => handlePayCommission(m)}
                      >
                        <IndianRupee className="size-3.5" />
                        {t.admin.settleCommissionBtn}
                      </Button>
                    )}
                    {eligible && (
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={() => handleGiveReward(m)}
                      >
                        <Award className="size-3.5" />
                        {t.admin.giveRewardBtn}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(m)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
          <PaginationBar
            page={membersSafePage}
            totalPages={membersTotalPages}
            totalItems={visibleMembers.length}
            onPageChange={setMembersPage}
          />
          </>
        )}
      </div>

      {/* Full Purchase & Commission History Modal */}
      <PrimaryModal
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        title={
          selectedMember
            ? `${t.admin.fullHistoryTitle}: ${selectedMember.name} (${selectedMember.phone})`
            : t.admin.fullHistoryTitle
        }
        description={
          selectedMember
            ? `${selectedMember.role.toUpperCase()} • ${selectedMember.village}`
            : undefined
        }
        size="xl"
      >
        {selectedMember && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <span className="text-[#64748B]">Total Spent</span>
                <strong className="mt-0.5 block text-base text-[#0F294A]">
                  ₹{selectedMember.totalAmount.toLocaleString("en-IN")}
                </strong>
                <span className="mt-0.5 block text-[11px] font-semibold text-[#059669]">
                  Paid: ₹{(selectedMember.totalPaid ?? selectedMember.totalAmount).toLocaleString("en-IN")}
                </span>
                <span
                  className={`block text-[11px] font-semibold ${
                    (selectedMember.totalDue ?? 0) > 0
                      ? "text-[#DC2626]"
                      : "text-[#64748B]"
                  }`}
                >
                  Due: ₹{(selectedMember.totalDue ?? 0).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <span className="text-[#64748B]">Total Bags / Stamps</span>
                <strong className="mt-0.5 block text-base text-[#0F294A]">
                  {selectedMember.totalBags} Bags ({selectedMember.stamps}{" "}
                  Stamps)
                </strong>
              </div>
              {selectedMember.role === "painter" ? (
                <div className="rounded-xl border border-[#FCE7F3] bg-[#FDF2F8] p-3 text-xs">
                  <span className="text-[#9D174D]">Total 8% Commission</span>
                  <strong className="mt-0.5 block text-base text-[#DB2777]">
                    ₹{selectedMember.totalCommission.toLocaleString("en-IN")}{" "}
                    (Pending: ₹
                    {Math.max(
                      0,
                      selectedMember.totalCommission -
                        selectedMember.commissionPaid,
                    ).toLocaleString("en-IN")}
                    )
                  </strong>
                </div>
              ) : (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                  <span className="text-[#64748B]">Reward Points</span>
                  <strong className="mt-0.5 block text-base text-[#10B981]">
                    {selectedMember.points} / {POINTS_GOAL}
                  </strong>
                </div>
              )}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <span className="text-[#64748B]">Transactions</span>
                <strong className="mt-0.5 block text-base text-[#0F294A]">
                  {selectedTx.length}
                </strong>
              </div>
            </div>

            {selectedTx.length === 0 ? (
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
                      <TableHead>{lang === "en" ? "Paid" : "చెల్లించినది"}</TableHead>
                      <TableHead>{lang === "en" ? "Due" : "బాకీ"}</TableHead>
                      <TableHead>{lang === "en" ? "Payment" : "విధానం"}</TableHead>
                      {selectedMember.role === "painter" && (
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
                        {selectedMember.role === "painter" && (
                          <TableCell className="font-bold text-[#DB2777]">
                            +₹
                            {(tx.commissionEarned ?? 0).toLocaleString("en-IN")}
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
                  totalItems={selectedTx.length}
                  onPageChange={setModalHistoryPage}
                />
              </div>
            )}

            {selectedRedemptions.length > 0 && (
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3">
                <h4 className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-[#92400E]">
                  <Receipt className="size-3.5" />
                  Rewards &amp; Commission History
                </h4>
                <ul className="space-y-1 text-xs text-[#78350F]">
                  {selectedRedemptions.map((r) => (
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
        onOpenChange={(open) => {
          if (!open) setEditingTx(null);
        }}
        title={lang === "en" ? "Edit Customer Bill" : "కస్టమర్ బిల్ ఎడిట్"}
        description={
          selectedMember
            ? `${selectedMember.name} (${selectedMember.phone})`
            : ""
        }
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

          {selectedMember?.role === "painter" && (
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
    </div>
  );
};
