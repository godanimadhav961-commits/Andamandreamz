# Deployment Checklist — Andaman Fiesta

This project was built on **Lovable Cloud** (managed Supabase) with Stripe (BYOK) and Lovable's built-in email infrastructure. Most "deployment" steps that a vanilla React + Supabase + SendGrid stack would require are **already done for you** in the Lovable workspace.

---

## What's already configured

- ✅ Database schema (`packages`, `bookings`, `transactions`, `user_roles`, `admin_settings`) with proper RLS
- ✅ Secure RBAC via `user_roles` + `has_role()` security-definer function
- ✅ First-signup-becomes-admin trigger (`handle_new_user`)
- ✅ Edge Functions: `create-payment-intent`, `stripe-webhook`, `get-stripe-config`, `get-booking`
- ✅ SEO: meta tags, JSON-LD, sitemap auto-generation, robots.txt
- ✅ Admin dashboard at `/admin` (bookings, packages, analytics, settings)
- ✅ `.env` auto-managed by Lovable (do **not** create `.env.example` — Lovable injects `VITE_SUPABASE_*` automatically)

---

## Pre-launch checklist

### 1. Stripe (already set up via BYOK)
- [x] `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` set as Lovable Cloud secrets
- [ ] Switch from test keys (`pk_test_…` / `sk_test_…`) to live keys when ready
- [ ] In Stripe Dashboard → Webhooks, add endpoint:
  `https://lefoyhrldylcbbsiuwty.supabase.co/functions/v1/stripe-webhook`
  Subscribed events: `payment_intent.succeeded`, `payment_intent.payment_failed`
- [ ] Copy the new webhook signing secret and update `STRIPE_WEBHOOK_SECRET`
- [ ] Test with `4242 4242 4242 4242` (test mode) before going live

### 2. Admin account
- [ ] Visit `/admin/login`, click **Sign up**, and create your account.
  The first signup is automatically promoted to `admin` role.
- [ ] After signup, sign in and confirm you see the dashboard.

### 3. Packages
- [ ] In `/admin/packages`, create your real tour packages (or edit seeded ones).
- [ ] Set `deposit_percentage`, `max_capacity`, `highlights`, dates, and price for each.

### 4. Emails
- [ ] Set up sender domain via **Cloud → Emails** (e.g. `notify.yourdomain.com`).
  DNS records are added at your domain registrar.
- [ ] Once DNS verifies, scheduled cron + 5 transactional templates will activate.
- [ ] Toggle which emails to send from `/admin/notifications`.

### 5. SEO
- [ ] Update `BASE_URL` in `scripts/generate-sitemap.ts` to your production domain.
- [ ] Update Open Graph image, social handles, and brand copy in `index.html`.
- [ ] Submit `https://yourdomain.com/sitemap.xml` to Google Search Console.

### 6. Custom domain
- [ ] Settings → Domains → connect your domain (e.g. `andamanfiesta.com`).
- [ ] SSL is provisioned automatically by Lovable.

### 7. Publish
- [ ] Click **Publish** in the editor.
- [ ] Run end-to-end booking test on the live URL with a real (small) payment.
- [ ] Confirm: booking appears in `/admin/bookings`, transaction recorded, confirmation email arrives.

---

## What **NOT** to do

- ❌ Don't run the `schema.sql` from Prompt 5 — it would create duplicate `admin_users` tables and insecure RLS that would lock you out.
- ❌ Don't add SendGrid keys — emails go through Lovable's built-in infrastructure.
- ❌ Don't edit `.env`, `src/integrations/supabase/client.ts`, or `src/integrations/supabase/types.ts` — these are auto-generated.

---

## Support

If something looks wrong after publishing, check:
1. **Cloud → Edge Functions → Logs** for backend errors
2. **Cloud → Database → bookings** to verify a booking row was created
3. **Stripe Dashboard → Payments** to verify the charge went through
4. **Cloud → Emails** for email delivery status
