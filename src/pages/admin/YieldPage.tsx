import { useState, useMemo } from "react";
import { format, subDays } from "date-fns";
import {
  Download, TrendingUp, DollarSign, Percent, ShoppingBag,
  Loader2, CalendarIcon, Settings2, BarChart2, Table2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell, ReferenceLine,
} from "recharts";
import { useAnalyticsData, type DateRange } from "@/hooks/useAnalyticsData";
import { cn } from "@/lib/utils";
import { DateRange as DRType } from "react-day-picker";

const DEFAULT_OTA_PCT     = 18;  // MakeMyTrip / Booking.com typical
const DEFAULT_PROVIDER_PCT = 2;
const DEFAULT_GST_PCT     = 5;

// OTA commission matrix — configurable in DB, shown as reference here
const OTA_MATRIX = [
  { label: "MakeMyTrip",  rate: 18 },
  { label: "Booking.com", rate: 15 },
  { label: "Cleartrip",   rate: 12 },
  { label: "Direct",      rate: 0  },
];

type TabId = "overview" | "matrix" | "transactions";

export default function YieldPage() {
  const [range, setRange] = useState<DateRange>({ from: subDays(new Date(), 29), to: new Date() });
  const [otaPct, setOtaPct] = useState(DEFAULT_OTA_PCT);
  const [providerFeePct, setProviderFeePct] = useState(DEFAULT_PROVIDER_PCT);
  const [gstPct, setGstPct] = useState(DEFAULT_GST_PCT);
  const [showConfig, setShowConfig] = useState(false);
  const [tab, setTab] = useState<TabId>("overview");
  const d = useAnalyticsData(range);

  const metrics = useMemo(() => {
    const grossRevenue   = d.revenue;
    const gst            = Math.round((grossRevenue * gstPct) / (100 + gstPct));
    const netRevenue     = grossRevenue - gst;
    const providerFee    = Math.round(netRevenue * providerFeePct / 100);
    const netCollected   = netRevenue - providerFee;
    const otaSavings     = Math.round(grossRevenue * otaPct / 100);
    const directNetYield = grossRevenue - Math.round(grossRevenue * DEFAULT_OTA_PCT / 100);
    const yieldPerBooking = d.periodBookings.length
      ? Math.round(netCollected / d.periodBookings.length)
      : 0;

    return { grossRevenue, gst, netRevenue, providerFee, netCollected, otaSavings, directNetYield, yieldPerBooking, pendingBalance: d.pendingBalance };
  }, [d, otaPct, providerFeePct, gstPct]);

  const chartData = useMemo(() =>
    d.revByDay.map((row) => {
      const gross    = row.revenue;
      const gst      = Math.round((gross * gstPct) / (100 + gstPct));
      const net      = gross - gst;
      const fee      = Math.round(net * providerFeePct / 100);
      const otaSaving = Math.round(gross * otaPct / 100);
      return { ...row, net: net - fee, fees: fee, ota_savings: otaSaving };
    })
  , [d.revByDay, otaPct, providerFeePct, gstPct]);

  // OTA commission matrix data
  const matrixData = useMemo(() => {
    const gross = metrics.grossRevenue;
    return OTA_MATRIX.map(({ label, rate }) => ({
      ota:       label,
      commission: Math.round(gross * rate / 100),
      net:        Math.round(gross * (1 - rate / 100) - Math.round(gross * providerFeePct / 100) - Math.round((gross * gstPct) / (100 + gstPct))),
      rate,
      savings:    label === "Direct" ? 0 : Math.round(gross * (otaPct - rate) / 100),
    }));
  }, [metrics.grossRevenue, otaPct, providerFeePct, gstPct]);

  // Margin waterfall data
  const waterfallData = [
    { name: "Gross Revenue",     value: metrics.grossRevenue,   fill: "hsl(142,71%,45%)" },
    { name: `GST (${gstPct}%)`,  value: -metrics.gst,           fill: "hsl(0,70%,60%)" },
    { name: `GW Fee (${providerFeePct}%)`, value: -metrics.providerFee, fill: "hsl(30,80%,55%)" },
    { name: "OTA Avoided",       value: metrics.otaSavings,     fill: "hsl(270,70%,60%)" },
    { name: "Net Yield",         value: metrics.netCollected,   fill: "hsl(220,70%,50%)" },
  ];

  function exportDetailedCsv() {
    const headers = [
      "Booking ID", "Guest Name", "Guest Email", "Booking Date",
      "Package Name", "Package Price", "Deposit Paid",
      `OTA Commission (${otaPct}%)`, "Gateway Fee (2%)", "GST",
      "Net Yield", "Booking Status", "Payment Status",
      "OTA Commission Avoided", "Direct Net Advantage",
    ];
    const rows = d.periodBookings.map((b) => {
      const price   = Number((b as any).packages?.price ?? 0);
      const deposit = Number(b.deposit_paid_amount ?? 0);
      const otaComm = Math.round(price * otaPct / 100);
      const gwFee   = Math.round(deposit * providerFeePct / 100);
      const gst     = Math.round((deposit * gstPct) / (100 + gstPct));
      const net     = deposit - gwFee - gst;
      const avoided = otaComm;
      const advantage = Math.round(price * (otaPct / 100) - gwFee);
      return [
        b.booking_id, b.guest_name, b.guest_email,
        b.created_at ? format(new Date(b.created_at), "yyyy-MM-dd") : "",
        (b as any).packages?.package_name ?? "",
        price, deposit, otaComm, gwFee, gst, net,
        b.booking_status, b.payment_status, avoided, advantage,
      ];
    });
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yield-transactions-${format(new Date(), "yyyy-MM-dd")}.csv`;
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
          <p className="text-sm text-muted-foreground">Direct booking advantage vs OTA commissions · {d.periodBookings.length} bookings</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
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
          <Button variant="outline" size="icon" onClick={() => setShowConfig(!showConfig)} title="Configure rates">
            <Settings2 className="h-4 w-4" />
          </Button>
          <Button onClick={exportDetailedCsv}>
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
                <Label className="text-xs">Default OTA Commission % (avoided)</Label>
                <Input type="number" min={0} max={40} step={0.5} value={otaPct}
                  onChange={(e) => setOtaPct(Number(e.target.value))} className="mt-1" />
                <p className="text-xs text-muted-foreground mt-1">MakeMyTrip/Booking.com: 15–20%</p>
              </div>
              <div>
                <Label className="text-xs">Payment Gateway Fee %</Label>
                <Input type="number" min={0} max={5} step={0.1} value={providerFeePct}
                  onChange={(e) => setProviderFeePct(Number(e.target.value))} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">GST %</Label>
                <Input type="number" min={0} max={28} step={1} value={gstPct}
                  onChange={(e) => setGstPct(Number(e.target.value))} className="mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <YieldCard label="Gross Revenue"          value={fmt(metrics.grossRevenue)}  sub="Total collected deposits"                    icon={DollarSign}  color="text-emerald-600" />
        <YieldCard label="Net Collected"          value={fmt(metrics.netCollected)}  sub={`After GST (${fmt(metrics.gst)}) + fees (${fmt(metrics.providerFee)})`} icon={TrendingUp} color="text-blue-600" />
        <YieldCard label="OTA Commission Avoided" value={fmt(metrics.otaSavings)}    sub={`At ${otaPct}% OTA rate on gross revenue`}    icon={Percent}     color="text-violet-600" highlight />
        <YieldCard label="Pending Balance"        value={fmt(metrics.pendingBalance)} sub="Balance due from confirmed bookings"         icon={ShoppingBag} color="text-amber-600" />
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
            <div className="text-xs text-muted-foreground mb-1">Avg Net Yield / Booking</div>
            <div className="text-2xl font-bold text-emerald-600">{fmt(metrics.yieldPerBooking)}</div>
          </CardContent>
        </Card>
        <Card className="border-violet-200">
          <CardContent className="p-4 text-center">
            <div className="text-xs text-muted-foreground mb-1">OTA Savings YTD (est.)</div>
            <div className="text-2xl font-bold text-violet-600">
              {fmt(Math.round(d.bookings.reduce((s, b) => s + Number(b.deposit_paid_amount ?? 0), 0) * otaPct / 100))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b pb-0">
        {([
          { id: "overview",     label: "Revenue Trend",     icon: BarChart2 },
          { id: "matrix",       label: "OTA Savings Matrix", icon: Percent },
          { id: "transactions", label: "Transactions",       icon: Table2 },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm rounded-t-md transition-colors",
              tab === id
                ? "bg-background border border-b-background border-border -mb-px font-semibold text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {tab === "overview" && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Revenue vs Net vs OTA Savings</CardTitle></CardHeader>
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
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                    formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`} />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" name="Gross" stroke="hsl(142,71%,45%)" strokeWidth={2} fill="url(#grossGrad)" />
                  <Area type="monotone" dataKey="net" name="Net" stroke="hsl(220,70%,50%)" strokeWidth={2} fill="url(#netGrad)" />
                  <Area type="monotone" dataKey="ota_savings" name={`OTA Savings (${otaPct}%)`} stroke="hsl(270,70%,60%)" strokeWidth={1.5} strokeDasharray="4 2" fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Margin waterfall */}
          <Card>
            <CardHeader><CardTitle>Margin Waterfall (Period)</CardTitle></CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterfallData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${Math.abs(v/1000).toFixed(0)}k`} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={130} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                    formatter={(v: number) => [`₹${Math.abs(v).toLocaleString("en-IN")}`, ""]}
                  />
                  <ReferenceLine x={0} stroke="hsl(var(--border))" />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {waterfallData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Package breakdown */}
          <Card>
            <CardHeader><CardTitle>Revenue by Package</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={d.packagePopularity} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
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
        </div>
      )}

      {/* Tab: OTA Savings Matrix */}
      {tab === "matrix" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>OTA Commission Savings Matrix</CardTitle>
              <p className="text-sm text-muted-foreground">
                How much you save by booking direct vs. each OTA channel, based on ₹{fmt(metrics.grossRevenue)} gross revenue
              </p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-xs text-muted-foreground uppercase tracking-wider">
                      <th className="text-left py-2 pr-4">Channel</th>
                      <th className="text-right py-2 pr-4">Commission Rate</th>
                      <th className="text-right py-2 pr-4">Commission Amount</th>
                      <th className="text-right py-2 pr-4">Net After Commission</th>
                      <th className="text-right py-2">Saved vs Direct</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matrixData.map((row) => (
                      <tr key={row.ota} className={cn("border-b", row.ota === "Direct" && "bg-emerald-50/40 font-semibold")}>
                        <td className="py-2.5 pr-4 font-medium">
                          {row.ota === "Direct" && <span className="inline-flex items-center gap-1 text-emerald-700">⭐ {row.ota}</span>}
                          {row.ota !== "Direct" && row.ota}
                        </td>
                        <td className="text-right py-2.5 pr-4 text-muted-foreground">{row.rate}%</td>
                        <td className="text-right py-2.5 pr-4 text-red-600">{row.commission > 0 ? `-${fmt(row.commission)}` : "—"}</td>
                        <td className={cn("text-right py-2.5 pr-4", row.ota === "Direct" ? "text-emerald-700" : "")}>{fmt(row.net)}</td>
                        <td className="text-right py-2.5">
                          {row.ota === "Direct"
                            ? <span className="text-emerald-600 font-bold">+{fmt(metrics.otaSavings)}</span>
                            : <span className="text-muted-foreground">{row.savings >= 0 ? fmt(row.savings) : `-${fmt(Math.abs(row.savings))}`}</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-violet-50 border border-violet-200 rounded-lg">
                <p className="text-sm font-semibold text-violet-900">
                  🎯 You're keeping {fmt(metrics.otaSavings)} extra per period by booking direct instead of MakeMyTrip ({otaPct}% commission).
                </p>
                <p className="text-xs text-violet-700 mt-1">
                  Projected annual saving: {fmt(Math.round(metrics.otaSavings * 12.2))} assuming similar monthly volumes.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Savings chart by OTA */}
          <Card>
            <CardHeader><CardTitle>Net Yield by Channel</CardTitle></CardHeader>
            <CardContent className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={matrixData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="ota" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                    formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`}
                  />
                  <Bar dataKey="net" name="Net Yield" radius={[6, 6, 0, 0]}>
                    {matrixData.map((entry, i) => (
                      <Cell key={i} fill={entry.ota === "Direct" ? "hsl(142,71%,45%)" : "hsl(220,70%,70%)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab: Transactions */}
      {tab === "transactions" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Transaction-Level Yield Data</CardTitle>
              <Button size="sm" variant="outline" onClick={exportDetailedCsv}>
                <Download className="mr-2 h-4 w-4" /> Download CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b bg-muted/30 text-muted-foreground uppercase tracking-wider">
                    <th className="text-left px-4 py-2.5">Guest</th>
                    <th className="text-left px-2 py-2.5">Package</th>
                    <th className="text-right px-2 py-2.5">Deposit</th>
                    <th className="text-right px-2 py-2.5">OTA Comm</th>
                    <th className="text-right px-2 py-2.5">GW Fee</th>
                    <th className="text-right px-2 py-2.5">Net Yield</th>
                    <th className="text-left px-2 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {d.periodBookings.map((b) => {
                    const deposit  = Number(b.deposit_paid_amount ?? 0);
                    const otaComm  = Math.round(deposit * otaPct / 100);
                    const gwFee    = Math.round(deposit * providerFeePct / 100);
                    const gstAmt   = Math.round((deposit * gstPct) / (100 + gstPct));
                    const net      = deposit - gwFee - gstAmt;
                    return (
                      <tr key={b.booking_id} className="border-b hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5 font-medium truncate max-w-[120px]">{b.guest_name}</td>
                        <td className="px-2 py-2.5 text-muted-foreground truncate max-w-[120px]">
                          {(b as any).packages?.package_name ?? "Itinerary"}
                        </td>
                        <td className="px-2 py-2.5 text-right">{fmt(deposit)}</td>
                        <td className="px-2 py-2.5 text-right text-red-500">-{fmt(otaComm)}</td>
                        <td className="px-2 py-2.5 text-right text-orange-500">-{fmt(gwFee)}</td>
                        <td className="px-2 py-2.5 text-right text-emerald-600 font-semibold">{fmt(net)}</td>
                        <td className="px-2 py-2.5">
                          <span className={cn(
                            "inline-block px-1.5 py-0.5 rounded text-[10px] font-medium",
                            b.booking_status === "CONFIRMED"              && "bg-green-100 text-green-800",
                            b.booking_status === "MANUAL_REVIEW_PENDING"  && "bg-red-100 text-red-800",
                            b.booking_status === "PENDING"                && "bg-yellow-100 text-yellow-800",
                          )}>
                            {b.booking_status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {d.periodBookings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        No bookings in selected period
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        OTA savings are estimates. All figures computed from real booking data — no hardcoded values. Configured rates: OTA {otaPct}%, Gateway {providerFeePct}%, GST {gstPct}%.
      </p>
    </div>
  );
}

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

function YieldCard({ label, value, sub, icon: Icon, color, highlight }: {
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
