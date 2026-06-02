import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, FileText, Printer, Search } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { SiteConfig as siteConfig } from "@/config/siteConfig";

type Invoice = {
  invoice_id: string;
  booking_id: string;
  amount: number;
  currency: string;
  status: string;
  due_date: string | null;
  memo: string | null;
  stripe_payment_link_url: string | null;
  created_at: string;
};

type Booking = {
  booking_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  package_id: string;
  check_in_date: string;
  check_out_date: string;
  total_price: number;
};

const GST_RATE = 0.18;

export default function InvoicesPage() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [bookings, setBookings] = useState<Record<string, Booking>>({});
  const [packageNames, setPackageNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<Invoice | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from("invoices").select("*").order("created_at", { ascending: false }),
      supabase.from("bookings").select("*"),
      supabase.from("packages").select("package_id, package_name"),
    ]).then(([i, b, p]) => {
      setInvoices((i.data ?? []) as any[]);
      const bMap: Record<string, Booking> = {};
      (b.data ?? []).forEach((x: any) => (bMap[x.booking_id] = x));
      setBookings(bMap);
      const pMap: Record<string, string> = {};
      (p.data ?? []).forEach((x: any) => (pMap[x.package_id] = x.package_name));
      setPackageNames(pMap);
      setLoading(false);
    });
  }, []);

  const filtered = invoices.filter((inv) => {
    const b = bookings[inv.booking_id];
    return !search || (b?.guest_email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      inv.invoice_id.toLowerCase().includes(search.toLowerCase());
  });

  if (loading) return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <p className="text-sm text-muted-foreground">GST {(GST_RATE * 100).toFixed(0)}% applied. Print-ready PDFs.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search invoice or email…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="grid gap-3">
        {filtered.map((inv) => {
          const b = bookings[inv.booking_id];
          return (
            <Card key={inv.invoice_id} className="hover:shadow-md transition">
              <CardContent className="p-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">#{inv.invoice_id.slice(0, 8)}</div>
                    <div className="text-xs text-muted-foreground">{b?.guest_name ?? "—"} · {b?.guest_email ?? "—"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-semibold">₹{Number(inv.amount).toLocaleString("en-IN")}</div>
                    <div className="text-[10px] text-muted-foreground">{format(new Date(inv.created_at), "dd MMM yy")}</div>
                  </div>
                  <Badge variant={inv.status === "PAID" ? "default" : "secondary"}>{inv.status}</Badge>
                  <Button size="sm" variant="outline" onClick={() => setPreview(inv)}>
                    <Printer className="mr-2 h-3 w-3" />Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center text-muted-foreground p-8">
            No invoices yet. Send a payment link from any booking to generate one.
          </div>
        )}
      </div>

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto print:shadow-none">
          <DialogHeader className="print:hidden">
            <DialogTitle className="flex items-center justify-between">
              Invoice Preview
              <Button size="sm" onClick={() => window.print()}><Printer className="mr-2 h-3 w-3" />Print</Button>
            </DialogTitle>
          </DialogHeader>
          {preview && <InvoiceView invoice={preview} booking={bookings[preview.booking_id]} packageName={packageNames[bookings[preview.booking_id]?.package_id] ?? "Custom Package"} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InvoiceView({ invoice, booking, packageName }: { invoice: Invoice; booking?: Booking; packageName: string }) {
  const subtotal = Number(invoice.amount) / (1 + GST_RATE);
  const gst = Number(invoice.amount) - subtotal;

  return (
    <div className="bg-white text-slate-900 p-8 rounded-lg" id="invoice-print">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #invoice-print, #invoice-print * { visibility: visible; }
          #invoice-print { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-start justify-between pb-6 border-b-2 border-slate-900">
        <div>
          <div className="text-2xl font-bold tracking-tight">{siteConfig.companyName}</div>
          <div className="text-xs text-slate-600 mt-1">{siteConfig.tagline}</div>
          <div className="text-xs text-slate-600 mt-3 leading-relaxed">
            {siteConfig.contact.address}<br />
            {siteConfig.contact.email} · {siteConfig.contact.phoneDisplay}
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-slate-900">INVOICE</div>
          <div className="text-xs text-slate-600 mt-1">#{invoice.invoice_id.slice(0, 8).toUpperCase()}</div>
          <div className="text-xs text-slate-600 mt-3">
            Issued: {format(new Date(invoice.created_at), "dd MMM yyyy")}<br />
            {invoice.due_date && <>Due: {format(new Date(invoice.due_date), "dd MMM yyyy")}</>}
          </div>
        </div>
      </div>

      {/* Bill to */}
      <div className="grid grid-cols-2 gap-6 py-6">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Bill to</div>
          <div className="font-medium">{booking?.guest_name ?? "—"}</div>
          <div className="text-xs text-slate-600">{booking?.guest_email ?? "—"}</div>
          <div className="text-xs text-slate-600">{booking?.guest_phone ?? ""}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Trip</div>
          <div className="font-medium">{packageName}</div>
          {booking && (
            <div className="text-xs text-slate-600">
              {format(new Date(booking.check_in_date), "dd MMM")} – {format(new Date(booking.check_out_date), "dd MMM yyyy")}
            </div>
          )}
        </div>
      </div>

      {/* Line items */}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-300 text-[10px] uppercase tracking-wider text-slate-500">
            <th className="text-left py-2">Description</th>
            <th className="text-right py-2">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-100">
            <td className="py-3">{packageName}<div className="text-xs text-slate-500">{invoice.memo ?? "Travel package"}</div></td>
            <td className="text-right py-3">₹{subtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
          </tr>
          <tr className="border-b border-slate-100">
            <td className="py-3 text-slate-600">GST ({(GST_RATE * 100).toFixed(0)}%)</td>
            <td className="text-right py-3 text-slate-600">₹{gst.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
          </tr>
          <tr className="font-bold text-lg">
            <td className="py-4">Total</td>
            <td className="text-right py-4">₹{Number(invoice.amount).toLocaleString("en-IN")}</td>
          </tr>
        </tbody>
      </table>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-600">
        <p>Thank you for choosing Andaman Fiesta. Status: <span className="font-medium">{invoice.status}</span>.</p>
        {invoice.stripe_payment_link_url && (
          <p className="mt-2">Pay securely: <span className="text-primary break-all">{invoice.stripe_payment_link_url}</span></p>
        )}
        <p className="mt-4 text-[10px] text-slate-400">Computer-generated invoice. GSTIN on file.</p>
      </div>
    </div>
  );
}