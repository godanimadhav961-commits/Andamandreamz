import { useEffect, useState, useCallback, lazy, Suspense } from "react";
const BulkDataImporter = lazy(() => import("@/components/admin/BulkDataImporter"));
import { format, isToday, isTomorrow, parseISO } from "date-fns";
import {
  Ship, Car, Hotel, Waves, AlertTriangle, CheckCircle2, Clock,
  RefreshCw, Filter, CalendarDays, Users, Loader2, ChevronDown,
  ChevronRight, Edit2, Check, X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useActiveTrips, useScheduleOverrides, useFerrySchedules } from "@/hooks/useItinerary";
import { cn } from "@/lib/utils";

const SEGMENT_ICONS: Record<string, typeof Ship> = {
  ferry: Ship, cab: Car, hotel_checkin: Hotel, activity: Waves, custom: CalendarDays,
};
const SEGMENT_COLORS: Record<string, string> = {
  ferry: "text-cyan-600 bg-cyan-50", cab: "text-amber-600 bg-amber-50",
  hotel_checkin: "text-rose-600 bg-rose-50", activity: "text-blue-600 bg-blue-50",
  custom: "text-gray-600 bg-gray-50",
};

function fmtTime(iso: string) {
  try { return format(parseISO(iso), "HH:mm"); } catch { return iso.slice(11, 16); }
}
function fmtDate(s: string) {
  try {
    const d = parseISO(s);
    if (isToday(d)) return "Today";
    if (isTomorrow(d)) return "Tomorrow";
    return format(d, "dd MMM");
  } catch { return s; }
}

type FilterState = { view: "today" | "tomorrow" | "all"; status: string };

