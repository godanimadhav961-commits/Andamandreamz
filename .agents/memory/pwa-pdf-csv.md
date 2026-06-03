---
name: PWA / PDF / CSV features
description: Three production features added in feature-freeze sprint; key implementation decisions.
---

## PWA (vite-plugin-pwa 1.3.0)
- Config goes in vite.config.ts using `VitePWA({ registerType: "autoUpdate", ... })`.
- Workbox runtime caching added for Supabase REST (NetworkFirst) and Unsplash images (CacheFirst).
- `useOfflineState` hook + `OfflineProvider` context wraps the whole app in App.tsx (inside BrowserRouter, outside AdminAuthProvider).
- `OfflineBanner` is a fixed top strip at z-[100] — renders only when offline.
- Offline action queue stored in `andaman-offline-queue` localStorage key; drained automatically on reconnect.

**Why:** vite-plugin-pwa generates sw.js + workbox in the dist/ folder automatically on build; no manual service worker code needed.

## PDF Export (jsPDF + html2canvas)
- `usePdfExport` hook (not a component) — lazy-imports jspdf and html2canvas inside the function to avoid bloating the initial bundle.
- Targets a DOM element by ID (`andaman-itinerary-print-target`) for capture.
- Adds branded header, disclaimer page, emergency contacts automatically.
- Graceful fallback to `window.print()` if html2canvas fails.

**Why:** Lazy import keeps jsPDF (390 KB) and html2canvas (201 KB) out of the initial bundle — they only load when the user clicks Export PDF.

**How to apply:** Add `id="andaman-itinerary-print-target"` to any container you want to export, then call `exportPdf(elementId, meta)`.

## CSV Bulk Importer
- `BulkDataImporter` component uses papaparse for CSV parsing.
- Two modes: Ferry Schedules | Cab Rates.
- All validation runs client-side before any DB write; errors are shown as `Row N [field]: message`.
- Template download: `downloadCsv(headers, rows, filename)` uses Blob + URL.createObjectURL.
- Lazy-loaded in OperationsPage via `lazy(() => import("@/components/admin/BulkDataImporter"))`.

**Why:** Client-side validation prevents garbage data reaching Supabase and gives the admin instant, row-level feedback.

## Test pattern for React hooks
- Never do `await import("@/hooks/useSomeHook")` in a pure test file — it triggers react-dom initialization in Node which fails.
- Instead: check the file exists (fs.existsSync), read its source (fs.readFileSync), or test the exported logic functions directly.
