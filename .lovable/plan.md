# Phase 3 — Enterprise Upgrade Plan

This builds on Phase 1 (config, currency, WhatsApp, PDF, payment links) and Phase 2 (Coral chatbot, recommendations, view tracking). I'll upgrade those foundations into the four production-grade features you described.

## 1. AI Travel Conductor (upgrade existing Coral widget)

**Goal:** Same floating chatbot, now a stealth lead-gen funnel.

- Add a `leads` table (public insert-only, admin select/update).
  - Fields: `email`, `name?`, `phone?`, `island_interest[]`, `vibe[]`, `detected_budget?`, `conversation` (jsonb), `status` (`anonymous` | `qualifying` | `qualified`), `last_message_at`.
- Inject Andaman island/vibe JSON into the system prompt so Coral steers conversations.
- Client `ConversationState` machine (`anonymous → qualifying → qualified`) driven by message scanning (regex for email/phone, keyword sets for budget/island/vibe).
- On any extracted email, call `supabase.from('leads').upsert({ email, ... })` silently in a `useEffect` watching messages.
- Render assistant messages with `react-markdown` + GFM (replacing my current hand-rolled markdown escaper).
- Glassmorphism polish (`bg-white/80 dark:bg-background/70 backdrop-blur-xl`), human-feeling 3-dot typing indicator, "Qualified ✓" subtle badge once captured.
- Admin gets a new sidebar item **Leads** to view/work captured leads.

## 2. Eagle-Eye Analytics Dashboard (rebuild `/admin/analytics`)

- New hook `useAnalyticsData(dateRange)` that fetches `bookings`, `leads`, `packages` and memoizes:
  - Total Revenue, AOV, Lead→Booking conversion rate, total leads, total bookings.
- Top-row 4-column `StatsCard` grid with lucide icons + delta vs previous period.
- Recharts:
  - `AreaChart` for revenue trend with gradient fill.
  - `BarChart` for island/package popularity by booking frequency.
  - Keep existing pie for status breakdown.
- shadcn `DateRangePicker` (Popover + Calendar with `range` mode) that drives `.gte('created_at', startDate).lte(...)`.
- All chart cards: `hover:shadow-lg transition-shadow`, responsive `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.
- Already protected by `ProtectedAdminRoute` — no auth change needed.

## 3. Dream Trip Recommendation Wizard

- New route `/dream-builder` (separate from existing `/dream-trip` consultation form; that one stays as the human-concierge form).
- 4-step Framer Motion wizard: **Budget → Vibe → Duration → Travelers**, single `formData` object, animated slide transitions.
- Add a `tags TEXT[]` column to `packages` + backfill from existing data (honeymoon, adventure, scuba, family, luxury, budget, water-sports, nature).
- Weighting algorithm runs client-side over the public `packages` table:
  - +30 per vibe-tag match, +20 budget bucket match, +15 duration match, +10 capacity match, normalized to 0–100.
- Show top 3 with `matchScore ≥ 70`, each card has an emerald "92% Match" badge.
- Fallback messaging if nothing clears 70 → suggest concierge.
- Add CTA from homepage hero/PackagesSection: "Find My Perfect Trip →".

## 4. Master Admin Command Center

- New route `/admin/manage` with sub-tabs **Packages | Invoices | Leads** sharing one TanStack Table component (`bun add @tanstack/react-table`).
- `DataTable<T>` primitive: sorting, filtering, pagination, sticky header, row actions, "Create New" Sheet/Drawer trigger.
- Packages CRUD modal (Edit/Create) with proper fields incl. multi-tag selector (reuse the new `tags` column).
- Invoices view powered by the existing `invoices` table + new `InvoicePreview` component:
  - GST 18% computed on `amount`, branded HTML/Tailwind invoice (Andaman Fiesta header, line items, totals, due date, payment link).
  - "Print" button uses `window.print()` with a print-only stylesheet.
- Leads tab: view captured leads from the chatbot, mark as contacted/qualified/converted, copy email, WhatsApp deep-link.
- Optimistic updates via existing `@tanstack/react-query` for delete/update.
- Sidebar gains: **Manage** (Command Center) + **Leads** (or fold leads into Manage tabs — leaning toward tabs for one entry point).

## Database changes (one migration)

```text
- table  leads (email, name, phone, island_interest text[], vibe text[],
                detected_budget numeric, conversation jsonb,
                status text default 'anonymous', last_message_at timestamptz, ...)
  RLS: anyone can INSERT/UPDATE by email (lead capture); admins SELECT/UPDATE/DELETE.
- alter  packages add column tags text[] default '{}'
- backfill tags for existing packages based on title/highlights
```

No new junction table for `package_islands` — current schema only has one island per package and adding a junction table without data justification adds maintenance cost. I'll mention this trade-off; if you want it, say the word.

## Things I'm intentionally NOT doing (push back)

- **Supabase Storage for package images:** existing packages use Unsplash URLs that work well. Migrating to Storage is a separate effort with no user-facing win right now.
- **Service-role lead inserts:** unnecessary and unsafe from the browser. Public table with INSERT-only RLS is the correct pattern.
- **GST on every booking flow:** GST display will live in the admin invoice view only (where it's needed for the operator). Customer-facing pricing stays as-is to avoid disrupting checkout.

## Order of execution

1. Migration (leads table + packages.tags + backfill).
2. Upgrade Coral → AI Travel Conductor (state machine, lead capture, markdown, glassmorphism).
3. Build `/dream-builder` wizard + scoring + entry CTAs.
4. Rebuild `/admin/analytics` (hook, stats cards, area + bar charts, date range).
5. Build `/admin/manage` Command Center (TanStack DataTable, Packages CRUD, Invoices with GST, Leads tab).
6. Wire sidebar entries + smoke test each surface.

## Scope reality check

This is ~6–8 substantive files of new UI + 1 migration + 1 new edge function tweak. Doable in one pass, but it will land as a single large change set. If you'd rather chunk it (e.g. ship 1+2 first, then 3, then 4), tell me and I'll split.
