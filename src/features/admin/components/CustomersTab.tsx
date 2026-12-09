import React, { useState } from "react";
import { Award, MessageCircle, PlusCircle, Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  deleteMember,
  giveMemberReward,
  recordCustomerPurchase,
} from "@/core/services/shopService";
import {
  getMemberLevel,
  POINTS_GOAL,
  STAMPS_FOR_VOUCHER,
  type Member,
  type MemberRole,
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
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [village, setVillage] = useState("Chandur");
  const [role, setRole] = useState<MemberRole>("mason");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [itemSummary, setItemSummary] = useState("50 Cements");
  const [bags, setBags] = useState("0");
  const [amount, setAmount] = useState("0");
  const [pointsAdded, setPointsAdded] = useState("0");
  const [saving, setSaving] = useState(false);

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
        role,
        date,
        itemSummary,
        bags: numBags,
        amount: numAmount,
        pointsAdded: numPoints,
      });
      appToast.success(`${updated.name} updated!`);
      if (sendWhatsApp) {
        openMemberWhatsApp(updated, settings, numPoints, numBags);
      }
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

  const handleGiveReward = async (m: Member) => {
    if (
      !confirm(
        `Give ₹500 Gift Voucher / Mega Gift to ${m.name} and start next cycle?`,
      )
    ) {
      return;
    }
    try {
      await giveMemberReward(m.phone, "₹500 Gift Voucher / Mega Gift", 200);
      appToast.success(`Reward recorded for ${m.name}!`);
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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-4 sm:p-5">
        <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <PlusCircle className="size-5 text-[#D97706]" />
          {t.admin.recordPurchaseTitle}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FormDropDown
            label={t.admin.roleLabel}
            value={role}
            onValueChange={(v) => setRole(v as MemberRole)}
            options={[
              { label: t.customer.roleMason, value: "mason" },
              { label: t.customer.rolePainter, value: "painter" },
              { label: t.customer.roleCustomer, value: "customer" },
            ]}
          />
          <FormInput
            label={t.admin.phoneIdLabel}
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="9848012345"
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
            placeholder="e.g., 50 Cements"
          />
          <FormInput
            label={t.admin.bagsLabel}
            type="number"
            min={0}
            value={bags}
            onChange={(e) => setBags(e.target.value)}
          />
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

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="default"
            disabled={saving}
            onClick={() => handleRecordPurchase(false)}
          >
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

      <div>
        <h3 className="mb-3 text-base font-extrabold text-[#0F294A]">
          📋 {t.admin.membersTitle} ({members.length})
        </h3>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => {
            const eligible =
              m.points >= POINTS_GOAL || m.stamps >= STAMPS_FOR_VOUCHER;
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
                      <p className="text-xs text-[#64748B]">
                        📞 {m.phone} • 📍 {m.village}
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
                      {m.role}
                    </Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F8FAFC] p-2.5 text-xs">
                    <div>
                      Bags: <strong>{m.totalBags}</strong>
                    </div>
                    <div>
                      Stamps: <strong>{m.stamps} / 10</strong>
                    </div>
                    <div>
                      Points: <strong>{m.points} / 200</strong>
                    </div>
                    <div>
                      Total: <strong>₹{m.totalAmount.toLocaleString("en-IN")}</strong>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">
                      {lang === "en"
                        ? getMemberLevel(m.points).labelEn
                        : getMemberLevel(m.points).labelTe}
                    </Badge>
                    {eligible && (
                      <Badge variant="gold">{t.admin.giftEligibleBadge}</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-3">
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
      </div>
    </div>
  );
};
