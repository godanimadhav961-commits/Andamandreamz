import { useState } from "react";
import { Loader2, Copy, MessageCircle, Mail, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SiteConfig } from "@/config/siteConfig";
import { CURRENCIES } from "@/hooks/useCurrency";

type Booking = {
  booking_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  balance_due: number;
};

type Props = {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function PaymentLinkDialog({ booking, open, onOpenChange }: Props) {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [dueDate, setDueDate] = useState("");
  const [memo, setMemo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Reset when opening on a different booking
  if (booking && open && amount === "" && resultUrl === null) {
    setAmount(String(booking.balance_due || ""));
  }

  const reset = () => {
    setAmount("");
    setCurrency("INR");
    setDueDate("");
    setMemo("");
    setResultUrl(null);
    setCopied(false);
  };

  const handleClose = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const generate = async () => {
    if (!booking) return;
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("create-payment-link", {
      body: {
        bookingId: booking.booking_id,
        amount: num,
        currency,
        dueDate: dueDate || undefined,
        memo: memo || undefined,
      },
    });
    setSubmitting(false);
    if (error || !data?.paymentUrl) {
      toast({
        title: "Couldn't create payment link",
        description: error?.message ?? data?.error ?? "Unknown error",
        variant: "destructive",
      });
      return;
    }
    setResultUrl(data.paymentUrl);
    toast({ title: "Payment link created" });
  };

  const copy = async () => {
    if (!resultUrl) return;
    await navigator.clipboard.writeText(resultUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const waText = booking && resultUrl
    ? encodeURIComponent(
        `Hi ${booking.guest_name}, here is your secure payment link from ${SiteConfig.companyName}:\n${resultUrl}\n\nAny questions, just reply here.`,
      )
    : "";

  const mailtoHref = booking && resultUrl
    ? `mailto:${booking.guest_email}?subject=${encodeURIComponent(
        `${SiteConfig.companyName} — your secure payment link`,
      )}&body=${encodeURIComponent(
        `Hi ${booking.guest_name},\n\nPlease use the link below to complete your payment securely:\n${resultUrl}\n\nThank you,\n${SiteConfig.companyName}`,
      )}`
    : "";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate secure payment link</DialogTitle>
          <DialogDescription>
            {booking ? `For ${booking.guest_name} · ${booking.guest_email}` : "Stripe-hosted payment link"}
          </DialogDescription>
        </DialogHeader>

        {!resultUrl ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount due</Label>
                <Input id="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>{c.flag} {c.code}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due date (optional)</Label>
              <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memo">Memo (optional)</Label>
              <Textarea id="memo" rows={3} value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Balance due for Andaman Grand Luxury booking…" />
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => handleClose(false)}>Cancel</Button>
              <Button onClick={generate} disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create link
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-muted/40 p-4 break-all font-mono text-xs">
              {resultUrl}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={copy} variant="outline" className="gap-2">
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy link"}
              </Button>
              {booking && (
                <>
                  <Button asChild variant="outline" className="gap-2">
                    <a
                      href={`https://wa.me/${booking.guest_phone.replace(/[^\d]/g, "")}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={14} /> Share via WhatsApp
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="gap-2">
                    <a href={mailtoHref}>
                      <Mail size={14} /> Share via email
                    </a>
                  </Button>
                </>
              )}
            </div>
            <DialogFooter>
              <Button onClick={() => handleClose(false)}>Done</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}