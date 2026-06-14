import {
  createContext, useContext, useEffect, useRef, useState, useCallback,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { RealtimeChannel } from "@supabase/supabase-js";

export type RealtimeAlert = {
  id: string;
  alert_type: string;
  message: string;
  severity: "info" | "warning" | "critical";
  booking_id: string | null;
  is_read: boolean;
  created_at: string;
};

type ScheduleOverride = {
  override_id: string;
  ferry_schedule_id: string;
  override_date: string;
  new_departure_time: string;
  new_arrival_time: string;
  reason: string;
};

type AlertsContextValue = {
  alerts: RealtimeAlert[];
  scheduleOverrides: ScheduleOverride[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearAlerts: () => void;
};

const AlertsContext = createContext<AlertsContextValue | null>(null);

const LOCAL_CACHE_KEY = "andaman-alerts-cache";
const RECONNECT_DELAYS = [2000, 4000, 8000, 16000, 30000]; // exponential backoff

function loadCachedAlerts(): RealtimeAlert[] {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function persistAlerts(alerts: RealtimeAlert[]) {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(alerts.slice(0, 50)));
  } catch {
    // storage may be full — ignore
  }
}

interface RealtimeAlertsProviderProps {
  bookingId?: string | null;
  children: ReactNode;
}

export function RealtimeAlertsProvider({ bookingId, children }: RealtimeAlertsProviderProps) {
  const [alerts, setAlerts] = useState<RealtimeAlert[]>(loadCachedAlerts);
  const [scheduleOverrides, setScheduleOverrides] = useState<ScheduleOverride[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptRef = useRef(0);

  const unreadCount = alerts.filter((a) => !a.is_read).length;

  const showToast = useCallback((alert: RealtimeAlert) => {
    const toastFn = alert.severity === "critical" ? toast.error : alert.severity === "warning" ? toast.warning : toast.info;
    toastFn(alert.message, {
      description: `Booking alert · ${new Date(alert.created_at).toLocaleTimeString()}`,
      duration: alert.severity === "critical" ? 10000 : 6000,
      id: `alert-${alert.id}`,
    });
  }, []);

  const showOverrideToast = useCallback((override: ScheduleOverride) => {
    toast.warning("🚢 Ferry schedule updated", {
      description: `${override.override_date}: departure now ${override.new_departure_time}. ${override.reason}`,
      duration: 12000,
      id: `override-${override.override_id}`,
    });
  }, []);

  const subscribe = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channelName = bookingId ? `alerts:${bookingId}` : "alerts:all";
    const alertsFilter = bookingId ? `booking_id=eq.${bookingId}` : undefined;

    const channel = supabase.channel(channelName);

    // Subscribe to traveler_alerts
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "traveler_alerts",
        ...(alertsFilter ? { filter: alertsFilter } : {}),
      },
      (payload) => {
        const newAlert = payload.new as RealtimeAlert;
        setAlerts((prev) => {
          if (prev.some((a) => a.id === newAlert.id)) return prev;
          const updated = [newAlert, ...prev];
          persistAlerts(updated);
          return updated;
        });
        showToast(newAlert);
      }
    );

    // Subscribe to schedule_overrides
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "schedule_overrides",
      },
      (payload) => {
        const override = payload.new as ScheduleOverride;
        setScheduleOverrides((prev) => {
          if (prev.some((o) => o.override_id === override.override_id)) return prev;
          return [override, ...prev];
        });
        showOverrideToast(override);
      }
    );

    // Handle connection state
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        reconnectAttemptRef.current = 0;
        if (reconnectTimerRef.current) {
          clearTimeout(reconnectTimerRef.current);
          reconnectTimerRef.current = null;
        }
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        scheduleReconnect();
      }
    });

    channelRef.current = channel;
  }, [bookingId, showToast, showOverrideToast]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectTimerRef.current) return; // already scheduled
    const attempt = Math.min(reconnectAttemptRef.current, RECONNECT_DELAYS.length - 1);
    const delay = RECONNECT_DELAYS[attempt];
    reconnectAttemptRef.current += 1;
    reconnectTimerRef.current = setTimeout(() => {
      reconnectTimerRef.current = null;
      subscribe();
    }, delay);
  }, [subscribe]);

  useEffect(() => {
    subscribe();
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [subscribe]);

  const markRead = useCallback((id: string) => {
    setAlerts((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, is_read: true } : a));
      persistAlerts(updated);
      return updated;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setAlerts((prev) => {
      const updated = prev.map((a) => ({ ...a, is_read: true }));
      persistAlerts(updated);
      return updated;
    });
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
    localStorage.removeItem(LOCAL_CACHE_KEY);
  }, []);

  return (
    <AlertsContext.Provider value={{ alerts, scheduleOverrides, unreadCount, markRead, markAllRead, clearAlerts }}>
      {children}
    </AlertsContext.Provider>
  );
}

export function useRealtimeAlerts(): AlertsContextValue {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error("useRealtimeAlerts must be used within RealtimeAlertsProvider");
  return ctx;
}
