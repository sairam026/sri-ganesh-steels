import React, { useState } from "react";
import { Edit3, ImagePlus, Plus, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { PrimaryModal } from "@/shared/components/widgets/Modal/PrimaryModal";
import {
  PaginationBar,
  paginateItems,
} from "@/shared/components/ui/pagination";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/core/services/shopService";
import type { Product, ProductCategory } from "@/shared/types/loyalty";
import { compressImageToDataUrl } from "@/shared/utils/helpers/imageCompress";
import { appToast } from "@/shared/utils/helpers/appToast";

interface ProductsTabProps {
  products: Product[];
  onRefresh: () => void;
}

interface ProductFormErrors {
  name?: string;
  unit?: string;
  price?: string;
  stock?: string;
}

const UNIT_PRESETS: Record<ProductCategory, string[]> = {
  cement: ["Bag", "50 Kg Bag"],
  paints: ["Litre", "1 Litre", "4 Litre", "10 Litre", "20 Litre Bucket"],
  steel: ["Kg", "Ton", "Piece / Rod"],
  hardware: ["Piece", "Box", "Roll", "Sq.ft"],
};

export const ProductsTab: React.FC<ProductsTabProps> = ({
  products,
  onRefresh,
}) => {
  const { t, lang } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("cement");
  const [brand, setBrand] = useState("");
  const [unit, setUnit] = useState("Bag");
  const [price, setPrice] = useState("0");
  const [stock, setStock] = useState("100");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const { pagedItems, totalPages, safePage } = paginateItems(products, page, 9);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setCategory("cement");
    setBrand("");
    setUnit("Bag");
    setPrice("0");
    setStock("100");
    setDescription("");
    setImageUrl("");
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setCategory(p.category);
    setBrand(p.brand);
    setUnit(p.unit);
    setPrice(String(p.price));
    setStock(String(p.stock));
    setDescription(p.description);
    setImageUrl(p.imageUrl ?? "");
    setErrors({});
    setModalOpen(true);
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      appToast.error(
        lang === "en"
          ? "Please select a valid image file (PNG, JPG, WEBP)"
          : "సరైన ఇమేజ్ ఫైల్ ఎంచుకోండి",
      );
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.72);
      setImageUrl(dataUrl);
      appToast.success(
        lang === "en" ? "Product photo ready!" : "ప్రొడక్ట్ ఫోటో జతచేయబడింది!",
      );
    } catch {
      appToast.error("Failed to attach photo");
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: ProductFormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name =
        lang === "en"
          ? "Product name must be at least 2 characters"
          : "ప్రొడక్ట్ పేరు కనీసం 2 అక్షరాలు ఉండాలి";
    }
    if (!unit.trim()) {
      nextErrors.unit =
        lang === "en"
          ? "Unit is required (e.g., Bag, Kg, Litre)"
          : "యూనిట్ తప్పనిసరి (ఉదా: Bag, Kg)";
    }
    const numPrice = Number(price);
    if (price.trim() === "" || Number.isNaN(numPrice) || numPrice < 0) {
      nextErrors.price =
        lang === "en"
          ? "Price must be 0 or greater"
          : "ధర 0 లేదా అంతకంటే ఎక్కువ ఉండాలి";
    }
    const numStock = Number(stock);
    if (stock.trim() === "" || Number.isNaN(numStock) || numStock < 0) {
      nextErrors.stock =
        lang === "en"
          ? "Stock must be 0 or greater"
          : "స్టాక్ 0 లేదా అంతకంటే ఎక్కువ ఉండాలి";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: name.trim(),
      category,
      brand: brand.trim(),
      unit: unit.trim() || "Bag",
      price: Math.max(0, Number(price) || 0),
      stock: Math.max(0, Number(stock) || 0),
      description: description.trim(),
      imageUrl,
    };

    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, payload);
        appToast.success(
          lang === "en" ? "Product updated" : "ప్రొడక్ట్ అప్‌డేట్ అయింది",
        );
      } else {
        await createProduct(payload);
        appToast.success(
          lang === "en" ? "Product added" : "కొత్త ప్రొడక్ట్ యాడ్ అయింది",
        );
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      console.error("Save product error:", err);
      const msg = err instanceof Error ? err.message : "Failed to save product";
      appToast.error("Failed to save product", msg);
    } finally {
      setSaving(false);
    }
  };

  const quickSetStock = async (p: Product, nextStock: number) => {
    try {
      await updateProduct(p.id, { stock: Math.max(0, nextStock) });
      appToast.success(
        nextStock === 0
          ? `${p.name}: Set to No Stock`
          : `${p.name}: Stock updated to ${nextStock}`,
      );
      onRefresh();
    } catch {
      appToast.error("Failed to update stock");
    }
  };

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete ${p.name}?`)) return;
    try {
      await deleteProduct(p.id);
      appToast.success("Product deleted");
      onRefresh();
    } catch {
      appToast.error("Failed to delete product");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[#64748B]">{t.admin.stockZeroHint}</p>
        <Button variant="gold" onClick={openAdd}>
          <Plus className="size-4" />
          {t.admin.addProductBtn}
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
          {t.admin.noProducts}
        </div>
      ) : (
        <>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {pagedItems.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm"
            >
              <div>
                {p.imageUrl && (
                  <div className="mb-3 h-32 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="size-full object-cover"
                    />
                  </div>
                )}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="outline">{t.categories[p.category]}</Badge>
                  {p.stock <= 0 ? (
                    <Badge variant="danger">No Stock (0)</Badge>
                  ) : (
                    <Badge variant="success">In Stock: {p.stock}</Badge>
                  )}
                </div>
                <h3 className="font-extrabold text-[#0F294A]">{p.name}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                  {p.brand && <span>{p.brand}</span>}
                  <span className="rounded-md bg-[#E2E8F0] px-2 py-0.5 font-semibold text-[#0F294A]">
                    Unit: {p.unit}
                  </span>
                  <span className="font-semibold text-[#0F294A]">
                    {p.price > 0
                      ? `₹${p.price} / ${p.unit}`
                      : t.common.wholesalePrice}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-3">
                <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                  <Edit3 className="size-3.5" />
                  {t.common.edit}
                </Button>
                {p.stock > 0 ? (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => quickSetStock(p, 0)}
                  >
                    {t.admin.setZeroBtn}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => quickSetStock(p, 50)}
                  >
                    {t.admin.restockBtn}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(p)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <PaginationBar
          page={safePage}
          totalPages={totalPages}
          totalItems={products.length}
          onPageChange={setPage}
        />
        </>
      )}

      <PrimaryModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? t.admin.editProduct : t.admin.addProduct}
        size="md"
      >
        <form onSubmit={handleSave} className="max-h-[75vh] space-y-3 overflow-y-auto pr-1">
          <FormDropDown
            label={t.admin.categoryLabel}
            value={category}
            onValueChange={(v) => {
              const nextCat = v as ProductCategory;
              setCategory(nextCat);
              if (!editing) {
                setUnit(UNIT_PRESETS[nextCat][0]);
              }
            }}
            options={[
              { label: t.categories.cement, value: "cement" },
              { label: t.categories.steel, value: "steel" },
              { label: t.categories.paints, value: "paints" },
              { label: t.categories.hardware, value: "hardware" },
            ]}
          />
          <FormInput
            label={t.admin.productNameLabel}
            value={name}
            error={errors.name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g., UltraTech Cement 50kg / MS Life TMT 12mm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label={t.admin.brandLabel}
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="UltraTech / Asian Paints"
            />
            <div className="space-y-1.5">
              <FormInput
                label={t.admin.unitLabel}
                value={unit}
                error={errors.unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  if (errors.unit)
                    setErrors((prev) => ({ ...prev, unit: undefined }));
                }}
                placeholder={UNIT_PRESETS[category].join(" / ")}
              />
              <div className="flex flex-wrap gap-1">
                {UNIT_PRESETS[category].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setUnit(preset);
                      if (errors.unit)
                        setErrors((prev) => ({ ...prev, unit: undefined }));
                    }}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors ${
                      unit === preset
                        ? "border-[#0F294A] bg-[#0F294A] text-white"
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#0F294A]"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label={t.admin.priceLabel}
              type="number"
              min={0}
              value={price}
              error={errors.price}
              onChange={(e) => {
                setPrice(e.target.value);
                if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
              }}
            />
            <FormInput
              label={t.admin.stockLabel}
              type="number"
              min={0}
              value={stock}
              error={errors.stock}
              onChange={(e) => {
                setStock(e.target.value);
                if (errors.stock) setErrors((prev) => ({ ...prev, stock: undefined }));
              }}
            />
          </div>
          <FormInput
            label={t.admin.descLabel}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="High quality building material..."
          />

          {/* Prominent Image Upload Box with Live Preview */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F294A]">
              {t.admin.photoLabel}
            </label>

            {imageUrl ? (
              <div className="relative overflow-hidden rounded-xl border-2 border-[#0F294A]/30 bg-[#F8FAFC] p-2">
                <img
                  src={imageUrl}
                  alt="Product preview"
                  className="h-36 w-full rounded-lg object-cover"
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#163B6B]">
                    <Upload className="size-3.5" />
                    {lang === "en" ? "Change Photo" : "ఫోటో మార్చండి"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImagePick}
                      className="hidden"
                    />
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setImageUrl("")}
                  >
                    <X className="size-3.5" />
                    {lang === "en" ? "Remove" : "తొలగించు"}
                  </Button>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#0F294A]/40 bg-[#F8FAFC] px-4 py-5 text-center transition-colors hover:border-[#F59E0B] hover:bg-[#FFFBEB]">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#0F294A] text-[#FBBF24]">
                  <ImagePlus className="size-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#0F294A]">
                    {lang === "en"
                      ? "Click here to upload product photo"
                      : "ప్రొడక్ట్ ఫోటో అప్‌లోడ్ చేయడానికి ఇక్కడ క్లిక్ చేయండి"}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    PNG, JPG, WEBP (auto-compressed)
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="gold" disabled={saving}>
              {saving ? t.common.saving : t.common.save}
            </Button>
          </div>
        </form>
      </PrimaryModal>
    </div>
  );
};
