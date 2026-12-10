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
  Phone,
  PlusCircle,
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
  recordCustomerPurchase,
  settlePainterCommission,
} from "@/core/services/shopService";
import {
  BAGS_FOR_REWARD,
  calculatePainterCommission,
  formatDateWithTime,
  getMemberLevel,
  POINTS_GOAL,
  STAMPS_FOR_REWARD,
  type Member,
  type MemberRole,
  type PurchaseTransaction,
  type RewardRedemption,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { openMemberWhatsApp } from "@/shared/utils/helpers/whatsapp";
import { appToast } from "@/shared/utils/helpers/appToast";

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

  // Record Purchase Form State
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [role, setRole] = useState<MemberRole>("mason");
  const [purchaseType, setPurchaseType] = useState<"cement" | "paints" | "other">("cement");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [itemSummary, setItemSummary] = useState("");
  const [bags, setBags] = useState("0");
  const [amount, setAmount] = useState("0");
  const [pointsAdded, setPointsAdded] = useState("0");
  const [saving, setSaving] = useState(false);

  const matchedMember =
    phone.length === 10
      ? members.find((m) => m.phone === phone) ?? null
      : null;

  const handlePhoneChange = (raw: string) => {
    const clean = raw.replace(/\D/g, "");
    setPhone(clean);
    if (clean.length === 10) {
      const found = members.find((m) => m.phone === clean);
      if (found) {
        setName(found.name);
        setVillage(found.village);
        setRole(found.role);
        if (found.role === "painter") {
          setPurchaseType("paints");
          if (!itemSummary || itemSummary === "50 Cements") setItemSummary("Paint Buckets");
        } else {
          setPurchaseType("cement");
          if (!itemSummary || itemSummary === "Paint Buckets") setItemSummary("50 Cements");
        }
        appToast.info(
          lang === "en"
            ? `Auto-filled details for ${found.name}`
            : `${found.name} వివరాలు ఆటోమేటిక్‌గా ఫిల్ అయ్యాయి`,
        );
      }
    }
  };

  const previewAmount = Math.max(0, Number(amount) || 0);
  const effectiveRole = matchedMember?.role ?? role;
  const previewCommission =
    effectiveRole === "painter" && purchaseType === "paints"
      ? calculatePainterCommission(previewAmount)
      : 0;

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

  const handleRecordPurchase = async (sendWhatsApp: boolean) => {
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      appToast.error("Enter a valid 10-digit mobile number");
      return;
    }

    const numBags = Math.max(0, Number(bags) || 0);
    const numAmount = Math.max(0, Number(amount) || 0);
    const numPoints = Math.max(0, Number(pointsAdded) || 0);

    setSaving(true);
    try {
      const updated = await recordCustomerPurchase({
        phone: cleanPhone,
        name,
        village,
        role: effectiveRole,
        purchaseType,
        date,
        itemSummary,
        bags: numBags,
        amount: numAmount,
        pointsAdded: numPoints,
      });
      appToast.success(
        `${updated.name} updated!`,
        effectiveRole === "painter" &&
          purchaseType === "paints" &&
          numAmount > 0
          ? `8% Commission added: ₹${calculatePainterCommission(numAmount).toLocaleString("en-IN")}`
          : undefined,
      );
      if (sendWhatsApp) {
        openMemberWhatsApp(
          updated,
          settings,
          numPoints,
          purchaseType === "cement" ? numBags : 0,
        );
      }
      setActiveSection(updated.role);
      setPhone("");
      setName("");
      setBags("0");
      setAmount("0");
      setPointsAdded("0");
      onRefresh();
    } catch {
      appToast.error("Failed to save purchase");
    } finally {
      setSaving(false);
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

      {/* 2. Record Store Purchase Form */}
      <div className="rounded-2xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-4 sm:p-5">
        <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <PlusCircle className="size-5 text-[#D97706]" />
          {t.admin.recordPurchaseTitle}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FormDropDown
            label={
              matchedMember
                ? `${t.admin.roleLabel} (Locked)`
                : t.admin.roleLabel
            }
            value={effectiveRole}
            disabled={Boolean(matchedMember)}
            onValueChange={(v) => {
              const nextRole = v as MemberRole;
              setRole(nextRole);
              if (nextRole === "painter") {
                setPurchaseType("paints");
                if (!itemSummary || itemSummary === "50 Cements") setItemSummary("Paint Buckets");
              } else {
                setPurchaseType("cement");
                if (!itemSummary || itemSummary === "Paint Buckets") setItemSummary("50 Cements");
              }
            }}
            options={[
              { label: t.customer.roleMason, value: "mason" },
              { label: t.customer.rolePainter, value: "painter" },
              { label: t.customer.roleCustomer, value: "customer" },
            ]}
          />
          <FormDropDown
            label={lang === "en" ? "Purchase Item Type" : "కొనుగోలు రకం"}
            value={purchaseType}
            onValueChange={(v) => {
              const nextType = v as "cement" | "paints" | "other";
              setPurchaseType(nextType);
              if (nextType === "paints" && (!itemSummary || itemSummary === "50 Cements")) {
                setItemSummary("Paint Buckets");
              } else if (nextType === "cement" && (!itemSummary || itemSummary === "Paint Buckets")) {
                setItemSummary("50 Cements");
              }
            }}
            options={[
              {
                label:
                  lang === "en"
                    ? "Cement Bags (Adds to 500-Bag Progress)"
                    : "సిమెంట్ బస్తాలు (500 బస్తాల ప్రోగ్రెస్‌కు జమ)",
                value: "cement",
              },
              {
                label:
                  lang === "en"
                    ? "Paints (8% Painter Commission Only)"
                    : "పెయింట్స్ (8% పెయింటర్ కమిషన్ మాత్రమే)",
                value: "paints",
              },
              {
                label:
                  lang === "en"
                    ? "Steel / Hardware (No Bag Progress)"
                    : "స్టీల్ / హార్డ్‌వేర్",
                value: "other",
              },
            ]}
          />
          <FormInput
            label={t.admin.phoneIdLabel}
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            placeholder="9848012345"
            helperText={
              phone.length === 10
                ? matchedMember
                  ? `✓ Existing ${matchedMember.role}: ${matchedMember.name} (${matchedMember.village})`
                  : lang === "en"
                    ? "New number — enter Name & Village to register"
                    : "కొత్త నంబర్ — పేరు & గ్రామం ఎంటర్ చేయండి"
                : undefined
            }
          />
          <FormInput
            label={t.admin.nameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Sidhu"
          />
          <FormInput
            label={t.admin.villageLabel}
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="Chandur"
          />
          <FormInput
            label={t.admin.dateLabel}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <FormInput
            label={t.admin.itemDetailsLabel}
            value={itemSummary}
            onChange={(e) => setItemSummary(e.target.value)}
            placeholder="e.g., 50 Cements / Paint Buckets"
          />
          {purchaseType === "cement" && (
            <FormInput
              label={t.admin.bagsLabel}
              type="number"
              min={0}
              value={bags}
              onChange={(e) => setBags(e.target.value)}
            />
          )}
          <FormInput
            label={t.admin.amountLabel}
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <FormInput
            label={t.admin.pointsLabel}
            type="number"
            min={0}
            value={pointsAdded}
            onChange={(e) => setPointsAdded(e.target.value)}
          />
        </div>

        {effectiveRole === "painter" &&
          purchaseType === "paints" &&
          previewAmount > 0 && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#F9A8D4] bg-[#FDF2F8] px-3.5 py-2 text-xs font-extrabold text-[#9D174D]">
            <Paintbrush className="size-4" />
            {t.admin.painterCommissionHint(previewCommission)}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="default"
            disabled={saving}
            onClick={() => handleRecordPurchase(false)}
          >
            <CheckCircle2 className="size-4" />
            {t.admin.saveOnlyBtn}
          </Button>
          <Button
            variant="success"
            disabled={saving}
            onClick={() => handleRecordPurchase(true)}
          >
            <MessageCircle className="size-4" />
            {t.admin.saveWhatsappBtn}
          </Button>
        </div>
      </div>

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
                          Pending:{" "}
                          <strong>
                            ₹{pendingComm.toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div>
                          Paid:{" "}
                          <strong>
                            ₹{m.commissionPaid.toLocaleString("en-IN")}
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
                        setPhone(m.phone);
                        setName(m.name);
                        setVillage(m.village);
                        setRole(m.role);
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
                      <TableHead>{t.customer.colBags}</TableHead>
                      <TableHead>{t.customer.colAmount}</TableHead>
                      {selectedMember.role === "painter" && (
                        <TableHead>{t.customer.colCommission}</TableHead>
                      )}
                      <TableHead>{t.customer.colPoints}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedSelectedTx.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDateWithTime(tx.date, tx.createdAt)}
                        </TableCell>
                        <TableCell>{tx.itemSummary}</TableCell>
                        <TableCell>{tx.bags}</TableCell>
                        <TableCell>
                          ₹{tx.amount.toLocaleString("en-IN")}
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
                      </TableRow>
                    ))}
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
    </div>
  );
};
