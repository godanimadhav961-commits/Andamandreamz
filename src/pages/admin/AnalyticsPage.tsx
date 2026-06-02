import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";
import { format, subDays } from "date-fns";
import { Loader2, Download, TrendingUp, TrendingDown, DollarSign, Users, Target, ShoppingBag, CalendarIcon } from "lucide-react";
import { useAnalyticsData, type DateRange } from "@/hooks/useAnalyticsData";
import { cn } from "@/lib/utils";
import { DateRange as DRType } from "react-day-picker";

const COLORS = ["hsl(var(--ocean-teal))", "hsl(var(--primary))", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

export default function AnalyticsPage() {
  const [range, setRange] = useState<DateRange>({ from: subDays(new Date(), 29), to: new Date() });
  const d = useAnalyticsData(range);

  function exportCsv() {
    const headers = ["created_at", "guest_name", "guest_email", "amount", "status", "payment_status"];
    const rows = d.periodBookings.map((b) => [
      b.created_at, b.guest_name, b.guest_email, b.deposit_paid_amount, b.booking_status, b.payment_status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (d.loading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Eagle-Eye Analytics</h1>
          <p className="text-sm text-muted-foreground">Revenue, conversion, and booking insights</p>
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
          <Button onClick={exportCsv} variant="default"><Download className="mr-2 h-4 w-4" />Export</Button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue" value={`₹${d.revenue.toLocaleString("en-IN")}`} delta={d.deltas.revenue} icon={DollarSign} />
        <StatCard label="Avg Order Value" value={`₹${Math.round(d.aov).toLocaleString("en-IN")}`} delta={d.deltas.aov} icon={ShoppingBag} />
        <StatCard label="Lead→Booking" value={`${d.conversion.toFixed(1)}%`} delta={d.deltas.conversion} icon={Target} />
        <StatCard label="New Leads" value={d.periodLeads.length.toString()} delta={d.deltas.leads} icon={Users} />
      </div>

      {/* Revenue trend */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={d.revByDay}>
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--ocean-teal))" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="hsl(var(--ocean-teal))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`}
              />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--ocean-teal))" strokeWidth={2} fill="url(#revFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader><CardTitle>Island Popularity</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.packagePopularity} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={140} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                />
                <Bar dataKey="bookings" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader><CardTitle>Booking Status</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={d.statusBreakdown} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} label>
                  {d.statusBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="text-xs text-muted-foreground">
        Pending balance across all open bookings: <span className="font-medium text-foreground">₹{d.pendingBalance.toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
}

function StatCard({
  label, value, delta, icon: Icon,
}: { label: string; value: string; delta: number; icon: React.ComponentType<{ className?: string }> }) {
  const up = delta >= 0;
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
        <div className={cn("text-xs flex items-center gap-1 mt-1", up ? "text-emerald-600" : "text-red-500")}>
          {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(delta).toFixed(1)}% vs previous period
        </div>
      </CardContent>
    </Card>
  );
}