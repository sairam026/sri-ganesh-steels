import React, { useState } from "react";
import { Save, Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { useLanguage } from "@/core/context/LanguageContext";
import { saveSiteSettings } from "@/core/services/shopService";
import type { SiteSettings } from "@/shared/types/loyalty";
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
  const { t } = useLanguage();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 300, 0.78);
      setForm((prev) => ({ ...prev, logoUrl: dataUrl }));
      appToast.success("Logo uploaded — click Save to apply");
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
      appToast.success("Gallery photo added — click Save to apply");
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
      appToast.success("Shop details updated!");
    } catch {
      appToast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-2xl border border-[#CBD5E1] bg-white p-5"
    >
      <h3 className="text-base font-extrabold text-[#0F294A]">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0F294A]">
            {t.admin.logoUploadLabel}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0F294A]">
            {t.admin.galleryUploadLabel}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleGalleryUpload}
            className="text-xs"
          />
        </div>
      </div>

      {form.galleryUrls.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#64748B]">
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
      )}

      <Button type="submit" variant="gold" disabled={saving}>
        <Save className="size-4" />
        {saving ? t.common.saving : t.admin.saveSettingsBtn}
      </Button>
    </form>
  );
};
