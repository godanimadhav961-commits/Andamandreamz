/**
 * useOfflineState — detects online/offline and manages an offline action queue.
 *
 * Features:
 * - Tracks navigator.onLine in real time
 * - Caches itinerary data to localStorage when online
 * - Queues DB operations (alert reads, status transitions) while offline
 * - Drains the queue automatically when connectivity is restored
 */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react";

export interface OfflineAction {
  id: string;
  type: "mark_alert_read" | "state_transition" | "custom";
  payload: Record<string, unknown>;
  queuedAt: string;
  retries: number;
}

interface OfflineState {
  isOnline: boolean;
  lastOnlineAt: Date | null;
  queue: OfflineAction[];
  cacheItinerary: (key: string, data: unknown) => void;
  getCachedItinerary: (key: string) => { data: unknown; cachedAt: string } | null;
  enqueue: (action: Omit<OfflineAction, "id" | "queuedAt" | "retries">) => void;
  clearQueue: () => void;
}

const OfflineContext = createContext<OfflineState | null>(null);

const QUEUE_KEY = "andaman-offline-queue";
const ITINERARY_CACHE_PREFIX = "andaman-itin-cache:";

function loadQueue(): OfflineAction[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as OfflineAction[]) : [];
  } catch {
    return [];
  }
}

function saveQueue(queue: OfflineAction[]) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // ignore
  }
}

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastOnlineAt, setLastOnlineAt] = useState<Date | null>(
    navigator.onLine ? new Date() : null
  );
  const [queue, setQueue] = useState<OfflineAction[]>(loadQueue);
  const draining = useRef(false);

  const persistQueue = useCallback((q: OfflineAction[]) => {
    setQueue(q);
    saveQueue(q);
  }, []);

  const enqueue = useCallback(
    (action: Omit<OfflineAction, "id" | "queuedAt" | "retries">) => {
      const item: OfflineAction = {
        ...action,
        id: crypto.randomUUID(),
        queuedAt: new Date().toISOString(),
        retries: 0,
      };
      setQueue((prev) => {
        const next = [...prev, item];
        saveQueue(next);
        return next;
      });
    },
    []
  );

  const clearQueue = useCallback(() => persistQueue([]), [persistQueue]);

  const cacheItinerary = useCallback((key: string, data: unknown) => {
    try {
      localStorage.setItem(
        `${ITINERARY_CACHE_PREFIX}${key}`,
        JSON.stringify({ data, cachedAt: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
  }, []);

  const getCachedItinerary = useCallback(
    (key: string): { data: unknown; cachedAt: string } | null => {
      try {
        const raw = localStorage.getItem(`${ITINERARY_CACHE_PREFIX}${key}`);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    []
  );

  const drainQueue = useCallback(async () => {
    if (draining.current) return;
    draining.current = true;
    const current = loadQueue();
    if (current.length === 0) {
      draining.current = false;
      return;
    }

    const remaining: OfflineAction[] = [];
    for (const action of current) {
      try {
        if (action.type === "mark_alert_read") {
          const { supabase } = await import("@/integrations/supabase/client");
          await supabase
            .from("traveler_alerts")
            .update({ is_read: true })
            .eq("alert_id", action.payload.alertId);
        } else if (action.type === "state_transition") {
          const { supabase } = await import("@/integrations/supabase/client");
          await supabase.rpc("transition_payment_state", {
            p_booking_id: action.payload.bookingId,
            p_new_state: action.payload.newState,
          });
        }
      } catch {
        if (action.retries < 3) {
          remaining.push({ ...action, retries: action.retries + 1 });
        }
      }
    }
    persistQueue(remaining);
    draining.current = false;
  }, [persistQueue]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setLastOnlineAt(new Date());
      drainQueue();
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [drainQueue]);

  return (
    <OfflineContext.Provider
      value={{ isOnline, lastOnlineAt, queue, cacheItinerary, getCachedItinerary, enqueue, clearQueue }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export function useOfflineState() {
  const ctx = useContext(OfflineContext);
  if (!ctx) throw new Error("useOfflineState must be used inside <OfflineProvider>");
  return ctx;
}
