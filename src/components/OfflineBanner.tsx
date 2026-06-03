/**
 * OfflineBanner — non-intrusive top strip shown when the user is offline.
 * Displays the timestamp of the last successful cache.
 */
import { motion, AnimatePresence } from "framer-motion";
import { WifiOff, RefreshCw } from "lucide-react";
import { useOfflineState } from "@/hooks/useOfflineState";

export default function OfflineBanner() {
  const { isOnline, lastOnlineAt, queue } = useOfflineState();

  const cachedLabel = lastOnlineAt
    ? lastOnlineAt.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "recently";

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -56, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -56, opacity: 0 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between gap-3 px-4 py-2.5 text-white text-xs font-medium select-none"
          style={{
            background: "linear-gradient(90deg, #b45309, #d97706, #b45309)",
            backgroundSize: "200% 100%",
          }}
          role="status"
          aria-live="polite"
        >
          <span className="flex items-center gap-2">
            <WifiOff size={14} className="flex-shrink-0" />
            <span>
              <strong>Offline Mode</strong> — Showing data cached on {cachedLabel}
            </span>
            {queue.length > 0 && (
              <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[10px]">
                {queue.length} action{queue.length > 1 ? "s" : ""} queued
              </span>
            )}
          </span>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-1 opacity-70 hover:opacity-100 transition-opacity"
          >
            <RefreshCw size={12} />
            <span className="hidden sm:inline">Retry</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
