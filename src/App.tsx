import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import FerryServices from "./pages/FerryServices";
import CarRentals from "./pages/CarRentals";
import Blog from "./pages/Blog";
import DreamTrip from "./pages/DreamTrip";
import Book from "./pages/Book";
import PackageDetail from "./pages/PackageDetail";
import SightseeingDetail from "./pages/SightseeingDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import { AdminAuthProvider } from "./hooks/useAdminAuth";
import { ProtectedAdminRoute } from "./components/admin/ProtectedAdminRoute";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import BookingsPage from "./pages/admin/BookingsPage";
import PackagesPage from "./pages/admin/PackagesPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import NotificationsPage from "./pages/admin/NotificationsPage";
import AccountPage from "./pages/admin/AccountPage";
import OperationsPage from "./pages/admin/OperationsPage";
import YieldPage from "./pages/admin/YieldPage";
import ScrollToTop from "./components/ScrollToTop";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <AdminAuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/ferry" element={<FerryServices />} />
            <Route path="/rentals" element={<CarRentals />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/dream-trip" element={<DreamTrip />} />
            <Route path="/book" element={<Book />} />
            <Route path="/packages/:slug" element={<PackageDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            >
              <Route index element={<BookingsPage />} />
              <Route path="packages" element={<PackagesPage />} />
              <Route path="operations" element={<OperationsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="yield" element={<YieldPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="account" element={<AccountPage />} />
            </Route>
            <Route path="/sightseeing/:slug" element={<SightseeingDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AdminAuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
