import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Hammer,
  History,
  IndianRupee,
  Landmark,
  MapPin,
  MessageCircle,
  Paintbrush,
  Phone,
  Trash2,
  User,
  Wallet,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import {
  PaginationBar,
  paginateItems,
} from "@/shared/components/ui/pagination";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  deleteMember,
  fetchMemberByPhone,
  giveMemberReward,
  settlePainterCommission,
  type MemberTransactionRow,
} from "@/core/services/shopService";
import {
  BAGS_FOR_REWARD,
  formatLocalYMD,
  getMemberLevel,
  STAMPS_FOR_REWARD,
  type Member,
  type MemberRole,
  type PurchaseTransaction,
  type RewardRedemption,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { openMemberWhatsApp } from "@/shared/utils/helpers/whatsapp";
import { appToast } from "@/shared/utils/helpers/appToast";
import { MemberHistoryModals } from "@/features/admin/components/MemberHistoryModals";

interface AdminHomeTabProps {
  transactions: MemberTransactionRow[];
  members: Member[];
  settings: SiteSettings;
  onRefresh: () => void;
}

interface TodayMemberSale {
  member: Member;
  todayAmount: number;
  todayPaid: number;
  todayDue: number;
  todayBags: number;
  todayComm: number;
  todayBills: number;
  latestCreatedAt: number;
}

function getTxLocalYMD(tx: MemberTransactionRow): string {
  if (typeof tx.createdAt === "number" && tx.createdAt > 0) {
    return formatLocalYMD(new Date(tx.createdAt));
  }
  return tx.date;
}

export const AdminHomeTab: React.FC<AdminHomeTabProps> = ({
  transactions,
  members,
  settings,
  onRefresh,
}) => {
  const { t, lang } = useLanguage();
  const [roleFilter, setRoleFilter] = useState<"all" | MemberRole>("all");
  const [page, setPage] = useState(1);

  // History + Edit Bill Modal State
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedTx, setSelectedTx] = useState<PurchaseTransaction[]>([]);
  const [selectedRedemptions, setSelectedRedemptions] = useState<
    RewardRedemption[]
  >([]);

  const { stats, todayMemberSales } = useMemo(() => {
    const todayStr = formatLocalYMD(new Date());
    const memberMap = new Map<string, Member>(members.map((m) => [m.phone, m]));
    const grouped = new Map<string, TodayMemberSale>();

    let todayRevenue = 0;
    let todayPaid = 0;
    let todayDue = 0;
    let lifetimeRevenue = 0;

    for (const tx of transactions) {
      const amount = tx.amount ?? 0;
      const txDue = Math.max(0, tx.dueAmount ?? 0);
      const txPaid = Math.max(
        0,
        tx.paidAmount ?? Math.max(0, amount - txDue),
      );
      const day = getTxLocalYMD(tx);

      lifetimeRevenue += amount;
      if (day === todayStr) {
        todayRevenue += amount;
        todayPaid += txPaid;
        todayDue += txDue;

        const existing = grouped.get(tx.memberPhone);
        const m = memberMap.get(tx.memberPhone);
        if (m) {
          const createdMs = Number(tx.createdAt ?? 0);
          if (existing) {
            existing.todayAmount += amount;
            existing.todayPaid += txPaid;
            existing.todayDue += txDue;
            existing.todayBags += tx.bags ?? 0;
            existing.todayComm += tx.commissionEarned ?? 0;
            existing.todayBills += 1;
            existing.latestCreatedAt = Math.max(
              existing.latestCreatedAt,
              createdMs,
            );
          } else {
            grouped.set(tx.memberPhone, {
              member: m,
              todayAmount: amount,
              todayPaid: txPaid,
              todayDue: txDue,
              todayBags: tx.bags ?? 0,
              todayComm: tx.commissionEarned ?? 0,
              todayBills: 1,
              latestCreatedAt: createdMs,
            });
          }
        }
      }
    }

    const sortedToday = Array.from(grouped.values()).sort(
      (a, b) => b.latestCreatedAt - a.latestCreatedAt,
    );

    return {
      stats: { todayRevenue, todayPaid, todayDue, lifetimeRevenue },
      todayMemberSales: sortedToday,
    };
  }, [transactions, members]);

  const visibleSales =
    roleFilter === "all"
      ? todayMemberSales
      : todayMemberSales.filter((s) => s.member.role === roleFilter);

  const { pagedItems, totalPages, safePage } = paginateItems(
    visibleSales,
    page,
    9,
  );

  const openMemberHistory = async (targetPhone: string) => {
    try {
      const res = await fetchMemberByPhone(targetPhone);
      if (!res.member) {
        appToast.error(`No record found for ${targetPhone}`);
        return;
      }
      setSelectedMember(res.member);
      setSelectedTx(res.transactions);
      setSelectedRedemptions(res.redemptions);
      setHistoryOpen(true);
    } catch {
      appToast.error("Failed to fetch purchase history");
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
        `Commission ₹${pending.toLocaleString("en-IN")} marked as paid!`,
      );
      onRefresh();
    } catch {
      appToast.error("Failed to update commission payment");
    }
  };

  const handleGiveReward = async (m: Member) => {
    if (
      !confirm(
        `Confirm giving reward to ${m.name} for completing ${BAGS_FOR_REWARD} cement bags?`,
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

  const cards = [
    {
      title: lang === "en" ? "Today Revenue" : "ఈరోజు ఆదాయం",
      value: stats.todayRevenue,
      icon: IndianRupee,
      gradient:
        "bg-gradient-to-br from-[#0F294A] via-[#1E3A8A] to-[#091C34] border-[#3B82F6]/40",
      iconBg: "bg-white/15 text-[#FBBF24]",
    },
    {
      title: lang === "en" ? "Paid (Today)" : "చెల్లించినది (ఈరోజు)",
      value: stats.todayPaid,
      icon: Wallet,
      gradient:
        "bg-gradient-to-br from-[#059669] via-[#047857] to-[#065F46] border-[#34D399]/40",
      iconBg: "bg-white/15 text-white",
    },
    {
      title: lang === "en" ? "Due (Today)" : "బాకీ (ఈరోజు)",
      value: stats.todayDue,
      icon: AlertCircle,
      gradient:
        "bg-gradient-to-br from-[#DC2626] via-[#B91C1C] to-[#991B1B] border-[#F87171]/50",
      iconBg: "bg-white/15 text-white",
    },
    {
      title: lang === "en" ? "Lifetime" : "లైఫ్‌టైమ్ (మొత్తం)",
      value: stats.lifetimeRevenue,
      icon: Landmark,
      gradient:
        "bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] border-[#A78BFA]/40",
      iconBg: "bg-white/15 text-white",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className={`rounded-2xl border p-5 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 ${card.gradient}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold tracking-wide text-white/85 uppercase">
                  {card.title}
                </span>
                <div
                  className={`flex size-9 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
              <strong className="mt-3 block text-2xl font-black tracking-tight text-white">
                ₹{card.value.toLocaleString("en-IN")}
              </strong>
            </div>
          );
        })}
      </div>

      {/* Today's Sales Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-3 shadow-sm">
          <h3 className="text-sm font-extrabold text-[#0F294A] sm:text-base">
            {lang === "en"
              ? `Today's Sales (${todayMemberSales.length})`
              : `ఈరోజు అమ్మకాలు (${todayMemberSales.length})`}
          </h3>

          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={roleFilter === "all" ? "default" : "ghost"}
              onClick={() => {
                setRoleFilter("all");
                setPage(1);
              }}
            >
              {lang === "en" ? "All" : "అన్నీ"} ({todayMemberSales.length})
            </Button>
            <Button
              size="sm"
              variant={roleFilter === "mason" ? "default" : "ghost"}
              onClick={() => {
                setRoleFilter("mason");
                setPage(1);
              }}
            >
              <Hammer className="size-3.5" />
              {t.admin.sectionMasons} (
              {todayMemberSales.filter((s) => s.member.role === "mason").length})
            </Button>
            <Button
              size="sm"
              variant={roleFilter === "painter" ? "default" : "ghost"}
              onClick={() => {
                setRoleFilter("painter");
                setPage(1);
              }}
            >
              <Paintbrush className="size-3.5" />
              {t.admin.sectionPainters} (
              {todayMemberSales.filter((s) => s.member.role === "painter").length}
              )
            </Button>
            <Button
              size="sm"
              variant={roleFilter === "customer" ? "default" : "ghost"}
              onClick={() => {
                setRoleFilter("customer");
                setPage(1);
              }}
            >
              <User className="size-3.5" />
              {t.admin.sectionCustomers} (
              {
                todayMemberSales.filter((s) => s.member.role === "customer")
                  .length
              }
              )
            </Button>
          </div>
        </div>

        {visibleSales.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-sm text-[#64748B]">
            {lang === "en"
              ? "No sales recorded today yet."
              : "ఈరోజు ఇంకా ఎటువంటి అమ్మకాలు నమోదు కాలేదు."}
          </div>
        ) : (
          <>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {pagedItems.map((item) => {
                const m = item.member;
                const eligible =
                  m.cycleBags >= BAGS_FOR_REWARD ||
                  m.stamps >= STAMPS_FOR_REWARD;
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
                            Today Bill:{" "}
                            <strong>
                              ₹{item.todayAmount.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div className="text-[#9D174D]">
                            Today 8% Comm:{" "}
                            <strong>
                              ₹{item.todayComm.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div className="text-[#059669]">
                            Today Paid:{" "}
                            <strong>
                              ₹{item.todayPaid.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div
                            className={
                              item.todayDue > 0
                                ? "text-[#DC2626]"
                                : "text-[#64748B]"
                            }
                          >
                            Today Due:{" "}
                            <strong>
                              ₹{item.todayDue.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div className="text-[#D97706]">
                            Pending Comm:{" "}
                            <strong>
                              ₹{pendingComm.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div>
                            Bills Today: <strong>{item.todayBills}</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F8FAFC] p-2.5 text-xs">
                          <div>
                            Today Bill:{" "}
                            <strong>
                              ₹{item.todayAmount.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div>
                            Today Bags: <strong>{item.todayBags}</strong>
                          </div>
                          <div className="text-[#059669]">
                            Today Paid:{" "}
                            <strong>
                              ₹{item.todayPaid.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div
                            className={
                              item.todayDue > 0
                                ? "text-[#DC2626]"
                                : "text-[#64748B]"
                            }
                          >
                            Today Due:{" "}
                            <strong>
                              ₹{item.todayDue.toLocaleString("en-IN")}
                            </strong>
                          </div>
                          <div>
                            Cycle Bags:{" "}
                            <strong>
                              {m.cycleBags} / {BAGS_FOR_REWARD}
                            </strong>
                          </div>
                          <div>
                            Bills Today: <strong>{item.todayBills}</strong>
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
                        variant="success"
                        onClick={() => openMemberWhatsApp(m, settings)}
                      >
                        <MessageCircle className="size-3.5" />
                        WhatsApp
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
              page={safePage}
              totalPages={totalPages}
              totalItems={visibleSales.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <MemberHistoryModals
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        member={selectedMember}
        transactions={selectedTx}
        redemptions={selectedRedemptions}
        onUpdated={(updated) => {
          setSelectedMember(updated.member);
          setSelectedTx(updated.transactions);
          setSelectedRedemptions(updated.redemptions);
        }}
        onRefreshAll={onRefresh}
      />
    </div>
  );
};
