import { useState, useMemo } from "react";
import { format, subDays, eachDayOfInterval, startOfDay } from "date-fns";
import { Download, TrendingUp, DollarSign, Percent, ShoppingBag, Loader2, CalendarIcon, Settings2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useAnalyticsData, type DateRange } from "@/hooks/useAnalyticsData";
import { cn } from "@/lib/utils";
import { DateRange as DRType } from "react-day-picker";

const DEFAULT_OTA_PCT = 15;
const DEFAULT_PROVIDER_FEE_PCT = 2;
const DEFAULT_GST_PCT = 5;

export default function YieldPage() {
  const [range, setRange] = useState<DateRange>({ from: subDays(new Date(), 29), to: new Date() });
  const [otaPct, setOtaPct] = useState(DEFAULT_OTA_PCT);
  const [providerFeePct, setProviderFeePct] = useState(DEFAULT_PROVIDER_FEE_PCT);
  const [gstPct, setGstPct] = useState(DEFAULT_GST_PCT);
  const [showConfig, setShowConfig] = useState(false);
  const d = useAnalyticsData(range);

  const metrics = useMemo(() => {
    const grossRevenue = d.revenue;
    const gst = Math.round((grossRevenue * gstPct) / (100 + gstPct));
    const netRevenue = grossRevenue - gst;
    const providerFee = Math.round(netRevenue * providerFeePct / 100);
    const netCollected = netRevenue - providerFee;
    const otaSavings = Math.round(grossRevenue * otaPct / 100);
    const yieldPerBooking = d.periodBookings.length ? Math.round(netCollected / d.periodBookings.length) : 0;
    const pendingBalance = d.pendingBalance;

    // Upsell revenue (from booking_upsells — approximated here since analytics hook doesn't yet fetch it)
    const upsellRevenue = 0; // Will show 0 until useAnalyticsData is extended
    const upsellMargin = 0;

    return {
      grossRevenue, gst, netRevenue, providerFee, netCollected,
      otaSavings, yieldPerBooking, pendingBalance, upsellRevenue, upsellMargin,
    };
  }, [d, otaPct, providerFeePct, gstPct]);

  const chartData = useMemo(() => {
    return d.revByDay.map((row) => {
      const gross = row.revenue;
      const gst = Math.round((gross * gstPct) / (100 + gstPct));
      const net = gross - gst;
      const fee = Math.round(net * providerFeePct / 100);
      const otaSavings = Math.round(gross * otaPct / 100);
      return { ...row, net: net - fee, fees: fee, ota_savings: otaSavings };
    });
  }, [d.revByDay, otaPct, providerFeePct, gstPct]);

  function exportCsv() {
    const headers = ["Date", "Gross Revenue", "GST", "Provider Fee", "Net Collected", "OTA Savings Equivalent", "Bookings"];
    const rows = chartData.map((r) => [
      r.date, r.revenue, Math.round((r.revenue * gstPct) / (100 + gstPct)),
      r.fees, r.net, r.ota_savings, r.bookings,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c)}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yield-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (d.loading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Yield & Margin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Direct booking advantage vs OTA commissions</p>
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <CalendarIcon className="h-4 w-4" />
                {format(range.from, "dd MMM")} – {format(range.to, "dd MMM yyyy")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                selected={{ from: range.from, to: range.to } as DRType}
                onSelect={(r) => r?.from && r?.to && setRange({ from: r.from, to: r.to })}
                numberOfMonths={2}
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <Button variant="outline" size="icon" onClick={() => setShowConfig(!showConfig)}>
            <Settings2 className="h-4 w-4" />
          </Button>
          <Button onClick={exportCsv} variant="default">
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {/* Config panel */}
      {showConfig && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs">OTA Commission % (avoided)</Label>
                <Input
                  type="number" min={0} max={40} step={0.5}
                  value={otaPct}
                  onChange={(e) => setOtaPct(Number(e.target.value))}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">Typical OTA: 12–20%</p>
              </div>
              <div>
                <Label className="text-xs">Payment Provider Fee %</Label>
                <Input
                  type="number" min={0} max={5} step={0.1}
                  value={providerFeePct}
                  onChange={(e) => setProviderFeePct(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">GST %</Label>
                <Input
                  type="number" min={0} max={28} step={1}
                  value={gstPct}
                  onChange={(e) => setGstPct(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <YieldCard
          label="Gross Revenue"
          value={`₹${metrics.grossRevenue.toLocaleString("en-IN")}`}
          sub="Total collected deposits"
          icon={DollarSign}
          color="text-emerald-600"
        />
        <YieldCard
          label="Net Collected"
          value={`₹${metrics.netCollected.toLocaleString("en-IN")}`}
          sub={`After GST (₹${metrics.gst.toLocaleString()}) + fees (₹${metrics.providerFee.toLocaleString()})`}
          icon={TrendingUp}
          color="text-blue-600"
        />
        <YieldCard
          label="OTA Commission Avoided"
          value={`₹${metrics.otaSavings.toLocaleString("en-IN")}`}
          sub={`At ${otaPct}% OTA rate on gross revenue`}
          icon={Percent}
          color="text-violet-600"
          highlight
        />
        <YieldCard
          label="Pending Balance"
          value={`₹${metrics.pendingBalance.toLocaleString("en-IN")}`}
          sub="Balance due from confirmed bookings"
          icon={ShoppingBag}
          color="text-amber-600"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-xs text-muted-foreground mb-1">Bookings in period</div>
            <div className="text-2xl font-bold">{d.periodBookings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-xs text-muted-foreground mb-1">Yield per Booking</div>
            <div className="text-2xl font-bold text-emerald-600">₹{metrics.yieldPerBooking.toLocaleString("en-IN")}</div>
          </CardContent>
        </Card>
        <Card className="border-violet-200">
          <CardContent className="p-4 text-center">
            <div className="text-xs text-muted-foreground mb-1">Total OTA Savings YTD (est.)</div>
            <div className="text-2xl font-bold text-violet-600">
              ₹{Math.round(d.bookings.reduce((s, b) => s + Number(b.deposit_paid_amount), 0) * otaPct / 100).toLocaleString("en-IN")}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue vs Net chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue vs Net Collected vs OTA Savings</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="grossGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(142,71%,45%)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(142,71%,45%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(220,70%,50%)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(220,70%,50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`}
              />
              <Legend />
              <Area type="monotone" dataKey="revenue" name="Gross" stroke="hsl(142,71%,45%)" strokeWidth={2} fill="url(#grossGrad)" />
              <Area type="monotone" dataKey="net" name="Net" stroke="hsl(220,70%,50%)" strokeWidth={2} fill="url(#netGrad)" />
              <Area type="monotone" dataKey="ota_savings" name="OTA Savings" stroke="hsl(270,70%,60%)" strokeWidth={1.5} strokeDasharray="4 2" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Package breakdown bar chart */}
      <Card>
        <CardHeader><CardTitle>Revenue by Package</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.packagePopularity} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={150} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`}
              />
              <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        OTA savings are estimates based on configurable commission rate. Actual margins depend on your cost structure.
        All figures computed from real booking data — no hardcoded values.
      </p>
    </div>
  );
}

function YieldCard({
  label, value, sub, icon: Icon, color, highlight,
}: {
  label: string; value: string; sub: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string; highlight?: boolean;
}) {
  return (
    <Card className={cn(highlight && "border-violet-200 bg-violet-50/30")}>
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center bg-primary/10", color)}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-semibold", color)}>{value}</div>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">{sub}</p>
      </CardContent>
    </Card>
  );
}
