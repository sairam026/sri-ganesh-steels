import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Hammer,
  MessageCircle,
  Package,
  Paintbrush,
  Pencil,
  Plus,
  PlusCircle,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { useLanguage } from "@/core/context/LanguageContext";
import { recordCustomerPurchase } from "@/core/services/shopService";
import {
  calculatePainterCommission,
  formatLocalYMD,
  type Member,
  type MemberRole,
  type PaymentMethod,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { openMemberWhatsApp } from "@/shared/utils/helpers/whatsapp";
import { appToast } from "@/shared/utils/helpers/appToast";

type BillCategory = "cement" | "steel" | "other";

interface BillLineItem {
  id: string;
  category: BillCategory;
  name: string;
  // Cement
  bags?: number;
  rate?: number;
  // Steel
  sampulu?: number;
  weightKg?: number;
  // Others / Paints
  qty?: number;
  unit?: string;
  isPaint?: boolean;
  total: number;
}

const DEFAULT_CEMENT_BRANDS = [
  "Kakatiya OPC",
  "Kakatiya PPC",
  "UltraTech Super",
  "UltraTech PPC",
  "Chettinad",
  "Others",
];

const DEFAULT_STEEL_SIZES = ["6mm", "8mm", "10mm", "12mm", "18mm"];

const DEFAULT_OTHER_ITEMS = [
  "Nails",
  "Binding Wire",
  "J-Bolts",
  "Paint Buckets",
];

interface MultiItemBillingFormProps {
  members: Member[];
  settings: SiteSettings;
  prefillMember?: { member: Member; seq: number } | null;
  onSaved: (updatedMember: Member) => void;
}

export const MultiItemBillingForm: React.FC<MultiItemBillingFormProps> = ({
  members,
  settings,
  prefillMember,
  onSaved,
}) => {
  const { t, lang } = useLanguage();

  // Customer Details
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [role, setRole] = useState<MemberRole>("mason");
  const [date, setDate] = useState(() => formatLocalYMD());

  // Category & Custom Options
  const [activeCat, setActiveCat] = useState<BillCategory>("cement");
  const [cementBrands, setCementBrands] = useState<string[]>(
    DEFAULT_CEMENT_BRANDS,
  );
  const [steelSizes, setSteelSizes] = useState<string[]>(DEFAULT_STEEL_SIZES);
  const [otherItems, setOtherItems] = useState<string[]>(DEFAULT_OTHER_ITEMS);

  // Inline "+ Add Brand / Size / Item"
  const [addingCustomFor, setAddingCustomFor] = useState<BillCategory | null>(
    null,
  );
  const [customOptionText, setCustomOptionText] = useState("");

  // Active Item Inputs
  const [selectedBrand, setSelectedBrand] = useState("Kakatiya PPC");
  const [cementBags, setCementBags] = useState("");
  const [cementRate, setCementRate] = useState("");

  const [selectedSize, setSelectedSize] = useState("10mm");
  const [steelSampulu, setSteelSampulu] = useState("");
  const [steelWeight, setSteelWeight] = useState("");
  const [steelRate, setSteelRate] = useState("");

  const [selectedOther, setSelectedOther] = useState("Nails");
  const [otherQty, setOtherQty] = useState("");
  const [otherUnit, setOtherUnit] = useState("kg");
  const [otherRate, setOtherRate] = useState("");
  const [otherIsPaint, setOtherIsPaint] = useState(false);

  // Bill Items & Editing State
  const [billItems, setBillItems] = useState<BillLineItem[]>([]);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Payment & Points
  const [paidAmount, setPaidAmount] = useState("0");
  const [paidManuallyEdited, setPaidManuallyEdited] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [pointsAdded, setPointsAdded] = useState("0");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!prefillMember) return;
    const m = prefillMember.member;
    setPhone(m.phone);
    setName(m.name);
    setVillage(m.village);
    setRole(m.role);
    if (m.role === "painter") {
      setActiveCat("other");
      setSelectedOther("Paint Buckets");
      setOtherIsPaint(true);
      setOtherUnit("litre");
    }
  }, [prefillMember]);

  const matchedMember =
    phone.length === 10
      ? members.find((m) => m.phone === phone) ?? null
      : null;
  const effectiveRole = matchedMember?.role ?? role;

  const totalBillAmount = useMemo(
    () => billItems.reduce((sum, item) => sum + item.total, 0),
    [billItems],
  );
  const totalCementBags = useMemo(
    () =>
      billItems.reduce(
        (sum, item) => sum + (item.category === "cement" ? item.bags ?? 0 : 0),
        0,
      ),
    [billItems],
  );
  const totalPaintAmount = useMemo(
    () =>
      billItems.reduce(
        (sum, item) => sum + (item.isPaint ? item.total : 0),
        0,
      ),
    [billItems],
  );

  const effectivePaid = paidManuallyEdited
    ? Math.min(totalBillAmount, Math.max(0, Number(paidAmount) || 0))
    : totalBillAmount;
  const dueAmount = Math.max(0, totalBillAmount - effectivePaid);
  const previewCommission =
    effectiveRole === "painter" && totalPaintAmount > 0
      ? calculatePainterCommission(totalPaintAmount)
      : 0;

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
          setActiveCat("other");
          setSelectedOther("Paint Buckets");
          setOtherIsPaint(true);
          setOtherUnit("litre");
        }
        appToast.info(
          lang === "en"
            ? `Auto-filled details for ${found.name}`
            : `${found.name} వివరాలు ఆటోమేటిక్‌గా ఫిల్ అయ్యాయి`,
        );
      }
    }
  };

  const resetAll = () => {
    setPhone("");
    setName("");
    setVillage("");
    setBillItems([]);
    setEditingItemId(null);
    setCementBags("");
    setCementRate("");
    setSteelSampulu("");
    setSteelWeight("");
    setSteelRate("");
    setOtherQty("");
    setOtherRate("");
    setPaidAmount("0");
    setPaidManuallyEdited(false);
    setPaymentMethod("Cash");
    setPointsAdded("0");
  };

  const handleAddCustomOption = () => {
    const val = customOptionText.trim();
    if (!val || !addingCustomFor) return;
    if (addingCustomFor === "cement") {
      if (!cementBrands.includes(val)) setCementBrands((p) => [...p, val]);
      setSelectedBrand(val);
    } else if (addingCustomFor === "steel") {
      if (!steelSizes.includes(val)) setSteelSizes((p) => [...p, val]);
      setSelectedSize(val);
    } else {
      if (!otherItems.includes(val)) setOtherItems((p) => [...p, val]);
      setSelectedOther(val);
      setOtherIsPaint(val.toLowerCase().includes("paint"));
    }
    setCustomOptionText("");
    setAddingCustomFor(null);
  };

  const handleAddOrUpdateLineItem = () => {
    let nextItem: BillLineItem | null = null;

    if (activeCat === "cement") {
      const bagsNum = Math.max(0, Number(cementBags) || 0);
      const rateNum = Math.max(0, Number(cementRate) || 0);
      if (bagsNum <= 0) {
        appToast.error(
          lang === "en"
            ? "Enter number of cement bags"
            : "సిమెంట్ బస్తాల సంఖ్య ఎంటర్ చేయండి",
        );
        return;
      }
      nextItem = {
        id: editingItemId ?? `c-${Date.now()}`,
        category: "cement",
        name: selectedBrand,
        bags: bagsNum,
        rate: rateNum,
        total: Math.round(bagsNum * rateNum),
      };
      setCementBags("");
      setCementRate("");
    } else if (activeCat === "steel") {
      const sampuluNum = Math.max(0, Number(steelSampulu) || 0);
      const weightNum = Math.max(0, Number(steelWeight) || 0);
      const rateNum = Math.max(0, Number(steelRate) || 0);
      if (weightNum <= 0 || rateNum <= 0) {
        appToast.error(
          lang === "en"
            ? "Enter steel weight (kg) and rate (₹/kg)"
            : "స్టీల్ బరువు (kg) మరియు రేటు (₹/kg) ఎంటర్ చేయండి",
        );
        return;
      }
      nextItem = {
        id: editingItemId ?? `s-${Date.now()}`,
        category: "steel",
        name: `${selectedSize} Steel`,
        sampulu: sampuluNum,
        weightKg: weightNum,
        rate: rateNum,
        total: Math.round(weightNum * rateNum),
      };
      setSteelSampulu("");
      setSteelWeight("");
      setSteelRate("");
    } else {
      const qtyNum = Math.max(0, Number(otherQty) || 0);
      const rateNum = Math.max(0, Number(otherRate) || 0);
      if (qtyNum <= 0 || rateNum <= 0) {
        appToast.error(
          lang === "en"
            ? "Enter quantity and rate"
            : "పరిమాణం మరియు రేటు ఎంటర్ చేయండి",
        );
        return;
      }
      nextItem = {
        id: editingItemId ?? `o-${Date.now()}`,
        category: "other",
        name: selectedOther,
        qty: qtyNum,
        unit: otherUnit.trim() || "pcs",
        rate: rateNum,
        isPaint: otherIsPaint,
        total: Math.round(qtyNum * rateNum),
      };
      setOtherQty("");
      setOtherRate("");
    }

    if (!nextItem) return;
    setBillItems((prev) =>
      editingItemId
        ? prev.map((it) => (it.id === editingItemId ? nextItem! : it))
        : [...prev, nextItem!],
    );
    setEditingItemId(null);
  };

  const handleEditLineItem = (item: BillLineItem) => {
    setEditingItemId(item.id);
    setActiveCat(item.category);
    if (item.category === "cement") {
      setSelectedBrand(item.name);
      setCementBags(String(item.bags ?? ""));
      setCementRate(String(item.rate ?? ""));
    } else if (item.category === "steel") {
      setSelectedSize(item.name.replace(/ Steel$/, ""));
      setSteelSampulu(String(item.sampulu ?? ""));
      setSteelWeight(String(item.weightKg ?? ""));
      setSteelRate(String(item.rate ?? ""));
    } else {
      setSelectedOther(item.name);
      setOtherQty(String(item.qty ?? ""));
      setOtherUnit(item.unit ?? "kg");
      setOtherRate(String(item.rate ?? ""));
      setOtherIsPaint(Boolean(item.isPaint));
    }
  };

  const handleRemoveLineItem = (id: string) => {
    setBillItems((prev) => prev.filter((it) => it.id !== id));
    if (editingItemId === id) setEditingItemId(null);
  };

  const formatLineDetail = (item: BillLineItem): string => {
    if (item.category === "cement") {
      return `${item.bags} Bags × ₹${(item.rate ?? 0).toLocaleString("en-IN")} = ₹${item.total.toLocaleString("en-IN")}`;
    }
    if (item.category === "steel") {
      return `${item.sampulu ?? 0} Sampulu | Weight: ${item.weightKg} kg | Rate: ₹${item.rate}/kg → ₹${item.total.toLocaleString("en-IN")}`;
    }
    return `${item.qty} ${item.unit} × ₹${(item.rate ?? 0).toLocaleString("en-IN")}/${item.unit} = ₹${item.total.toLocaleString("en-IN")}`;
  };

  const handleSaveBill = async (sendWhatsApp: boolean) => {
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      appToast.error(
        lang === "en"
          ? "Enter a valid 10-digit mobile number"
          : "సరైన 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి",
      );
      return;
    }
    if (billItems.length === 0) {
      appToast.error(
        lang === "en"
          ? "Please add at least one item to the bill"
          : "దయచేసి కనీసం ఒక ఐటమ్ బిల్‌లో జోడించండి",
      );
      return;
    }

    const itemSummary = billItems
      .map((it) => {
        if (it.category === "cement") return `${it.name} (${it.bags} Bags)`;
        if (it.category === "steel")
          return `${it.name} (${it.sampulu ?? 0} Sampulu, ${it.weightKg} kg)`;
        return `${it.name} (${it.qty} ${it.unit})`;
      })
      .join(", ");

    const otherNames = billItems
      .filter((it) => it.category === "other" && !it.isPaint)
      .map((it) => it.name)
      .join(", ");

    const numPoints = Math.max(0, Number(pointsAdded) || 0);

    setSaving(true);
    try {
      const updated = await recordCustomerPurchase({
        phone: cleanPhone,
        name,
        village,
        role: effectiveRole,
        purchaseType:
          totalCementBags > 0
            ? "cement"
            : totalPaintAmount > 0
              ? "paints"
              : "other",
        date,
        itemSummary,
        otherItemName: otherNames || undefined,
        bags: totalCementBags,
        amount: totalBillAmount,
        paintAmount: totalPaintAmount,
        paidAmount: effectivePaid,
        paymentMethod,
        pointsAdded: numPoints,
      });

      appToast.success(
        `${updated.name} — Bill Saved (₹${totalBillAmount.toLocaleString("en-IN")})`,
        previewCommission > 0
          ? `8% Commission added: ₹${previewCommission.toLocaleString("en-IN")}`
          : undefined,
      );

      if (sendWhatsApp) {
        if (updated.role === "mason") {
          openMemberWhatsApp(updated, settings, numPoints, totalCementBags);
        } else {
          const itemLines = billItems
            .map((it) => `• ${it.name}: ${formatLineDetail(it)}`)
            .join("\n");
          const msg =
            `🙏 నమస్కారం *${updated.name}* గారు,\n` +
            `*శ్రీ గణేష్ స్టీల్స్ అండ్ సిమెంట్* (చండూరు) నుండి మీ బిల్ వివరాలు:\n\n` +
            `${itemLines}\n\n` +
            `💰 మొత్తం బిల్: *₹${totalBillAmount.toLocaleString("en-IN")}*\n` +
            `✅ చెల్లించినది (${paymentMethod}): *₹${effectivePaid.toLocaleString("en-IN")}*\n` +
            (dueAmount > 0
              ? `⏳ బాకీ: *₹${dueAmount.toLocaleString("en-IN")}*\n`
              : "") +
            `\n🌐 Website: https://sri-ganesh-steels.web.app\n📞 ${settings.phone}`;
          window.open(
            `https://wa.me/91${updated.phone}?text=${encodeURIComponent(msg)}`,
            "_blank",
          );
        }
      }

      resetAll();
      onSaved(updated);
    } catch {
      appToast.error("Failed to save bill");
    } finally {
      setSaving(false);
    }
  };

  const cementLinePreview =
    (Number(cementBags) || 0) * (Number(cementRate) || 0);
  const steelLinePreview =
    (Number(steelWeight) || 0) * (Number(steelRate) || 0);
  const otherLinePreview = (Number(otherQty) || 0) * (Number(otherRate) || 0);

  return (
    <div className="space-y-4 rounded-2xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-4 sm:p-5">
      {/* Header + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
          <PlusCircle className="size-5 text-[#D97706]" />
          {t.admin.recordPurchaseTitle}
        </h3>
        <Button type="button" size="sm" variant="outline" onClick={resetAll}>
          <RotateCcw className="size-3.5" />
          {lang === "en" ? "Reset" : "రీసెట్"}
        </Button>
      </div>

      {/* Customer Details Row */}
      <div className="grid gap-3 rounded-xl border border-[#FDE68A] bg-white p-3 sm:grid-cols-2 lg:grid-cols-5">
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
                ? `✓ ${matchedMember.role}: ${matchedMember.name}`
                : lang === "en"
                  ? "New customer"
                  : "కొత్త కస్టమర్"
              : undefined
          }
        />
        <FormInput
          label={t.admin.nameLabel}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Ramesh Kumar"
        />
        <FormInput
          label={t.admin.villageLabel}
          value={village}
          onChange={(e) => setVillage(e.target.value)}
          placeholder="Chandur"
        />
        <FormDropDown
          label={
            matchedMember ? `${t.admin.roleLabel} (Locked)` : t.admin.roleLabel
          }
          value={effectiveRole}
          disabled={Boolean(matchedMember)}
          onValueChange={(v) => setRole(v as MemberRole)}
          options={[
            { label: t.customer.roleMason, value: "mason" },
            { label: t.customer.rolePainter, value: "painter" },
            { label: t.customer.roleCustomer, value: "customer" },
          ]}
        />
        <FormInput
          label={t.admin.dateLabel}
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {/* Category Switcher Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#CBD5E1] bg-white p-2">
        <Button
          type="button"
          size="sm"
          variant={activeCat === "cement" ? "default" : "ghost"}
          onClick={() => {
            setActiveCat("cement");
            setEditingItemId(null);
          }}
        >
          <Package className="size-4" />
          {lang === "en" ? "Cement (సిమెంట్)" : "సిమెంట్ (Cement)"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeCat === "steel" ? "default" : "ghost"}
          onClick={() => {
            setActiveCat("steel");
            setEditingItemId(null);
          }}
        >
          <Hammer className="size-4" />
          {lang === "en" ? "Steel (స్టీల్)" : "స్టీల్ (Steel)"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeCat === "other" ? "default" : "ghost"}
          onClick={() => {
            setActiveCat("other");
            setEditingItemId(null);
          }}
        >
          <Paintbrush className="size-4" />
          {lang === "en"
            ? "Others / Paints (ఇతరాలు)"
            : "ఇతర వస్తువులు / పెయింట్స్"}
        </Button>
      </div>

      {/* Active Category Builder Card */}
      <div className="space-y-3 rounded-xl border border-[#CBD5E1] bg-white p-4">
        {activeCat === "cement" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {cementBrands.map((brand) => (
                <Button
                  key={brand}
                  type="button"
                  size="sm"
                  variant={selectedBrand === brand ? "default" : "outline"}
                  onClick={() => setSelectedBrand(brand)}
                >
                  {brand}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant="gold"
                onClick={() => setAddingCustomFor("cement")}
              >
                <Plus className="size-3.5" /> Add Brand
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <FormInput
                label={t.admin.bagsLabel}
                type="number"
                min={0}
                value={cementBags}
                onChange={(e) => setCementBags(e.target.value)}
                placeholder="e.g., 50"
              />
              <FormInput
                label={lang === "en" ? "Rate / Bag (₹)" : "బస్తా రేటు (₹)"}
                type="number"
                min={0}
                value={cementRate}
                onChange={(e) => setCementRate(e.target.value)}
                placeholder="e.g., 420"
              />
              <div className="flex flex-col justify-end">
                <Button
                  type="button"
                  variant="paintBlue"
                  onClick={handleAddOrUpdateLineItem}
                >
                  <Plus className="size-4" />
                  {editingItemId
                    ? "Update Cement Item"
                    : `Add ${selectedBrand} (₹${cementLinePreview.toLocaleString("en-IN")})`}
                </Button>
              </div>
            </div>
          </>
        )}

        {activeCat === "steel" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {steelSizes.map((sz) => (
                <Button
                  key={sz}
                  type="button"
                  size="sm"
                  variant={selectedSize === sz ? "default" : "outline"}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant="gold"
                onClick={() => setAddingCustomFor("steel")}
              >
                <Plus className="size-3.5" /> Add Size
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <FormInput
                label={lang === "en" ? "Sampulu / Bundles" : "సంపులు"}
                type="number"
                min={0}
                value={steelSampulu}
                onChange={(e) => setSteelSampulu(e.target.value)}
                placeholder="e.g., 5"
              />
              <FormInput
                label={lang === "en" ? "Weight (kg)" : "బరువు (kg)"}
                type="number"
                min={0}
                value={steelWeight}
                onChange={(e) => setSteelWeight(e.target.value)}
                placeholder="e.g., 13"
              />
              <FormInput
                label={lang === "en" ? "Rate (₹/kg)" : "రేటు (₹/kg)"}
                type="number"
                min={0}
                value={steelRate}
                onChange={(e) => setSteelRate(e.target.value)}
                placeholder="e.g., 68"
              />
              <div className="flex flex-col justify-end">
                <Button
                  type="button"
                  variant="paintBlue"
                  onClick={handleAddOrUpdateLineItem}
                >
                  <Plus className="size-4" />
                  {editingItemId
                    ? "Update Steel Item"
                    : `Add ${selectedSize} (₹${steelLinePreview.toLocaleString("en-IN")})`}
                </Button>
              </div>
            </div>
          </>
        )}

        {activeCat === "other" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {otherItems.map((it) => (
                <Button
                  key={it}
                  type="button"
                  size="sm"
                  variant={selectedOther === it ? "default" : "outline"}
                  onClick={() => {
                    setSelectedOther(it);
                    const isP = it.toLowerCase().includes("paint");
                    setOtherIsPaint(isP);
                    if (isP) setOtherUnit("litre");
                  }}
                >
                  {it}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant="gold"
                onClick={() => setAddingCustomFor("other")}
              >
                <Plus className="size-3.5" /> Add Item
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <FormInput
                label={lang === "en" ? "Qty / Weight" : "పరిమాణం / బరువు"}
                type="number"
                min={0}
                value={otherQty}
                onChange={(e) => setOtherQty(e.target.value)}
                placeholder="e.g., 10"
              />
              <FormInput
                label={lang === "en" ? "Unit" : "యూనిట్"}
                value={otherUnit}
                onChange={(e) => setOtherUnit(e.target.value)}
                placeholder="kg / pcs / litre"
              />
              <FormInput
                label={lang === "en" ? "Rate (₹)" : "రేటు (₹)"}
                type="number"
                min={0}
                value={otherRate}
                onChange={(e) => setOtherRate(e.target.value)}
                placeholder="e.g., 100"
              />
              <div className="flex flex-col justify-end">
                <Button
                  type="button"
                  variant="paintBlue"
                  onClick={handleAddOrUpdateLineItem}
                >
                  <Plus className="size-4" />
                  {editingItemId
                    ? "Update Item"
                    : `Add ${selectedOther} (₹${otherLinePreview.toLocaleString("en-IN")})`}
                </Button>
              </div>
            </div>
            {effectiveRole === "painter" && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#9D174D]">
                <input
                  type="checkbox"
                  checked={otherIsPaint}
                  onChange={(e) => setOtherIsPaint(e.target.checked)}
                  className="size-4 accent-[#DB2777]"
                />
                {lang === "en"
                  ? "Apply 8% Painter Commission to this item"
                  : "ఈ ఐటమ్‌కు 8% పెయింటర్ కమిషన్ జతచేయండి"}
              </label>
            )}
          </>
        )}

        {/* Inline Custom Brand / Size / Item Creator */}
        {addingCustomFor && (
          <div className="flex flex-wrap items-end gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3">
            <FormInput
              label={
                addingCustomFor === "cement"
                  ? "New Cement Brand"
                  : addingCustomFor === "steel"
                    ? "New Steel Size (e.g., 16mm)"
                    : "New Item Name"
              }
              value={customOptionText}
              onChange={(e) => setCustomOptionText(e.target.value)}
              placeholder="Enter name..."
            />
            <Button
              type="button"
              size="sm"
              variant="success"
              onClick={handleAddCustomOption}
            >
              Add
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setAddingCustomFor(null);
                setCustomOptionText("");
              }}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>

      {/* Added Bill Items List */}
      {billItems.length > 0 && (
        <div className="space-y-2 rounded-xl border border-[#CBD5E1] bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold tracking-wide text-[#0F294A] uppercase">
              {lang === "en"
                ? `Bill Items (${billItems.length})`
                : `బిల్ ఐటమ్స్ (${billItems.length})`}
            </h4>
            {totalCementBags > 0 && (
              <Badge variant="gold">{totalCementBags} Cement Bags</Badge>
            )}
          </div>
          <div className="space-y-2">
            {billItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#0F294A]">
                      {item.name}
                    </span>
                    <Badge variant="outline">{item.category}</Badge>
                  </div>
                  <p className="text-xs font-semibold text-[#475569]">
                    {formatLineDetail(item)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditLineItem(item)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemoveLineItem(item.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Totals + Paid + Due + Payment Method + Points */}
      <div className="grid gap-3 rounded-xl border border-[#CBD5E1] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3">
          <span className="text-xs font-bold text-[#64748B]">
            {lang === "en" ? "Total Amount (మొత్తం)" : "మొత్తం బిల్ (₹)"}
          </span>
          <strong className="mt-1 block text-xl font-black text-[#0F294A]">
            ₹{totalBillAmount.toLocaleString("en-IN")}
          </strong>
        </div>

        <FormInput
          label={lang === "en" ? "Paid Amount (₹)" : "చెల్లించినది (₹)"}
          type="number"
          min={0}
          max={totalBillAmount || undefined}
          value={paidManuallyEdited ? paidAmount : String(totalBillAmount)}
          onChange={(e) => {
            setPaidManuallyEdited(true);
            setPaidAmount(e.target.value);
          }}
        />

        <div
          className={`rounded-xl border p-3 ${
            dueAmount > 0
              ? "border-[#FCA5A5] bg-[#FEF2F2]"
              : "border-[#CBD5E1] bg-[#F8FAFC]"
          }`}
        >
          <span className="text-xs font-bold text-[#64748B]">
            {lang === "en" ? "Due Amount (బాకీ)" : "బాకీ (₹)"}
          </span>
          <strong
            className={`mt-1 block text-xl font-black ${
              dueAmount > 0 ? "text-[#DC2626]" : "text-[#059669]"
            }`}
          >
            ₹{dueAmount.toLocaleString("en-IN")}
          </strong>
        </div>

        <FormDropDown
          label={lang === "en" ? "Payment Method" : "చెల్లింపు విధానం"}
          value={paymentMethod}
          onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
          options={[
            { label: lang === "en" ? "Cash" : "నగదు (Cash)", value: "Cash" },
            { label: "UPI", value: "UPI" },
          ]}
        />

        <FormInput
          label={t.admin.pointsLabel}
          type="number"
          min={0}
          value={pointsAdded}
          onChange={(e) => setPointsAdded(e.target.value)}
        />
      </div>

      {previewCommission > 0 && (
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#F9A8D4] bg-[#FDF2F8] px-3.5 py-2 text-xs font-extrabold text-[#9D174D]">
          <Paintbrush className="size-4" />
          {t.admin.painterCommissionHint(previewCommission)}
        </div>
      )}

      {/* Save / Share Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="success"
          disabled={saving}
          onClick={() => handleSaveBill(true)}
        >
          <MessageCircle className="size-4" />
          {lang === "en"
            ? "Share / Print Bill (WhatsApp)"
            : "బిల్ సేవ్ & WhatsApp పంపండి"}
        </Button>
        <Button
          type="button"
          variant="default"
          disabled={saving}
          onClick={() => handleSaveBill(false)}
        >
          <CheckCircle2 className="size-4" />
          {lang === "en" ? "Save Bill / Next" : "బిల్ సేవ్ చేయండి / తదుపరి"}
        </Button>
      </div>
    </div>
  );
};
