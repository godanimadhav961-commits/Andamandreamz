# Claim Acceptance Matrix

**Project:** Andaman Fiesta Platform
**Date:** June 18, 2026
**Status:** Local verification passed; production and staging verification still required.

This matrix maps sales claims to implementation files, routes, database objects, and proof. Only items verified in this session are marked `Verified`. Items requiring live keys, dashboards, staging database access, or provider callbacks remain `Staging`.

## Legend

| Status | Meaning |
|--------|---------|
| Verified | Implemented and verified by a local command in this session |
| Test Proof | Implemented with automated test proof in repo |
| Staging | Code exists, but live staging/dashboard verification is still required |

## Public Website & Performance

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| SSG/prerender public pages | Verified | `scripts/prerender.mjs`, `vite.config.ts` | `/`, `/ferry`, `/rentals`, `/blog`, `/about`, `/contact`, `/dream-trip` | - | `npm run build` prerendered 7 routes |
| Lighthouse performance targets | Staging | `lighthouse.config.ts` | Public routes | - | Local run completed but performance target failed; production/staging optimization still required |
| Manual JS chunk splitting | Verified | `vite.config.ts` | - | - | Build emitted `vendor-stripe`, `vendor-pdf`, `vendor-charts`, `vendor-supabase`, `admin` |
| Lazy-load PDF/charts/admin | Verified | `vite.config.ts`, `src/App.tsx` | Admin lazy routes | - | Build chunk output |

## Payments & Checkout

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| Multi-gateway payment session creation | Test Proof | `supabase/functions/_shared/paymentSession.ts`, `supabase/functions/create-payment-session/` | Edge function | `provider_payment_events` | `src/tests/productionHardening.test.ts`, `src/tests/webhookIntegration.test.ts` |
| Itinerary checkout via unified session | Test Proof | `supabase/functions/create-itinerary-checkout/` | Edge function | `bookings`, `reserve_trip_inventory` | `src/tests/claimReady.test.ts` |
| Stripe Elements UI | Test Proof | `src/components/booking/ItineraryBookingFlow.tsx` | `/book` | - | Local tests; staging checkout still required |
| Razorpay Checkout UI | Test Proof | `src/components/booking/RazorpayCheckout.tsx`, `src/components/booking/PaymentProviderSelector.tsx` | `/book` | - | `src/tests/claimReady.test.ts` |
| Cashfree payment link flow | Test Proof | `src/components/booking/CashfreeCheckout.tsx` | `/book` | - | `src/tests/claimReady.test.ts` |
| Unified webhook for Stripe/Razorpay/Cashfree | Test Proof | `supabase/functions/payment-webhook/` | Edge function | `payment_events`, `transition_payment_state` | `src/tests/webhookIntegration.test.ts` |
| Live provider checkout and webhook delivery | Staging | Vercel/Supabase env + provider dashboards | `/book` | Provider callbacks | Requires configured keys and dashboard webhooks |

## Inventory & Concurrency

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| Inventory lock at checkout | Test Proof | `supabase/functions/create-itinerary-checkout/` | Edge function | `reserve_trip_inventory` | `src/tests/productionHardening.test.ts` |
| Fail-closed on lock failure | Test Proof | `supabase/functions/create-itinerary-checkout/` | Edge function | `release_trip_inventory` | `src/tests/productionHardening.test.ts` |
| No double-booking proof | Staging | `tests/concurrency_lock_test.sql`, `tests/concurrency_pgbench.py` | - | `finalize_booking_locked` | Must run against staging DB |
| Supplier sync jobs | Test Proof | `supabase/functions/sync-supplier-inventory/` | Edge function | `inventory_sync_log` | `src/tests/claimReady.test.ts` |
| Stale inventory audit | Test Proof | `src/pages/admin/InventoryAuditPage.tsx` | `/admin/inventory` | `inventory_audit_summary` view | Admin route and claim-ready tests |
| Makruzz connector interface | Test Proof | `supabase/functions/_shared/suppliers/makruzz.ts` | Edge function | - | `src/tests/claimReady.test.ts` |

## Security & RLS

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| Logistics RLS hardening | Test Proof | `supabase/migrations/20260603090000_logistics_rls_hardening.sql` | - | `admin_or_booking_guest()` | `src/tests/rlsPolicies.test.ts` |
| No public draft insert | Test Proof | `supabase/migrations/20260617000000_claim_ready_hardening.sql` | - | `draft_itinerary_tokens` | `src/tests/rlsPolicies.test.ts` |
| Server-side draft creation | Test Proof | `supabase/functions/create-draft-itinerary/` | Edge function | `draft_itinerary_tokens` | `src/tests/claimReady.test.ts` |
| Admin route protection | Test Proof | `src/App.tsx`, `src/components/admin/ProtectedAdminRoute.tsx` | `/admin/*` | `user_roles`, `has_role()` | `src/tests/adminRouteSecurity.test.ts` |
| Live anon RLS block | Staging | Supabase policies | Staging Supabase | `inventory_reservations` | Manual/live staging verification required |

