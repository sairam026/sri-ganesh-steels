import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  LogIn,
  ShoppingBag,
  Award,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  Camera,
  Building2,
  Hammer,
  Paintbrush,
  FileText,
  Trophy,
  Star,
  Medal,
  Crown,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { ShopNavbar } from "@/shared/components/layout/ShopNavbar";
import { useLanguage } from "@/core/context/LanguageContext";
import { fetchSiteSettings } from "@/core/services/shopService";
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";

const OFFERING_ICONS = [Building2, Hammer, Paintbrush, FileText];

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

  const activeLogo = settings.logoUrl || SHOP_IMAGES.logo;
  const galleryPhotos =
    settings.galleryUrls.length > 0
      ? [...SHOP_IMAGES.storeGallery, ...settings.galleryUrls]
      : [...SHOP_IMAGES.storeGallery];
  const marqueeSlides = [...galleryPhotos, ...galleryPhotos];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Sticky Steel-Navy Header with Mobile Hamburger */}
      <ShopNavbar
        logoUrl={activeLogo}
        title={displayShopName}
        subtitle={`${t.common.proprietor}: ${displayProprietor} • ${settings.phone}`}
        desktopActions={
          <>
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
              <LogIn className="size-4" />
              {t.landing.adminLoginBtn}
            </Button>
          </>
        }
        mobileActions={(closeMenu) => (
          <>
            <Button
              variant="gold"
              className="w-full justify-start"
              onClick={() => {
                closeMenu();
                navigate("/customer");
              }}
            >
              <ShoppingBag className="size-4" />
              {t.landing.customerPortalBtn}
            </Button>
            <Button
              variant="outlineLight"
              className="w-full justify-start"
              onClick={() => {
                closeMenu();
                navigate("/admin");
              }}
            >
              <LogIn className="size-4" />
              {t.landing.adminLoginBtn}
            </Button>
          </>
        )}
      />

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-6 sm:py-8">
        {/* Hero Business Card + Two Action Buttons */}
        <section className="relative overflow-hidden rounded-3xl border-2 border-[#F59E0B] bg-gradient-to-br from-[#091C34] via-[#0F294A] to-[#1E3A8A] p-6 text-white shadow-2xl sm:p-9">
          <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#F59E0B]/15 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <Badge variant="gold" className="mb-3 px-3 py-1 text-xs">
                <Building2 className="size-3.5" />
                {t.landing.heroBadge}
              </Badge>
              <h2 className="text-2xl font-black leading-tight tracking-tight sm:text-4xl">
                {displayShopName}
                <span className="mt-1 block text-lg font-bold text-[#FBBF24] sm:text-2xl">
                  {t.landing.heroTitleSuffix}
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                {t.landing.heroSubtitle}
              </p>

              {/* Primary Two Navigation Buttons */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  variant="gold"
                  size="xl"
                  onClick={() => navigate("/customer")}
                  className="h-auto min-h-12 w-full whitespace-normal px-4 py-3 text-center text-sm shadow-lg shadow-amber-500/25 sm:w-auto sm:px-8 sm:text-base"
                >
                  <ShoppingBag className="size-5 shrink-0" />
                  <span>{t.landing.openCustomerBtn}</span>
                  <ArrowRight className="size-4 shrink-0" />
                </Button>
                <Button
                  variant="outlineLight"
                  size="xl"
                  onClick={() => navigate("/admin")}
                  className="h-auto min-h-12 w-full whitespace-normal px-4 py-3 text-center text-sm sm:w-auto sm:px-8 sm:text-base"
                >
                  <LogIn className="size-5 shrink-0" />
                  <span>{t.landing.openAdminBtn}</span>
                </Button>
              </div>
            </div>

            <div className="hidden shrink-0 lg:block">
              <div className="relative size-44 overflow-hidden rounded-2xl border-2 border-[#FBBF24]/70 bg-white/10 p-1.5 shadow-2xl">
                <img
                  src={activeLogo}
                  alt={displayShopName}
                  className="size-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Step Loyalty Strip */}
          <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-xs">
              <Star className="mx-auto mb-1 size-4 text-[#FBBF24]" />
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m50}
              </strong>
              <span className="text-xs text-[#F8FAFC]">{t.landing.m50Label}</span>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-xs">
              <Medal className="mx-auto mb-1 size-4 text-[#FBBF24]" />
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m100}
              </strong>
              <span className="text-xs text-[#F8FAFC]">{t.landing.m100Label}</span>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-xs">
              <Crown className="mx-auto mb-1 size-4 text-[#FBBF24]" />
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m150}
              </strong>
              <span className="text-xs text-[#F8FAFC]">{t.landing.m150Label}</span>
            </div>
            <div className="rounded-xl border border-[#FBBF24] bg-amber-500/25 p-3.5 text-center backdrop-blur-xs">
              <Trophy className="mx-auto mb-1 size-4 text-[#FBBF24]" />
              <strong className="block text-base text-[#FBBF24]">
                {t.landing.m200}
              </strong>
              <span className="text-xs font-semibold text-white">
                {t.landing.m200Label}
              </span>
            </div>
          </div>
        </section>

        {/* Owner / Trusted Seller Spotlight */}
        <section className="overflow-hidden rounded-3xl border border-[#CBD5E1] bg-white shadow-md">
          <div className="grid items-center gap-6 p-5 sm:p-7 md:grid-cols-[260px_1fr]">
            <div className="mx-auto w-full max-w-[260px]">
              <div className="relative overflow-hidden rounded-2xl border-4 border-[#F59E0B]/70 bg-[#0F294A] shadow-lg">
                <img
                  src={SHOP_IMAGES.owner}
                  alt={displayProprietor}
                  className="aspect-[4/4.4] w-full object-cover object-top"
                />
                <div className="bg-gradient-to-t from-[#091C34] via-[#091C34]/85 to-transparent px-3 py-2.5 text-center text-white">
                  <p className="text-sm font-extrabold text-[#FBBF24]">
                    {displayProprietor}
                  </p>
                  <p className="text-[11px] text-[#CBD5E1]">
                    {t.common.proprietor} • {displayShopName}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Badge variant="gold" className="mb-2 px-3 py-1">
                  <Trophy className="size-3.5" />
                  {t.landing.ownerSectionBadge}
                </Badge>
                <h3 className="text-xl font-black text-[#0F294A] sm:text-2xl">
                  {t.landing.ownerSectionTitle} — {displayProprietor}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {t.landing.ownerStory}
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {t.landing.ownerHighlights.map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#0F294A]"
                  >
                    <CheckCircle2 className="size-4 shrink-0 text-[#10B981]" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a href={`tel:${settings.phone}`}>
                  <Button variant="default" size="sm">
                    <Phone className="size-4" />
                    {t.landing.callNow}: {settings.phone}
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
          </div>
        </section>

        {/* Shop Location & Business Contact */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            <h3 className="mb-2.5 flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
              <MapPin className="size-5 text-[#F59E0B]" />
              {t.landing.locationTitle}
            </h3>
            <p className="text-sm font-semibold leading-relaxed text-[#334155]">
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

          <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            <h3 className="mb-2.5 flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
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

        {/* What We Provide (4 Categories) + Real Store Photo Marquee */}
        <section className="rounded-3xl border border-[#CBD5E1] bg-white p-5 shadow-sm sm:p-6">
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
              <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.landing.offerings.map((item, idx) => {
              const Icon = OFFERING_ICONS[idx] ?? Building2;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-all hover:-translate-y-0.5 hover:border-[#F59E0B]/60 hover:shadow-md"
                >
                  <div className="mb-2.5 flex size-9 items-center justify-center rounded-xl bg-[#0F294A] text-[#FBBF24]">
                    <Icon className="size-4" />
                  </div>
                  <h4 className="mb-1 text-sm font-extrabold text-[#0F294A]">
                    {item.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#64748B]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Store Photo Gallery */}
          <div className="mt-7">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#0F294A]">
              <Camera className="size-4 text-[#2563EB]" />
              {t.landing.storeGalleryTitle}
            </h4>
            <div className="overflow-hidden rounded-2xl bg-[#091C34] py-4 shadow-inner">
              <div className="animate-marquee flex w-max gap-4 px-4">
                {marqueeSlides.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className="group relative h-44 w-64 shrink-0 overflow-hidden rounded-xl border-2 border-[#334155] bg-[#1E293B] shadow-md"
                  >
                    <img
                      src={imgSrc}
                      alt={`${displayShopName} store ${idx + 1}`}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t-4 border-[#F59E0B] bg-[#091C34] text-[#CBD5E1]">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid gap-6 md:grid-cols-3">
            {/* Brand */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="size-11 shrink-0 overflow-hidden rounded-xl border-2 border-[#FBBF24] bg-white">
                  <img
                    src={activeLogo}
                    alt={displayShopName}
                    className="size-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-[#FBBF24]">
                    {displayShopName}
                  </h4>
                  <p className="text-xs text-[#94A3B8]">
                    {t.common.proprietor}: {displayProprietor}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#94A3B8]">
                {lang === "en"
                  ? "Wholesale Cement, TMT Steel, Paints, Roofing Sheets & Building Services in Chandur."
                  : "చండూరులో హోల్‌సేల్ సిమెంట్, TMT స్టీల్, పెయింట్స్, రూఫింగ్ షీట్స్ & నిర్మాణ సేవలు."}
              </p>
            </div>

            {/* Shop Address & Contact */}
            <div className="space-y-2 text-xs">
              <h5 className="text-sm font-extrabold text-white">
                {t.landing.locationTitle}
              </h5>
              <p className="flex items-start gap-2 leading-relaxed text-[#CBD5E1]">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#F59E0B]" />
                <span>{displayAddress}</span>
              </p>
              <p className="flex items-center gap-2 text-[#CBD5E1]">
                <Phone className="size-4 shrink-0 text-[#10B981]" />
                <span>{settings.phone}</span>
              </p>
            </div>

            {/* Quick Links */}
            <div className="space-y-2 text-xs">
              <h5 className="text-sm font-extrabold text-white">
                {lang === "en" ? "Quick Access" : "త్వరిత లింకులు"}
              </h5>
              <div className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/customer")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#FBBF24] hover:underline"
                >
                  <ShoppingBag className="size-3.5" />
                  {t.landing.customerPortalBtn}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/admin")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#CBD5E1] hover:text-white hover:underline"
                >
                  <LogIn className="size-3.5" />
                  {t.landing.adminLoginBtn}
                </button>
              </div>
            </div>
          </div>

          {/* Copyright & App Version */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-[#94A3B8]">
            <p>
              © {new Date().getFullYear()} {displayShopName}.{" "}
              {lang === "en" ? "All Rights Reserved." : "అన్ని హక్కులు ప్రత్యేకించబడినవి."}
            </p>
            <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono font-semibold text-[#FBBF24]">
              v1.0.0
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
