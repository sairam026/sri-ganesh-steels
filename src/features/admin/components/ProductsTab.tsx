import React, { useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { FormDropDown } from "@/shared/components/widgets/dropdown/FormDropDown";
import { PrimaryModal } from "@/shared/components/widgets/Modal/PrimaryModal";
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
  const [saving, setSaving] = useState(false);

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
    setModalOpen(true);
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.72);
      setImageUrl(dataUrl);
      appToast.success("Photo attached");
    } catch {
      appToast.error("Failed to attach photo");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      appToast.error(
        lang === "en" ? "Enter product name" : "ప్రొడక్ట్ పేరు ఎంటర్ చేయండి",
      );
      return;
    }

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
        appToast.success("Product updated");
      } else {
        await createProduct(payload);
        appToast.success("Product added");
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
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="outline">{t.categories[p.category]}</Badge>
                  {p.stock <= 0 ? (
                    <Badge variant="danger">No Stock (0)</Badge>
                  ) : (
                    <Badge variant="success">
                      Stock: {p.stock} {p.unit}
                    </Badge>
                  )}
                </div>
                <h3 className="font-extrabold text-[#0F294A]">{p.name}</h3>
                <p className="text-xs text-[#64748B]">
                  {p.brand ? `${p.brand} • ` : ""}
                  {p.price > 0
                    ? `₹${p.price} / ${p.unit}`
                    : t.common.wholesalePrice}
                </p>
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
      )}

      <PrimaryModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? t.admin.editProduct : t.admin.addProduct}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <FormDropDown
            label={t.admin.categoryLabel}
            value={category}
            onValueChange={(v) => setCategory(v as ProductCategory)}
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
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., UltraTech Cement 50kg / MS Life TMT 12mm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label={t.admin.brandLabel}
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="UltraTech / Asian Paints"
            />
            <FormInput
              label={t.admin.unitLabel}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Bag / Kg / Ton / Litre"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label={t.admin.priceLabel}
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <FormInput
              label={t.admin.stockLabel}
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>
          <FormInput
            label={t.admin.descLabel}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="High quality building material..."
          />
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0F294A]">
              {t.admin.photoLabel}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              className="text-xs"
            />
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
