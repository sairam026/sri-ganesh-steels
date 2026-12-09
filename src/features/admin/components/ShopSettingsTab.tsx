import React, { useState } from "react";
import { ImagePlus, Save, Settings, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { useLanguage } from "@/core/context/LanguageContext";
import { saveSiteSettings } from "@/core/services/shopService";
import type { SiteSettings } from "@/shared/types/loyalty";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";
import { compressImageToDataUrl } from "@/shared/utils/helpers/imageCompress";
import { appToast } from "@/shared/utils/helpers/appToast";

interface ShopSettingsTabProps {
  settings: SiteSettings;
  onUpdated: (next: SiteSettings) => void;
}

export const ShopSettingsTab: React.FC<ShopSettingsTabProps> = ({
  settings,
  onUpdated,
}) => {
  const { t, lang } = useLanguage();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 300, 0.78);
      setForm((prev) => ({ ...prev, logoUrl: dataUrl }));
      appToast.success(
        lang === "en"
          ? "Logo uploaded — click Save to apply"
          : "లోగో అప్‌లోడ్ అయింది — సేవ్ నొక్కండి",
      );
    } catch {
      appToast.error("Logo upload failed");
    }
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.72);
      setForm((prev) => ({
        ...prev,
        galleryUrls: [...prev.galleryUrls, dataUrl].slice(0, 8),
      }));
      appToast.success(
        lang === "en"
          ? "Gallery photo added — click Save to apply"
          : "గ్యాలరీ ఫోటో జతచేయబడింది — సేవ్ నొక్కండి",
      );
    } catch {
      appToast.error("Photo upload failed");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(form);
      onUpdated(form);
      appToast.success(
        lang === "en" ? "Shop details updated!" : "షాప్ వివరాలు అప్‌డేట్ అయ్యాయి!",
      );
    } catch {
      appToast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-5 rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm"
    >
      <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
        <Settings className="size-4 text-[#F59E0B]" />
        {t.admin.settingsTitle}
      </h3>

      <div className="grid gap-3 sm:grid-cols-2">
        <FormInput
          label={t.admin.shopNameLabel}
          value={form.shopName}
          onChange={(e) => setForm({ ...form, shopName: e.target.value })}
        />
        <FormInput
          label={t.admin.proprietorLabel}
          value={form.proprietor}
          onChange={(e) => setForm({ ...form, proprietor: e.target.value })}
        />
        <FormInput
          label={t.admin.phoneLabel}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <FormInput
          label={t.admin.addressLabel}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
      </div>

      {/* Prominent Logo & Gallery Upload Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Shop Logo Upload */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#0F294A]">
            {t.admin.logoUploadLabel}
          </label>
          <div className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-[#0F294A]/35 bg-[#F8FAFC] p-4">
            <div className="size-16 shrink-0 overflow-hidden rounded-xl border-2 border-[#F59E0B] bg-white shadow-sm">
              <img
                src={form.logoUrl || SHOP_IMAGES.logo}
                alt="Shop logo preview"
                className="size-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#163B6B]">
                <Upload className="size-3.5" />
                {lang === "en" ? "Choose New Logo" : "కొత్త లోగో ఎంచుకోండి"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, logoUrl: "" }))}
                  className="inline-flex cursor-pointer items-center gap-1 text-left text-[11px] font-bold text-[#B91C1C] hover:underline"
                >
                  <X className="size-3" />
                  {lang === "en" ? "Reset to default logo" : "డిఫాల్ట్ లోగో ఉంచండి"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Gallery Photo Upload */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#0F294A]">
            {t.admin.galleryUploadLabel}
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#0F294A]/35 bg-[#F8FAFC] px-4 py-4 text-center transition-colors hover:border-[#F59E0B] hover:bg-[#FFFBEB]">
            <div className="flex size-9 items-center justify-center rounded-full bg-[#0F294A] text-[#FBBF24]">
              <ImagePlus className="size-4" />
            </div>
            <p className="text-xs font-extrabold text-[#0F294A]">
              {lang === "en"
                ? "Click to add a store gallery photo"
                : "గ్యాలరీ ఫోటో యాడ్ చేయడానికి ఇక్కడ క్లిక్ చేయండి"}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {form.galleryUrls.length} / 8 custom photos added
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleGalleryUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Gallery Thumbnails Preview */}
      {form.galleryUrls.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F294A]">
              {t.admin.galleryCount}: {form.galleryUrls.length}
            </span>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => setForm({ ...form, galleryUrls: [] })}
            >
              <Trash2 className="size-3.5" />
              {t.admin.clearGalleryBtn}
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {form.galleryUrls.map((url, idx) => (
              <div
                key={idx}
                className="group relative aspect-video overflow-hidden rounded-lg border border-[#CBD5E1] bg-white"
              >
                <img
                  src={url}
                  alt={`Gallery ${idx + 1}`}
                  className="size-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      galleryUrls: prev.galleryUrls.filter((_, i) => i !== idx),
                    }))
                  }
                  className="absolute top-1 right-1 cursor-pointer rounded-full bg-[#B91C1C] p-0.5 text-white opacity-90 hover:opacity-100"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button type="submit" variant="gold" disabled={saving}>
        <Save className="size-4" />
        {saving ? t.common.saving : t.admin.saveSettingsBtn}
      </Button>
    </form>
  );
};
