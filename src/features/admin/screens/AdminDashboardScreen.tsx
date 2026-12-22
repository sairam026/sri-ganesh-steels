import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  BellRing,
  Calendar,
  ClipboardList,
  Home,
  Landmark,
  LogOut,
  Package,
  Settings,
  Users,
} from "lucide-react";
import { useAuth } from "@/core/context/AuthContext";
import { useLanguage } from "@/core/context/LanguageContext";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { AppLoader } from "@/shared/components/loader/AppLoader";
import { ShopNavbar } from "@/shared/components/layout/ShopNavbar";
import {
  fetchAllMembers,
  fetchAllTransactions,
  fetchBookings,
  fetchPermissionRequests,
  fetchProducts,
  fetchSiteSettings,
  subscribeBookings,
  type MemberTransactionRow,
} from "@/core/services/shopService";
import {
  DEFAULT_SITE_SETTINGS,
  type Booking,
  type Member,
  type PermissionRequest,
  type Product,
  type SiteSettings,
} from "@/shared/types/loyalty";
import { SHOP_IMAGES } from "@/shared/utils/constants/images";
import { appToast } from "@/shared/utils/helpers/appToast";

const AdminLoginSection = lazy(
  () => import("@/features/admin/components/AdminLoginSection"),
);
const AdminHomeTab = lazy(() =>
  import("@/features/admin/components/AdminHomeTab").then((m) => ({
    default: m.AdminHomeTab,
  })),
);
const BookingsTab = lazy(() =>
  import("@/features/admin/components/BookingsTab").then((m) => ({
    default: m.BookingsTab,
  })),
);
const ProductsTab = lazy(() =>
  import("@/features/admin/components/ProductsTab").then((m) => ({
    default: m.ProductsTab,
  })),
);
const CustomersTab = lazy(() =>
  import("@/features/admin/components/CustomersTab").then((m) => ({
    default: m.CustomersTab,
  })),
);
const ReportsTab = lazy(() =>
  import("@/features/admin/components/ReportsTab").then((m) => ({
    default: m.ReportsTab,
  })),
);
const ShopSettingsTab = lazy(() =>
  import("@/features/admin/components/ShopSettingsTab").then((m) => ({
    default: m.ShopSettingsTab,
  })),
);
const PermissionsTab = lazy(() =>
  import("@/features/admin/components/PermissionsTab").then((m) => ({
    default: m.PermissionsTab,
  })),
);

type AdminTab =
  | "home"
  | "new_bookings"
  | "bookings"
  | "permissions"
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
    logoutOwner,
  } = useAuth();
  const { t, lang } = useLanguage();

  const [activeTab, setActiveTab] = useState<AdminTab>("home");
  const [loadingData, setLoadingData] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<MemberTransactionRow[]>([]);
  const [permissionRequests, setPermissionRequests] = useState<
    PermissionRequest[]
  >([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const seenPendingIdsRef = useRef<Set<string> | null>(null);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [b, p, m, tx, pr, s] = await Promise.all([
        fetchBookings(),
        fetchProducts(),
        fetchAllMembers(),
        fetchAllTransactions(),
        fetchPermissionRequests(),
        fetchSiteSettings(),
      ]);
      setBookings(b);
      setProducts(p);
      setMembers(m);
      setTransactions(tx);
      setPermissionRequests(pr);
      setSettings(s);
    } catch {
      appToast.error("Failed to load data (check database rules)");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!isOwner) {
      fetchSiteSettings().then(setSettings).catch(() => {});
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

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9]">
        <AppLoader label={t.common.loading} />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9]">
            <AppLoader label={t.common.loading} />
          </div>
        }
      >
        <AdminLoginSection settings={settings} />
      </Suspense>
    );
  }

  const displayShopName =
    lang === "en" && settings.shopName === DEFAULT_SITE_SETTINGS.shopName
      ? "Sri Ganesh Steels & Cement"
      : settings.shopName;

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const processedBookings = bookings.filter((b) => b.status !== "pending");
  const pendingPermissionsCount = permissionRequests.filter(
    (r) => r.status === "pending",
  ).length;

  const todayWithDay = new Date().toLocaleDateString(
    lang === "te" ? "te-IN" : "en-IN",
    {
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Admin Header with Mobile Hamburger */}
      <ShopNavbar
        logoUrl={settings.logoUrl || SHOP_IMAGES.logo}
        title={`${displayShopName} — ${t.admin.panelTitle}`}
        subtitle={`${t.admin.loggedInAs}: ${user?.email ?? ""} • ${todayWithDay}`}
        desktopActions={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#FBBF24]/40 bg-white/10 px-3 py-1.5 text-xs font-bold text-[#FBBF24]">
              <Calendar className="size-3.5" />
              {todayWithDay}
            </span>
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
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#FBBF24]/30 bg-white/10 px-3 py-2 text-xs font-bold text-[#FBBF24]">
              <Calendar className="size-4" />
              {todayWithDay}
            </div>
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
            variant={activeTab === "home" ? "default" : "ghost"}
            onClick={() => setActiveTab("home")}
          >
            <Home className="size-4" />
            {lang === "en" ? "Home" : "హోమ్"}
          </Button>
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
            variant={activeTab === "permissions" ? "default" : "ghost"}
            onClick={() => setActiveTab("permissions")}
          >
            <Landmark className="size-4" />
            {lang === "en" ? "Permissions" : "పర్మిషన్లు"} (
            {permissionRequests.length})
            {pendingPermissionsCount > 0 && (
              <Badge variant="gold">{pendingPermissionsCount} New</Badge>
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
          <Suspense fallback={<AppLoader label={t.common.loading} />}>
            {activeTab === "home" && (
              <AdminHomeTab
                transactions={transactions}
                members={members}
                settings={settings}
                onRefresh={loadAllData}
              />
            )}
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
            {activeTab === "permissions" && (
              <PermissionsTab
                requests={permissionRequests}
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
          </Suspense>
        )}
      </main>
    </div>
  );
};
