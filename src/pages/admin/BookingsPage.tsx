import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search, Link2 } from "lucide-react";
import { format } from "date-fns";
import PaymentLinkDialog from "@/components/admin/PaymentLinkDialog";

type Booking = {
  booking_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  package_id: string;
  check_in_date: string;
  check_out_date: string;
  total_price: number;
  deposit_paid_amount: number;
  balance_due: number;
  payment_status: string;
  booking_status: string;
  notes: string | null;
  created_at: string;
};

type Pkg = { package_id: string; package_name: string };

const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const PAYMENT_STATUSES = ["PENDING", "DEPOSIT_PAID", "BALANCE_DUE", "FULLY_PAID"];
const PAGE_SIZE = 20;

function statusVariant(s: string) {
  if (s === "CONFIRMED" || s === "COMPLETED" || s === "FULLY_PAID" || s === "DEPOSIT_PAID") return "default";
  if (s === "CANCELLED") return "destructive";
  return "secondary";
}

export default function BookingsPage() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [packages, setPackages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "amount" | "name">("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [saving, setSaving] = useState(false);
  const [invoiceFor, setInvoiceFor] = useState<Booking | null>(null);

  async function load() {
    setLoading(true);
    const [bRes, pRes] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("packages").select("package_id, package_name"),
    ]);
    if (bRes.error) toast({ title: "Failed to load bookings", description: bRes.error.message, variant: "destructive" });
    setBookings((bRes.data ?? []) as Booking[]);
    const map: Record<string, string> = {};
    (pRes.data as Pkg[] | null)?.forEach((p) => (map[p.package_id] = p.package_name));
    setPackages(map);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let rows = bookings;
    if (statusFilter !== "ALL") rows = rows.filter((r) => r.booking_status === statusFilter);
    if (paymentFilter !== "ALL") rows = rows.filter((r) => r.payment_status === paymentFilter);
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      rows = rows.filter(
        (r) =>
          r.guest_name.toLowerCase().includes(q) ||
          r.guest_email.toLowerCase().includes(q) ||
          r.guest_phone.toLowerCase().includes(q) ||
          r.booking_id.toLowerCase().includes(q)
      );
    }
    if (sortBy === "amount") rows = [...rows].sort((a, b) => Number(b.total_price) - Number(a.total_price));
    else if (sortBy === "name") rows = [...rows].sort((a, b) => a.guest_name.localeCompare(b.guest_name));
    return rows;
  }, [bookings, search, statusFilter, paymentFilter, sortBy]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  async function saveBooking() {
    if (!selected) return;
    setSaving(true);
    const { error } = await supabase
      .from("bookings")
      .update({
        guest_name: selected.guest_name,
        guest_email: selected.guest_email,
        guest_phone: selected.guest_phone,
        notes: selected.notes,
        booking_status: selected.booking_status,
      })
      .eq("booking_id", selected.booking_id);
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Booking updated" });
    setSelected(null);
    load();
  }

  async function changeStatus(b: Booking, status: string) {
    const { error } = await supabase.from("bookings").update({ booking_status: status }).eq("booking_id", b.booking_id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">Bookings</h1>
      </div>

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search guest, email, phone, ID" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger><SelectValue placeholder="Payment" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All payments</SelectItem>
              {PAYMENT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as "newest" | "amount" | "name")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="amount">Amount (high to low)</SelectItem>
              <SelectItem value="name">Guest name (A–Z)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Guest</TableHead>
                    <TableHead>Package</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((b, i) => (
                    <TableRow key={b.booking_id} className={i % 2 ? "bg-muted/30" : ""}>
                      <TableCell className="font-mono text-xs">{b.booking_id.slice(0, 8)}</TableCell>
                      <TableCell>
                        <div className="font-medium">{b.guest_name}</div>
                        <div className="text-xs text-muted-foreground">{b.guest_email}</div>
                      </TableCell>
                      <TableCell>{packages[b.package_id] ?? "—"}</TableCell>
                      <TableCell>{format(new Date(b.check_in_date), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <Select value={b.booking_status} onValueChange={(v) => changeStatus(b, v)}>
                          <SelectTrigger className="h-8 w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>₹{Number(b.deposit_paid_amount).toLocaleString("en-IN")}</TableCell>
                      <TableCell><Badge variant={statusVariant(b.payment_status)}>{b.payment_status}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="outline" onClick={() => setSelected(b)}>View</Button>
                          <Button size="sm" variant="secondary" className="gap-1" onClick={() => setInvoiceFor(b)}>
                            <Link2 size={12} /> Payment link
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {paged.length === 0 && (
                    <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No bookings found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Page {page} of {totalPages} · {filtered.length} bookings</div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
            <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Booking {selected.booking_id.slice(0, 8)}</DialogTitle>
                <DialogDescription>{packages[selected.package_id] ?? "Package"}</DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Guest name</Label>
                  <Input value={selected.guest_name} onChange={(e) => setSelected({ ...selected, guest_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={selected.guest_email} onChange={(e) => setSelected({ ...selected, guest_email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={selected.guest_phone} onChange={(e) => setSelected({ ...selected, guest_phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={selected.booking_status} onValueChange={(v) => setSelected({ ...selected, booking_status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Admin notes</Label>
                  <Textarea value={selected.notes ?? ""} onChange={(e) => setSelected({ ...selected, notes: e.target.value })} />
                </div>
              </div>

              <Card className="bg-muted/40">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Payment timeline</CardTitle></CardHeader>
                <CardContent className="text-sm space-y-1">
                  <div>Total: ₹{Number(selected.total_price).toLocaleString("en-IN")}</div>
                  <div>Deposit paid: ₹{Number(selected.deposit_paid_amount).toLocaleString("en-IN")}</div>
                  <div>Balance due: ₹{Number(selected.balance_due).toLocaleString("en-IN")}</div>
                  <div>Check-in: {format(new Date(selected.check_in_date), "dd MMM yyyy")}</div>
                  <div>Check-out: {format(new Date(selected.check_out_date), "dd MMM yyyy")}</div>
                </CardContent>
              </Card>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
                <Button variant="secondary" className="gap-1" onClick={() => { setInvoiceFor(selected); }}>
                  <Link2 size={14} /> Generate payment link
                </Button>
                <Button onClick={saveBooking} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <PaymentLinkDialog
        booking={invoiceFor}
        open={!!invoiceFor}
        onOpenChange={(o) => !o && setInvoiceFor(null)}
      />
    </div>
  );
}