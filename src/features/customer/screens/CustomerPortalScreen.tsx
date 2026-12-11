import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogIn, LogOut, Package, Phone, User } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { AppLoader } from "@/shared/components/loader/AppLoader";
import { ShopNavbar } from "@/shared/components/layout/ShopNavbar";
import { useAuth } from "@/core/context/AuthContext";
import { useLanguage } from "@/core/context/LanguageContext";
import {
  fetchMemberByPhone,
  fetchProducts,
  fetchSiteSettings,
} from "@/core/services/shopService";
import {
  DEFAULT_SITE_SETTINGS,
  type Member,
  type Product,
  type PurchaseTransaction,
  type RewardRedemption,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";
import { appToast } from "@/shared/utils/helpers/appToast";

const CustomerAuthSection = lazy(
  () => import("@/features/customer/components/CustomerAuthSection"),
);
const CustomerProfileSection = lazy(
  () => import("@/features/customer/components/CustomerProfileSection"),
);
const CustomerProductsSection = lazy(
  () => import("@/features/customer/components/CustomerProductsSection"),
);

export const CustomerPortalScreen: React.FC = () => {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const { customerPhone, loading: authLoading, logout } = useAuth();

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeTab, setActiveTab] = useState<"account" | "products">("account");

  // Logged-in Customer Account State
  const [loadingMember, setLoadingMember] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [transactions, setTransactions] = useState<PurchaseTransaction[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);

  useEffect(() => {
    fetchSiteSettings().then(setSettings).catch(() => {});
    fetchProducts()
      .then(setProducts)
      .catch(() => appToast.error("Failed to load products"))
      .finally(() => setLoadingProducts(false));
  }, []);

  const loadCustomerAccount = useCallback(async (phone: string) => {
    setLoadingMember(true);
    try {
      const res = await fetchMemberByPhone(phone);
      setMember(res.member);
      setTransactions(res.transactions);
      setRedemptions(res.redemptions);
    } catch {
      appToast.error("Error loading your account");
    } finally {
      setLoadingMember(false);
    }
  }, []);

  useEffect(() => {
    if (customerPhone) {
      loadCustomerAccount(customerPhone);
    } else {
      setMember(null);
      setTransactions([]);
      setRedemptions([]);
    }
  }, [customerPhone, loadCustomerAccount]);

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const handleRequireLogin = useCallback(() => {
    setActiveTab("account");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Sticky Header with Mobile Hamburger */}
      <ShopNavbar
        logoUrl={settings.logoUrl || SHOP_IMAGES.logo}
        title={`${displayShopName} — ${t.customer.portalTitle}`}
        subtitle={t.customer.portalSubtitle}
        leadingAction={
          <Button
            variant="outlineLight"
            size="sm"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">{t.common.home}</span>
          </Button>
        }
        desktopActions={
          <>
            <a href={`tel:${settings.phone}`}>
              <Button variant="gold" size="sm">
                <Phone className="size-4" />
                {settings.phone}
              </Button>
            </a>
            {customerPhone && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => logout()}
              >
                <LogOut className="size-4" />
                {t.customer.authLogoutBtn}
              </Button>
            )}
          </>
        }
        mobileActions={(closeMenu) => (
          <>
            <Button
              variant="outlineLight"
              className="w-full justify-start"
              onClick={() => {
                closeMenu();
                navigate("/");
              }}
            >
              <ArrowLeft className="size-4" />
              {t.common.backToHome}
            </Button>
            <a href={`tel:${settings.phone}`} onClick={closeMenu}>
              <Button variant="gold" className="w-full justify-start">
                <Phone className="size-4" />
                {t.landing.callNow}: {settings.phone}
              </Button>
            </a>
            {customerPhone && (
              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={() => {
                  closeMenu();
                  logout();
                }}
              >
                <LogOut className="size-4" />
                {t.customer.authLogoutBtn}
              </Button>
            )}
          </>
        )}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        {/* 2-Tab Navigation: (Login or Profile) | (Shop Products) */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-2.5 shadow-sm">
          <Button
            variant={activeTab === "account" ? "default" : "ghost"}
            onClick={() => setActiveTab("account")}
          >
            {customerPhone ? (
              <>
                <User className="size-4" />
                {t.customer.tabMyAccount}
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                {t.customer.authLoginTab}
              </>
            )}
          </Button>
          <Button
            variant={activeTab === "products" ? "default" : "ghost"}
            onClick={() => setActiveTab("products")}
          >
            <Package className="size-4" />
            {t.customer.tabShopProducts} ({products.length})
          </Button>
        </div>

        {/* TAB 1: CUSTOMER LOGIN/REGISTER OR PROFILE & REWARDS */}
        {activeTab === "account" && (
          <section className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm">
            {authLoading || loadingMember ? (
              <AppLoader label={t.common.loading} />
            ) : (
              <Suspense fallback={<AppLoader label={t.common.loading} />}>
                {!customerPhone ? (
                  <CustomerAuthSection
                    onAccountCreated={loadCustomerAccount}
                  />
                ) : (
                  <CustomerProfileSection
                    customerPhone={customerPhone}
                    member={member}
                    transactions={transactions}
                    redemptions={redemptions}
                    shopPhone={settings.phone}
                    onLogout={() => logout()}
                  />
                )}
              </Suspense>
            )}
          </section>
        )}

        {/* TAB 2: PRODUCTS & QUANTITY BOOKING */}
        {activeTab === "products" && (
          <Suspense fallback={<AppLoader label={t.common.loading} />}>
            <CustomerProductsSection
              products={products}
              loadingProducts={loadingProducts}
              customerPhone={customerPhone}
              member={member}
              onRequireLogin={handleRequireLogin}
            />
          </Suspense>
        )}
      </main>
    </div>
  );
};
