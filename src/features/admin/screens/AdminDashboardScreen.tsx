import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  BellRing,
  ClipboardList,
  LogIn,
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
import { ShopNavbar } from "@/shared/components/layout/ShopNavbar";
import {
  fetchAllMembers,
  fetchAllTransactions,
  fetchBookings,
  fetchProducts,
  fetchSiteSettings,
  subscribeBookings,
  type MemberTransactionRow,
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
import { ReportsTab } from "@/features/admin/components/ReportsTab";
import { ShopSettingsTab } from "@/features/admin/components/ShopSettingsTab";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";
import { appToast } from "@/shared/utils/helpers/appToast";

type AdminTab =
  | "new_bookings"
  | "bookings"
  | "products"
  | "customers"
  | "reports"
  | "settings";

export const AdminDashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    isOwner,
    loading: authLoading,
    loginOwner,
    logoutOwner,
  } = useAuth();
  const { t, lang } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("new_bookings");
  const [loadingData, setLoadingData] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<MemberTransactionRow[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const seenPendingIdsRef = useRef<Set<string> | null>(null);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [b, p, m, tx, s] = await Promise.all([
        fetchBookings(),
        fetchProducts(),
        fetchAllMembers(),
        fetchAllTransactions(),
        fetchSiteSettings(),
      ]);
      setBookings(b);
      setProducts(p);
      setMembers(m);
      setTransactions(tx);
      setSettings(s);
    } catch {
      appToast.error("Failed to load data (check database rules)");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!isOwner) {
      seenPendingIdsRef.current = null;
      return;
    }

    loadAllData();

    const unsubscribe = subscribeBookings((nextBookings) => {
      setBookings(nextBookings);

      const nextPending = nextBookings.filter((b) => b.status === "pending");
      if (seenPendingIdsRef.current === null) {
        seenPendingIdsRef.current = new Set(nextPending.map((b) => b.id));
        return;
      }

      for (const b of nextPending) {
        if (!seenPendingIdsRef.current.has(b.id)) {
          appToast.info(
            lang === "en" ? "New Booking Received!" : "కొత్త బుకింగ్ వచ్చింది!",
            `${b.customerName} (${b.customerPhone}) • ${b.productName} (${b.quantity} ${b.unit})`,
          );
        }
      }
      seenPendingIdsRef.current = new Set(nextPending.map((b) => b.id));
    });

    return () => unsubscribe();
  }, [isOwner, loadAllData, lang]);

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
        lang === "en"
          ? "Invalid email or password"
          : "తప్పు ఈమెయిల్ లేదా పాస్‌వర్డ్",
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

  if (!isOwner) {
    const loginShopName =
      lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
        ? "Sri Ganesh Steels & Cement"
        : settings.shopName;

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[#F1F5F9]">
        {/* Fixed Top Navbar with Mobile Hamburger (without Customer & Admin buttons) */}
        <ShopNavbar
          logoUrl={settings.logoUrl || SHOP_IMAGES.logo}
          title={loginShopName}
          subtitle={t.admin.loginTitle}
          desktopActions={
            <Button
              variant="outlineLight"
              size="sm"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="size-4" />
              {t.common.home}
            </Button>
          }
          mobileActions={(closeMenu) => (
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
          )}
        />

        {/* Centered Login Card */}
        <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md rounded-3xl border border-[#CBD5E1] bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-3 size-16 overflow-hidden rounded-2xl border-2 border-[#F59E0B] bg-white shadow-md">
                <img
                  src={settings.logoUrl || SHOP_IMAGES.logo}
                  alt="Sri Ganesh Steels"
                  className="size-full object-cover"
                />
              </div>
              <h2 className="text-xl font-extrabold text-[#0F294A]">
                {t.admin.loginTitle}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#64748B]">
                {loginShopName}
              </p>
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
                className="mt-2 w-full"
                disabled={loggingIn}
              >
                <LogIn className="size-4" />
                {loggingIn ? t.admin.loggingIn : t.admin.loginBtn}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const processedBookings = bookings.filter((b) => b.status !== "pending");

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Admin Header with Mobile Hamburger */}
      <ShopNavbar
        logoUrl={settings.logoUrl || SHOP_IMAGES.logo}
        title={`${displayShopName} — ${t.admin.panelTitle}`}
        subtitle={`${t.admin.loggedInAs}: ${user?.email ?? ""}`}
        desktopActions={
          <>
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
            <Button
              variant="destructive"
              className="w-full justify-start"
              onClick={() => {
                closeMenu();
                logoutOwner();
              }}
            >
              <LogOut className="size-4" />
              {t.admin.logout}
            </Button>
          </>
        )}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto rounded-2xl border border-[#CBD5E1] bg-white p-2.5 shadow-sm">
          <Button
            variant={activeTab === "new_bookings" ? "default" : "ghost"}
            onClick={() => setActiveTab("new_bookings")}
          >
            <BellRing className="size-4" />
            {t.admin.tabNewBookings} ({pendingBookings.length})
            {pendingBookings.length > 0 && (
              <Badge variant="gold">{pendingBookings.length} New</Badge>
            )}
          </Button>
          <Button
            variant={activeTab === "bookings" ? "default" : "ghost"}
            onClick={() => setActiveTab("bookings")}
          >
            <ClipboardList className="size-4" />
            {t.admin.tabBookings} ({processedBookings.length})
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
            variant={activeTab === "reports" ? "default" : "ghost"}
            onClick={() => setActiveTab("reports")}
          >
            <BarChart3 className="size-4" />
            {t.admin.tabReports}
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
            {activeTab === "new_bookings" && (
              <BookingsTab
                bookings={pendingBookings}
                onRefresh={loadAllData}
                emptyMessage={t.admin.noNewBookings}
              />
            )}
            {activeTab === "bookings" && (
              <BookingsTab
                bookings={processedBookings}
                onRefresh={loadAllData}
              />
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
            {activeTab === "reports" && (
              <ReportsTab transactions={transactions} />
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
