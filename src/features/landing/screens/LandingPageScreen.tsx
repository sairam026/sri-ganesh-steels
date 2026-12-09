import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Award,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { LanguageToggle } from "@/shared/components/widgets/LanguageToggle";
import { useLanguage } from "@/core/context/LanguageContext";
import { fetchSiteSettings } from "@/core/services/shopService";
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "@/shared/types/loyalty";

const DEFAULT_GALLERY_ITEMS = [
  "🧱 UltraTech & Kakatiya Cement",
  "🔩 MS Life 600+ TMT 550D Steel",
  "🎨 Asian & Berger Paints",
  "🏠 Color Coated Roofing Sheets",
  "💧 Dr. Fixit Waterproofing",
  "📐 Building Plans & Permissions",
];

export const LandingPageScreen: React.FC = () => {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    fetchSiteSettings()
      .then(setSettings)
      .catch(() => {});
  }, []);

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels and Cement"
      : settings.shopName;
  const displayProprietor =
    lang === "en" && settings.proprietor === DEFAULT_SITE_SETTINGS.proprietor
      ? "Sangepu Ganesh"
      : settings.proprietor;
  const displayAddress =
    lang === "en" && settings.address === DEFAULT_SITE_SETTINGS.address
      ? "Hyderabad Road - Chandur, beside Chitti Vagu, Opp. Chenetha Sahakara Sangham"
      : settings.address;

  const gallerySlides =
    settings.galleryUrls.length > 0
      ? [...settings.galleryUrls, ...settings.galleryUrls]
      : [...DEFAULT_GALLERY_ITEMS, ...DEFAULT_GALLERY_ITEMS];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Sticky Steel-Navy Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#091C34] to-[#163B6B] text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] text-xl font-black text-[#091C34]">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={displayShopName}
                  className="size-full object-cover"
                />
              ) : (
                "SG"
              )}
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#FBBF24] sm:text-xl">
                {displayShopName}
              </h1>
              <p className="text-xs text-[#CBD5E1]">
                {t.common.proprietor}: {displayProprietor} • 📞 {settings.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle />
            <Button
              variant="gold"
              size="sm"
              onClick={() => navigate("/customer")}
            >
              <ShoppingBag className="size-4" />
              {t.landing.customerPortalBtn}
            </Button>
            <Button
              variant="outlineLight"
              size="sm"
              onClick={() => navigate("/admin")}
            >
              <ShieldCheck className="size-4" />
              {t.landing.adminLoginBtn}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Hero Business Card + Two Action Buttons */}
        <section className="relative overflow-hidden rounded-2xl border-2 border-[#F59E0B] bg-gradient-to-br from-[#0F294A] via-[#163B6B] to-[#091C34] p-6 text-white shadow-xl sm:p-8">
          <Badge variant="gold" className="mb-3">
            {t.landing.heroBadge}
          </Badge>
          <h2 className="text-2xl font-black leading-tight sm:text-3xl">
            {displayShopName} — {t.landing.heroTitleSuffix}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#E2E8F0] sm:text-base">
            {t.landing.heroSubtitle}
          </p>

          {/* Primary Two Navigation Buttons */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="gold"
              size="xl"
              onClick={() => navigate("/customer")}
              className="shadow-lg"
            >
              <ShoppingBag className="size-5" />
              {t.landing.openCustomerBtn}
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="outlineLight"
              size="xl"
              onClick={() => navigate("/admin")}
            >
              <ShieldCheck className="size-5" />
              {t.landing.openAdminBtn}
            </Button>
          </div>

          {/* 4-Step Loyalty Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m50}
              </strong>
              <span className="text-xs text-[#F8FAFC]">{t.landing.m50Label}</span>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m100}
              </strong>
              <span className="text-xs text-[#F8FAFC]">{t.landing.m100Label}</span>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m150}
              </strong>
              <span className="text-xs text-[#F8FAFC]">{t.landing.m150Label}</span>
            </div>
            <div className="rounded-xl border border-[#FBBF24] bg-amber-500/25 p-3 text-center">
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m200}
              </strong>
              <span className="text-xs text-white">{t.landing.m200Label}</span>
            </div>
          </div>
        </section>

        {/* Shop Location & Business Contact */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
              <MapPin className="size-5 text-[#F59E0B]" />
              {t.landing.locationTitle}
            </h3>
            <p className="text-sm font-semibold text-[#334155]">
              {displayAddress}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  "Sri Ganesh Steels and Cement Chandur Telangana",
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="outline" size="sm">
                  <MapPin className="size-4 text-[#2563EB]" />
                  {t.landing.viewOnMaps}
                </Button>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
              <Phone className="size-5 text-[#10B981]" />
              {t.landing.contactTitle}
            </h3>
            <p className="text-sm text-[#334155]">
              <strong>{t.common.proprietor}:</strong> {displayProprietor}
            </p>
            <p className="mt-1 text-sm text-[#334155]">
              <strong>{t.common.phoneWhatsapp}:</strong> {settings.phone}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${settings.phone}`}>
                <Button variant="default" size="sm">
                  <Phone className="size-4" />
                  {t.landing.callNow}
                </Button>
              </a>
              <a
                href={`https://wa.me/91${settings.phone}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="success" size="sm">
                  <MessageCircle className="size-4" />
                  {t.common.whatsapp}
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* What We Provide (4 Categories) */}
        <section className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0F294A]">
              <Award className="size-5 text-[#F59E0B]" />
              {t.landing.offeringsTitle}
            </h3>
            <Button
              variant="paintBlue"
              size="sm"
              onClick={() => navigate("/customer")}
            >
              {t.landing.viewProductsArrow}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.landing.offerings.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-shadow hover:shadow-md"
              >
                <h4 className="mb-1.5 text-sm font-extrabold text-[#0F294A]">
                  {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#64748B]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Scrolling Shop Gallery */}
          <div className="mt-6 overflow-hidden rounded-2xl bg-[#0F172A] py-4">
            <div className="animate-marquee flex w-max gap-4 px-4">
              {gallerySlides.map((slide, idx) => {
                const isImage =
                  typeof slide === "string" && slide.startsWith("data:");
                return (
                  <div
                    key={idx}
                    className="relative flex h-32 w-56 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-[#334155] bg-[#1E293B] p-3 text-center text-white"
                  >
                    {isImage ? (
                      <img
                        src={slide}
                        alt={`Shop gallery ${idx + 1}`}
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="rounded-lg bg-[#0F172A]/80 px-3 py-1.5 text-xs font-bold text-[#FBBF24]">
                        {slide}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
