import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import BookingWithPayment from "@/components/booking/BookingWithPayment";
import SEOHelmet from "@/components/SEOHelmet";

export default function Book() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHelmet
        title="Book Your Andaman Vacation | Andaman Fiesta"
        description="Secure booking for Andaman holiday packages. Reserve with a 50% deposit and pay the balance closer to your trip. Instant confirmation."
        path="/book"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Book", path: "/book" },
        ]}
      />
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-4 w-4" /> Andaman Fiesta
          </Link>
          <span className="text-xs text-muted-foreground">Secure booking · Stripe</span>
        </div>
      </header>
      <BookingWithPayment />
    </div>
  );
}