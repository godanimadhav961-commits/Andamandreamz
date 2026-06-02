import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfDay, isAfter, isBefore, eachDayOfInterval } from "date-fns";

export type DateRange = { from: Date; to: Date };

export function useAnalyticsData(range: DateRange) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [packages, setPackages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      supabase.from("bookings").select("*"),
      supabase.from("leads").select("*"),
      supabase.from("packages").select("package_id, package_name"),
    ]).then(([b, l, p]) => {
      if (cancelled) return;
      setBookings((b.data ?? []) as any[]);
      setLeads((l.data ?? []) as any[]);
      const map: Record<string, string> = {};
      (p.data ?? []).forEach((x: any) => (map[x.package_id] = x.package_name));
      setPackages(map);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  return useMemo(() => {
    const fromTs = startOfDay(range.from).getTime();
    const toTs = range.to.getTime();

    const inRange = (d: string) => {
      const t = new Date(d).getTime();
      return t >= fromTs && t <= toTs;
    };

    const periodBookings = bookings.filter((b) => inRange(b.created_at));
    const periodLeads = leads.filter((l) => inRange(l.created_at));

    // Previous period for deltas
    const span = toTs - fromTs;
    const prevFrom = fromTs - span;
    const prevTo = fromTs - 1;
    const inPrev = (d: string) => {
      const t = new Date(d).getTime();
      return t >= prevFrom && t <= prevTo;
    };
    const prevBookings = bookings.filter((b) => inPrev(b.created_at));
    const prevLeads = leads.filter((l) => inPrev(l.created_at));

    const revenue = periodBookings.reduce((s, b) => s + Number(b.deposit_paid_amount), 0);
    const prevRevenue = prevBookings.reduce((s, b) => s + Number(b.deposit_paid_amount), 0);
    const aov = periodBookings.length ? revenue / periodBookings.length : 0;
    const prevAov = prevBookings.length ? prevRevenue / prevBookings.length : 0;
    const conversion = periodLeads.length ? (periodBookings.length / periodLeads.length) * 100 : 0;
    const prevConversion = prevLeads.length ? (prevBookings.length / prevLeads.length) * 100 : 0;
    const pendingBalance = bookings
      .filter((b) => b.booking_status !== "CANCELLED")
      .reduce((s, b) => s + Number(b.balance_due), 0);

    // Revenue trend by day
    const days = eachDayOfInterval({ start: range.from, end: range.to });
    const revByDay = days.map((d) => {
      const k = format(d, "dd MMM");
      const dayBookings = periodBookings.filter((b) => format(new Date(b.created_at), "dd MMM") === k);
      return {
        date: k,
        revenue: dayBookings.reduce((s, b) => s + Number(b.deposit_paid_amount), 0),
        bookings: dayBookings.length,
      };
    });

    // Package popularity
    const pkgMap: Record<string, { bookings: number; revenue: number }> = {};
    periodBookings.forEach((b) => {
      const name = packages[b.package_id] ?? "Unknown";
      pkgMap[name] = pkgMap[name] ?? { bookings: 0, revenue: 0 };
      pkgMap[name].bookings += 1;
      pkgMap[name].revenue += Number(b.deposit_paid_amount);
    });
    const packagePopularity = Object.entries(pkgMap)
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6);

    // Status breakdown
    const statusMap: Record<string, number> = {};
    periodBookings.forEach((b) => (statusMap[b.booking_status] = (statusMap[b.booking_status] ?? 0) + 1));
    const statusBreakdown = Object.entries(statusMap).map(([name, value]) => ({ name, value }));

    function delta(curr: number, prev: number) {
      if (!prev) return curr > 0 ? 100 : 0;
      return ((curr - prev) / prev) * 100;
    }

    return {
      loading,
      bookings,
      leads,
      periodBookings,
      periodLeads,
      revenue,
      aov,
      conversion,
      pendingBalance,
      deltas: {
        revenue: delta(revenue, prevRevenue),
        aov: delta(aov, prevAov),
        conversion: delta(conversion, prevConversion),
        leads: delta(periodLeads.length, prevLeads.length),
      },
      revByDay,
      packagePopularity,
      statusBreakdown,
    };
  }, [bookings, leads, packages, range, loading]);
}