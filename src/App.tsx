import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminAuthProvider } from "./hooks/useAdminAuth";
import { ProtectedAdminRoute } from "./components/admin/ProtectedAdminRoute";
import { RealtimeAlertsProvider } from "./hooks/useRealtimeAlerts";
import { OfflineProvider } from "./hooks/useOfflineState";
import OfflineBanner from "./components/OfflineBanner";
import ScrollToTop from "./components/ScrollToTop";
import SkeletonPage, { AdminPageSkeleton } from "./components/SkeletonPage";

// ── Critical: eager-loaded (LCP path) ──────────────────────────────────────
import Index from "./pages/Index";
import AdminLogin from "./pages/admin/AdminLogin";

// ── Marketing routes: lazy (code-split, non-blocking) ─────────────────────
const FerryServices    = lazy(() => import("./pages/FerryServices"));
const CarRentals       = lazy(() => import("./pages/CarRentals"));
const Blog             = lazy(() => import("./pages/Blog"));
const About            = lazy(() => import("./pages/About"));
const Contact          = lazy(() => import("./pages/Contact"));
const PackageDetail    = lazy(() => import("./pages/PackageDetail"));
const SightseeingDetail = lazy(() => import("./pages/SightseeingDetail"));
const NotFound         = lazy(() => import("./pages/NotFound"));

// ── Interactive routes: lazy (heavy, only needed on demand) ───────────────
const DreamTrip = lazy(() => import("./pages/DreamTrip"));
const Book      = lazy(() => import("./pages/Book"));

// ── Admin routes: lazy (all split into a separate chunk) ──────────────────
const AdminLayout         = lazy(() => import("./pages/admin/AdminLayout"));
const BookingsPage        = lazy(() => import("./pages/admin/BookingsPage"));
const PackagesPage        = lazy(() => import("./pages/admin/PackagesPage"));
const AnalyticsPage       = lazy(() => import("./pages/admin/AnalyticsPage"));
const NotificationsPage   = lazy(() => import("./pages/admin/NotificationsPage"));
const AccountPage         = lazy(() => import("./pages/admin/AccountPage"));
const OperationsPage      = lazy(() => import("./pages/admin/OperationsPage"));
const YieldPage           = lazy(() => import("./pages/admin/YieldPage"));
const LeadsPage           = lazy(() => import("./pages/admin/LeadsPage"));
const InvoicesPage        = lazy(() => import("./pages/admin/InvoicesPage"));
const InventoryAuditPage  = lazy(() => import("./pages/admin/InventoryAuditPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale-While-Revalidate: serve cached data instantly, refresh in background
      staleTime: 2 * 60 * 1000,        // 2 min — package pricing, schedules
      gcTime: 10 * 60 * 1000,           // keep cache for 10 min (gcTime replaces cacheTime in v5)
      refetchOnWindowFocus: false,      // avoid unnecessary fetches on tab switch
      retry: 2,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner richColors closeButton />
      <BrowserRouter>
        <ScrollToTop />
        <OfflineProvider>
          <OfflineBanner />
          <AdminAuthProvider>
          {/* RealtimeAlertsProvider: globally subscribes to schedule_overrides + traveler_alerts */}
          <RealtimeAlertsProvider>
            <Routes>
              {/* ── Marketing ── */}
              <Route path="/" element={<Index />} />
              <Route path="/ferry" element={
                <Suspense fallback={<SkeletonPage />}><FerryServices /></Suspense>
              } />
              <Route path="/rentals" element={
                <Suspense fallback={<SkeletonPage />}><CarRentals /></Suspense>
              } />
              <Route path="/blog" element={
                <Suspense fallback={<SkeletonPage />}><Blog /></Suspense>
              } />
              <Route path="/about" element={
                <Suspense fallback={<SkeletonPage />}><About /></Suspense>
              } />
              <Route path="/contact" element={
                <Suspense fallback={<SkeletonPage />}><Contact /></Suspense>
              } />
              <Route path="/packages/:slug" element={
                <Suspense fallback={<SkeletonPage />}><PackageDetail /></Suspense>
              } />
              <Route path="/sightseeing/:slug" element={
                <Suspense fallback={<SkeletonPage />}><SightseeingDetail /></Suspense>
              } />

              {/* ── Interactive ── */}
              <Route path="/dream-trip" element={
                <Suspense fallback={<SkeletonPage />}><DreamTrip /></Suspense>
              } />
              <Route path="/book" element={
                <Suspense fallback={<SkeletonPage />}><Book /></Suspense>
              } />

              {/* ── Admin ── */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <Suspense fallback={<SkeletonPage />}>
                      <AdminLayout />
                    </Suspense>
                  </ProtectedAdminRoute>
                }
              >
                <Route index element={<Suspense fallback={<AdminPageSkeleton />}><BookingsPage /></Suspense>} />
                <Route path="packages"      element={<Suspense fallback={<AdminPageSkeleton />}><PackagesPage /></Suspense>} />
                <Route path="operations"    element={<Suspense fallback={<AdminPageSkeleton />}><OperationsPage /></Suspense>} />
                <Route path="inventory"     element={<Suspense fallback={<AdminPageSkeleton />}><InventoryAuditPage /></Suspense>} />
                <Route path="leads"         element={<Suspense fallback={<AdminPageSkeleton />}><LeadsPage /></Suspense>} />
                <Route path="invoices"      element={<Suspense fallback={<AdminPageSkeleton />}><InvoicesPage /></Suspense>} />
                <Route path="analytics"     element={<Suspense fallback={<AdminPageSkeleton />}><AnalyticsPage /></Suspense>} />
                <Route path="yield"         element={<Suspense fallback={<AdminPageSkeleton />}><YieldPage /></Suspense>} />
                <Route path="notifications" element={<Suspense fallback={<AdminPageSkeleton />}><NotificationsPage /></Suspense>} />
                <Route path="account"       element={<Suspense fallback={<AdminPageSkeleton />}><AccountPage /></Suspense>} />
              </Route>

              <Route path="*" element={
                <Suspense fallback={<SkeletonPage />}><NotFound /></Suspense>
              } />
            </Routes>
          </RealtimeAlertsProvider>
          </AdminAuthProvider>
        </OfflineProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
