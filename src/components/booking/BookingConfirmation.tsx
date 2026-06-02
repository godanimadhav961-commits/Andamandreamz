import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Download, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchBooking } from "@/hooks/useBooking";
import { formatINR } from "@/hooks/useStripe";

type Props = { bookingId: string; guestEmail: string };

export default function BookingConfirmation({ bookingId, guestEmail }: Props) {
  const [booking, setBooking] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    const poll = async () => {
      try {
        const data = await fetchBooking(bookingId);
        if (cancelled) return;
        setBooking(data);
        if (tries < 6 && data?.booking_status !== "CONFIRMED") {
          tries++;
          setTimeout(poll, 1500);
        }
      } catch {
        if (tries < 6) {
          tries++;
          setTimeout(poll, 1500);
        }
      }
    };
    poll();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  const downloadInvoice = () => {
    if (!booking) return;
    const txt = `ANDAMAN FIESTA — Booking Invoice

Booking Reference: ${booking.booking_id}
Guest: ${booking.guest_name}
Email: ${booking.guest_email}

Package: ${booking.packages?.package_name}
Duration: ${booking.packages?.duration_days} days
Check-in: ${booking.check_in_date}
Check-out: ${booking.check_out_date}

Total Price: ${formatINR(Number(booking.total_price))}
Deposit Paid: ${formatINR(Number(booking.deposit_paid_amount))}
Balance Due: ${formatINR(Number(booking.balance_due))}

Status: ${booking.booking_status} / ${booking.payment_status}
`;
    const blob = new Blob([txt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `andaman-booking-${booking.booking_id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="border-primary/20">
      <CardContent className="p-8 md:p-12 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mx-auto">
          <Check className="h-8 w-8" />
        </div>
        <div>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-2">Booking confirmed</h2>
          <p className="text-muted-foreground">
            Confirmation email sent to <span className="font-medium text-foreground">{guestEmail}</span>
          </p>
        </div>

        <div className="text-sm rounded-lg bg-muted/40 border p-4 inline-block text-left">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Booking reference</div>
          <div className="font-mono text-base font-semibold break-all">{bookingId}</div>
        </div>

        {booking && (
          <div className="grid sm:grid-cols-2 gap-3 text-left max-w-md mx-auto text-sm">
            <Row label="Package" value={booking.packages?.package_name} />
            <Row label="Duration" value={`${booking.packages?.duration_days} days`} />
            <Row label="Check-in" value={booking.check_in_date} />
            <Row label="Check-out" value={booking.check_out_date} />
            <Row label="Total" value={formatINR(Number(booking.total_price))} />
            <Row label="Deposit paid" value={formatINR(Number(booking.deposit_paid_amount))} />
            <Row label="Balance due" value={formatINR(Number(booking.balance_due))} />
            <Row label="Status" value={booking.booking_status} />
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button onClick={downloadInvoice} variant="outline" size="lg">
            <Download className="h-4 w-4" /> Download invoice
          </Button>
          <Button asChild size="lg">
            <Link to="/">
              <Home className="h-4 w-4" /> Back to home
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/50 pb-1">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}