export default function OperationsPage() {
  const { trips, loading, fetch } = useActiveTrips();
  const { schedules, fetch: fetchSchedules } = useFerrySchedules();
  const { applyFerryOverride } = useScheduleOverrides();
  const { toast } = useToast();
  const [filter, setFilter] = useState<FilterState>({ view: "today", status: "all" });
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [overrideDialog, setOverrideDialog] = useState<{
    open: boolean; scheduleId: string; date: string; scheduleName: string;
    oldDep: string; oldArr: string;
  } | null>(null);
  const [overrideForm, setOverrideForm] = useState({ newDep: "", newArr: "", reason: "", manual: false });
  const [applyingOverride, setApplyingOverride] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const load = useCallback(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    const tomorrow = format(new Date(Date.now() + 86400000), "yyyy-MM-dd");
    const dateFilter =
      filter.view === "today" ? today :
      filter.view === "tomorrow" ? tomorrow :
      undefined;
    fetch({ date: dateFilter, status: filter.status === "all" ? undefined : filter.status });
    fetchSchedules();
    setLastRefresh(new Date());
  }, [filter, fetch, fetchSchedules]);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, [load]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };

  const handleApplyOverride = async () => {
    if (!overrideDialog) return;
    if (!overrideForm.newDep || !overrideForm.newArr) {
      toast({ title: "Missing times", description: "Enter new departure and arrival.", variant: "destructive" });
      return;
    }
    if (overrideForm.manual && overrideForm.reason.trim().length < 10) {
      toast({ title: "Reason required", description: "Manual exceptions need a detailed reason (min 10 characters).", variant: "destructive" });
      return;
    }
    if (!overrideForm.manual && overrideForm.reason.trim().length < 3) {
      toast({ title: "Reason required", description: "Provide a brief reason for the schedule change.", variant: "destructive" });
      return;
    }
    setApplyingOverride(true);
    try {
      const result = await applyFerryOverride({
        ferryScheduleId: overrideDialog.scheduleId,
        overrideDate: overrideDialog.date,
        newDeparture: overrideForm.newDep,
        newArrival: overrideForm.newArr,
        reason: overrideForm.reason,
        isManualException: overrideForm.manual,
      });
      toast({
        title: "Override applied",
        description: `${result.ferry_segments_updated} segment(s) updated, ${result.alerts_created} alert(s) sent.`,
      });
      setOverrideDialog(null);
      load();
    } catch (e: unknown) {
      toast({ title: "Override failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setApplyingOverride(false);
    }
  };

  const displayedTrips = trips.filter((t) => {
    if (filter.status !== "all" && t.status !== filter.status) return false;
    return true;
  });

  const stats = {
    active: trips.filter((t) => t.status === "confirmed").length,
    draft: trips.filter((t) => t.status === "draft").length,
    withAlerts: trips.filter((t) => (t.traveler_alerts?.length ?? 0) > 0).length,
    conflicts: trips.filter((t) => {
      const segs = t.itinerary_segments ?? [];
      return segs.some((s: any) => s.details?.warning);
    }).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Live Operations</h1>
          <p className="text-sm text-muted-foreground">
            Real-time trip dashboard · Last refresh {format(lastRefresh, "HH:mm:ss")}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-1">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Confirmed Trips", value: stats.active, color: "text-emerald-600" },
          { label: "Drafts", value: stats.draft, color: "text-amber-600" },
          { label: "With Alerts", value: stats.withAlerts, color: "text-rose-600" },
          { label: "Conflicts", value: stats.conflicts, color: "text-red-700" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className={cn("text-2xl font-bold", s.color)}>{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {(["today", "tomorrow", "all"] as const).map((v) => (
          <Button
            key={v}
            size="sm"
            variant={filter.view === v ? "default" : "outline"}
            onClick={() => setFilter((f) => ({ ...f, view: v }))}
            className="capitalize"
          >
            {v}
          </Button>
        ))}
        <div className="border-l h-5 mx-1" />
        {["all", "confirmed", "draft"].map((v) => (
          <Button
            key={v}
            size="sm"
            variant={filter.status === v ? "secondary" : "ghost"}
            onClick={() => setFilter((f) => ({ ...f, status: v }))}
            className="capitalize"
          >
            {v}
          </Button>
        ))}
      </div>

      {/* Ferry override shortcuts */}
      {schedules.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Ship className="h-4 w-4 text-cyan-600" /> Ferry Schedule Overrides
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {schedules.slice(0, 8).map((s: any) => (
                <Button
                  key={s.ferry_schedule_id}
                  size="sm"
                  variant="outline"
                  className="text-xs gap-1"
                  onClick={() => {
                    setOverrideDialog({
                      open: true,
                      scheduleId: s.ferry_schedule_id,
                      date: format(new Date(), "yyyy-MM-dd"),
                      scheduleName: `${s.ferry_services?.operator_name} ${s.routes?.islands?.code}→${s.routes?.dest?.code}`,
                      oldDep: s.departure_time,
                      oldArr: s.arrival_time,
                    });
                    setOverrideForm({ newDep: s.departure_time.slice(0, 5), newArr: s.arrival_time.slice(0, 5), reason: "", manual: false });
                  }}
                >
                  <Edit2 className="h-3 w-3" />
                  {s.ferry_services?.operator_name} {s.departure_time?.slice(0, 5)}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trip list */}
      {loading ? (
        <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading trips…
        </div>
      ) : displayedTrips.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No trips found for this filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {displayedTrips.map((trip: any) => {
            const booking = trip.bookings;
            const segments: any[] = (trip.itinerary_segments ?? []).sort(
              (a: any, b: any) => a.sort_order - b.sort_order
            );
            const alerts: any[] = trip.traveler_alerts ?? [];
            const reservations: any[] = trip.inventory_reservations ?? [];
            const hasConflict = segments.some((s) => s.details?.warning);
            const hasAlerts = alerts.length > 0;
            const isExpanded = expanded.has(trip.itinerary_id);

            return (
              <Card key={trip.itinerary_id} className={cn(hasConflict && "border-red-300")}>
                <CardContent className="p-4">
                  {/* Trip summary row */}
                  <button
                    className="w-full flex items-start justify-between gap-3 text-left"
                    onClick={() => toggle(trip.itinerary_id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">
                          {booking?.guest_name ?? "Unknown Guest"}
                        </span>
                        <Badge
                          variant={trip.status === "confirmed" ? "default" : "secondary"}
                          className="text-[10px]"
                        >
                          {trip.status}
                        </Badge>
                        {hasConflict && (
                          <Badge variant="destructive" className="text-[10px] gap-1">
                            <AlertTriangle className="h-2.5 w-2.5" /> Conflict
                          </Badge>
                        )}
                        {hasAlerts && (
                          <Badge className="text-[10px] bg-amber-100 text-amber-700 border-amber-200">
                            {alerts.length} alert{alerts.length > 1 ? "s" : ""}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" />
                          {fmtDate(trip.start_date)} – {fmtDate(trip.end_date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {trip.traveler_count} pax
                        </span>
                        <span>{trip.hotel_tier}</span>
                        {booking?.payment_status && (
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[10px] font-medium",
                            booking.payment_status === "DEPOSIT_PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                          )}>
                            {booking.payment_status}
                          </span>
                        )}
                        <span className="font-medium text-foreground">
                          ₹{(trip.total_price ?? 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                  </button>

                  {/* Expanded timeline */}
                  {isExpanded && (
                    <div className="mt-4 space-y-1">
                      {/* Alerts */}
                      {alerts.map((alert: any) => (
                        <div key={alert.alert_id} className={cn(
                          "flex items-start gap-2 p-2 rounded-lg text-xs mb-2",
                          alert.severity === "critical" ? "bg-red-50 text-red-800" :
                          alert.severity === "warning" ? "bg-amber-50 text-amber-800" :
                          "bg-blue-50 text-blue-800"
                        )}>
                          <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                          <span>{alert.message}</span>
                        </div>
                      ))}

                      {/* Segment timeline */}
                      <div className="space-y-1 ml-1">
                        {segments.map((seg: any, i: number) => {
                          const Icon = SEGMENT_ICONS[seg.segment_type] ?? CalendarDays;
                          const colorCls = SEGMENT_COLORS[seg.segment_type] ?? "text-gray-600 bg-gray-50";
                          return (
                            <div key={seg.segment_id ?? i} className="flex items-start gap-2">
                              <div className={cn("w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0", colorCls)}>
                                <Icon size={11} />
                              </div>
                              <div className="flex-1 py-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-medium">{seg.details?.title ?? seg.segment_type}</span>
                                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                                    {fmtTime(seg.start_time)} – {fmtTime(seg.end_time)}
                                  </span>
                                </div>
                                {seg.details?.warning && (
                                  <p className="text-[10px] text-red-600 flex items-center gap-1 mt-0.5">
                                    <AlertTriangle className="h-2.5 w-2.5" /> {seg.details.warning}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Inventory status */}
                      {reservations.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {reservations.map((r: any) => (
                            <span key={r.reservation_id} className={cn(
                              "text-[10px] px-2 py-0.5 rounded-full font-medium",
                              r.status === "confirmed" ? "bg-emerald-100 text-emerald-700" :
                              r.status === "hold" ? "bg-blue-100 text-blue-700" :
                              "bg-gray-100 text-gray-600"
                            )}>
                              {r.resource_type} · {r.status}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Quick links */}
                      {booking && (
                        <div className="flex gap-2 mt-3 pt-3 border-t">
                          <span className="text-xs text-muted-foreground">
                            {booking.guest_email} · {booking.guest_phone}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Override Dialog */}
      {overrideDialog && (
        <Dialog open={overrideDialog.open} onOpenChange={(o) => !o && setOverrideDialog(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Edit2 className="h-4 w-4" /> Schedule Override
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Overriding <strong>{overrideDialog.scheduleName}</strong> on{" "}
                <strong>{overrideDialog.date}</strong>. Cab pickups and hotel check-ins will
                auto-recalculate. Traveler alerts will be generated.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Current Departure</Label>
                  <p className="text-sm font-medium">{overrideDialog.oldDep?.slice(0, 5)}</p>
                </div>
                <div>
                  <Label className="text-xs">Current Arrival</Label>
                  <p className="text-sm font-medium">{overrideDialog.oldArr?.slice(0, 5)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">New Departure *</Label>
                  <Input
                    type="time"
                    value={overrideForm.newDep}
                    onChange={(e) => setOverrideForm((f) => ({ ...f, newDep: e.target.value }))}
                  />
                </div>
                <div>
                  <Label className="text-xs">New Arrival *</Label>
                  <Input
                    type="time"
                    value={overrideForm.newArr}
                    onChange={(e) => setOverrideForm((f) => ({ ...f, newArr: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs">Reason</Label>
                <Textarea
                  rows={2}
                  value={overrideForm.reason}
                  onChange={(e) => setOverrideForm((f) => ({ ...f, reason: e.target.value }))}
                  placeholder="e.g. Weather delay, vessel maintenance…"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideForm.manual}
                  onChange={(e) => setOverrideForm((f) => ({ ...f, manual: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-xs text-muted-foreground">
                  Mark as manual exception (bypasses buffer warnings)
                </span>
              </label>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setOverrideDialog(null)}>
                <X className="h-4 w-4" /> Cancel
              </Button>
              <Button size="sm" onClick={handleApplyOverride} disabled={applyingOverride}>
                {applyingOverride ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Applying…</>
                ) : (
                  <><Check className="h-4 w-4" /> Apply Override</>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Bulk Data Importer — CSV import for ferry schedules & cab rates */}
      <div className="mt-8">
        <Suspense fallback={
          <div className="h-48 rounded-xl bg-muted/30 animate-pulse" />
        }>
          <BulkDataImporter />
        </Suspense>
      </div>
    </div>
  );
}
