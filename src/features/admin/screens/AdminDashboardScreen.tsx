import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardList,
  Lock,
  LogOut,
  Package,
  Settings,
  Users,
} from "lucide-react";
import { useAuth } from "@/core/context/AuthContext";
import { useLanguage } from "@/core/context/LanguageContext";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { FormInput } from "@/shared/components/widgets/inputs/FormInput";
import { AppLoader } from "@/shared/components/loader/AppLoader";
import { LanguageToggle } from "@/shared/components/widgets/LanguageToggle";
import {
  fetchAllMembers,
  fetchBookings,
  fetchProducts,
  fetchSiteSettings,
} from "@/core/services/shopService";
import {
  DEFAULT_SITE_SETTINGS,
  type Booking,
  type Member,
  type Product,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { BookingsTab } from "@/features/admin/components/BookingsTab";
import { ProductsTab } from "@/features/admin/components/ProductsTab";
import { CustomersTab } from "@/features/admin/components/CustomersTab";
import { ShopSettingsTab } from "@/features/admin/components/ShopSettingsTab";
import { appToast } from "@/shared/utils/helpers/appToast";

type AdminTab = "bookings" | "products" | "customers" | "settings";

export const AdminDashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, loginOwner, logoutOwner } = useAuth();
  const { t, lang } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("bookings");
  const [loadingData, setLoadingData] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [b, p, m, s] = await Promise.all([
        fetchBookings(),
        fetchProducts(),
        fetchAllMembers(),
        fetchSiteSettings(),
      ]);
      setBookings(b);
      setProducts(p);
      setMembers(m);
      setSettings(s);
    } catch {
      appToast.error("Failed to load data (check Firestore Rules)");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAllData();
    }
  }, [user, loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      appToast.error(
        lang === "en"
          ? "Please enter email and password"
          : "ఈమెయిల్ మరియు పాస్‌వర్డ్ ఎంటర్ చేయండి",
      );
      return;
    }
    setLoggingIn(true);
    try {
      await loginOwner(email.trim(), password);
      appToast.success(
        lang === "en" ? "Owner login successful!" : "ఓనర్ లాగిన్ విజయవంతమైంది!",
      );
    } catch {
      appToast.error(
        lang === "en" ? "Invalid email or password" : "తప్పు ఈమెయిల్ లేదా పాస్‌వర్డ్",
      );
    } finally {
      setLoggingIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9]">
        <AppLoader label={t.common.loading} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9] p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-xl">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#0F294A] text-[#FBBF24]">
                <Lock className="size-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#0F294A]">
                  {t.admin.loginTitle}
                </h1>
                <p className="text-xs text-[#64748B]">
                  Sri Ganesh Steels &amp; Cement
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <LanguageToggle className="border-[#CBD5E1] bg-[#0F294A]" />
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="size-4" />
                {t.common.home}
              </Button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <FormInput
              label={t.admin.ownerEmail}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@gmail.com"
            />
            <FormInput
              label={t.admin.password}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              disabled={loggingIn}
            >
              {loggingIn ? t.admin.loggingIn : t.admin.loginBtn}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const pendingBookingsCount = bookings.filter(
    (b) => b.status === "pending",
  ).length;

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#091C34] to-[#163B6B] text-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <h1 className="text-lg font-extrabold text-[#FBBF24]">
              ⚡ {displayShopName} — {t.admin.panelTitle}
            </h1>
            <p className="text-xs text-[#CBD5E1]">
              {t.admin.loggedInAs}: {user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle />
            <Button
              variant="outlineLight"
              size="sm"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="size-4" />
              {t.common.backToHome}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => logoutOwner()}
            >
              <LogOut className="size-4" />
              {t.admin.logout}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-2.5 shadow-sm">
          <Button
            variant={activeTab === "bookings" ? "default" : "ghost"}
            onClick={() => setActiveTab("bookings")}
          >
            <ClipboardList className="size-4" />
            {t.admin.tabBookings} ({bookings.length})
            {pendingBookingsCount > 0 && (
              <Badge variant="gold">{pendingBookingsCount} New</Badge>
            )}
          </Button>
          <Button
            variant={activeTab === "products" ? "default" : "ghost"}
            onClick={() => setActiveTab("products")}
          >
            <Package className="size-4" />
            {t.admin.tabProducts} ({products.length})
          </Button>
          <Button
            variant={activeTab === "customers" ? "default" : "ghost"}
            onClick={() => setActiveTab("customers")}
          >
            <Users className="size-4" />
            {t.admin.tabCustomers} ({members.length})
          </Button>
          <Button
            variant={activeTab === "settings" ? "default" : "ghost"}
            onClick={() => setActiveTab("settings")}
          >
            <Settings className="size-4" />
            {t.admin.tabSettings}
          </Button>
        </div>

        {loadingData ? (
          <AppLoader label={t.common.loading} />
        ) : (
          <>
            {activeTab === "bookings" && (
              <BookingsTab bookings={bookings} onRefresh={loadAllData} />
            )}
            {activeTab === "products" && (
              <ProductsTab products={products} onRefresh={loadAllData} />
            )}
            {activeTab === "customers" && (
              <CustomersTab
                members={members}
                settings={settings}
                onRefresh={loadAllData}
              />
            )}
            {activeTab === "settings" && (
              <ShopSettingsTab settings={settings} onUpdated={setSettings} />
            )}
          </>
        )}
      </main>
    </div>
  );
};