## Operations & Overrides

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| Ferry override with downstream recalculation | Test Proof | `supabase/migrations/20260602100000_schedule_overrides_enhanced.sql` | - | `apply_ferry_override()` | Migration and claim tests |
| Unified override for cab/hotel/activity | Test Proof | `supabase/migrations/20260617000000_claim_ready_hardening.sql` | - | `apply_schedule_override()` | `src/tests/claimReady.test.ts` |
| Override preview diff | Test Proof | `supabase/migrations/20260617000000_claim_ready_hardening.sql` | - | `preview_schedule_override()` | Migration and claim tests |
| Manual exception safety rules | Test Proof | `src/pages/admin/OperationsPage.tsx`, migration | `/admin/operations` | `apply_schedule_override()` | `src/tests/claimReady.test.ts` |
| Traveler alert delivery | Test Proof | `supabase/functions/notify-traveler/` | Edge function | `traveler_alerts` | `src/tests/claimReady.test.ts` |
| Live email/SMS/WhatsApp delivery | Staging | `notify-traveler` + provider env | Edge function | `traveler_alerts` | Requires Resend/Twilio credentials |

## Upsell & Yield

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| Upsell compatibility engine | Test Proof | Migration | - | `validate_upsell_selection()` | `src/tests/claimReady.test.ts` |
| Server-side upsell price validation | Test Proof | `supabase/functions/create-itinerary-checkout/` | Edge function | `validate_upsell_selection()` | Checkout tests |
| Yield dashboard with margins | Test Proof | `src/pages/admin/YieldPage.tsx` | `/admin/yield` | `ota_commission_settings` | Existing admin UI |

## Legal & Terms

| Claim | Status | Files | Route | DB/RPC | Test Proof |
|-------|--------|-------|-------|--------|------------|
| Terms acceptance at checkout | Verified | `src/components/WeatherDisclaimer.tsx`, `src/components/booking/ItineraryBookingFlow.tsx` | `/book` | `terms_accepted`, `terms_acceptance_log` | `src/tests/termsAcceptance.test.ts`, `npm run test` |
| Terms in PDF export | Test Proof | `src/hooks/usePdfExport.ts` | - | - | PDF disclaimer tests |
| Terms in booking email | Test Proof | `supabase/functions/notify-traveler/` | Edge function | - | Email footer implementation |

## Verification Completed In This Session

| Target | Status |
|--------|--------|
| Build passes | Verified: `npm run build` completed on June 18, 2026 |
| Tests pass | Verified: `npm run test` completed on June 18, 2026 with 90/90 tests passing |
| Lint zero errors | Verified: `npm run lint` completed on June 18, 2026 with 0 errors and 22 warnings |
| SSG prerender | Verified: 7 routes prerendered |
| Lighthouse local preview | Staging: `npm run lighthouse` completed, but scores were performance 32, accessibility 91, best practices 96, SEO 100; configured performance target is 85 |

## Staging Verification Checklist

- [ ] `supabase db push` applies `20260617000000_claim_ready_hardening.sql`
- [ ] Deploy Supabase functions: `create-draft-itinerary`, `sync-supplier-inventory`, `notify-traveler`, `create-itinerary-checkout`, `create-payment-session`, `payment-webhook`
- [ ] Configure Vercel env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`, `VITE_PAYMENT_PROVIDERS`
- [ ] Configure Supabase function/provider secrets
- [ ] Confirm production URLs return 200 for `/`, `/dream-trip`, `/admin/login`
- [ ] Stripe test checkout end-to-end
- [ ] Razorpay test checkout end-to-end
- [ ] Cashfree test checkout end-to-end
- [ ] Webhook delivery for each provider
- [ ] Run `psql $DATABASE_URL -f tests/concurrency_lock_test.sql`
- [ ] Run `python tests/concurrency_pgbench.py` if `DATABASE_URL` is available
- [ ] Verify anon user cannot select `inventory_reservations`
- [ ] Verify ferry override creates cab/hotel alerts
- [x] Run `npm run preview` and `npm run lighthouse`
- [ ] Improve Lighthouse performance to meet configured target 85

## Completion Target Summary

| Target | Status |
|--------|--------|
| Local build/test/lint | Verified |
| Frontend production deployment | Staging |
| Supabase migration deployment | Staging |
| Supabase function deployment | Staging |
| Payment provider dashboards | Staging |
| Notification provider delivery | Staging |
| Concurrency proof on staging DB | Staging |
| Lighthouse targets | Staging: performance currently below target |
| Production claim-ready sign-off | Staging |
