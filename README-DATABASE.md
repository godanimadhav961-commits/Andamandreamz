# Database Reference — Andaman Fiesta

This project runs on **Lovable Cloud** (managed Supabase). The schema below is the actual live schema. All changes are managed through Lovable migrations — do **not** apply raw SQL files outside the migration system.

---

## Tables

### `packages` — Tour packages on offer
| Column | Type | Notes |
|---|---|---|
| `package_id` | uuid (PK) | |
| `package_name` | text | |
| `description` | text | |
| `duration_days` | integer | |
| `price` | numeric | INR |
| `deposit_percentage` | integer | Default 50 |
| `max_capacity` | integer | |
| `image_url` | text | |
| `highlights` | text[] | |
| `included_activities` | text[] | |
| `available_dates_start/end` | date | |
| `is_active` | boolean | |
| `created_at`, `updated_at` | timestamptz | |

**RLS:** public can `SELECT` active packages. Admins (`has_role(uid,'admin')`) can do everything.

### `bookings` — Customer bookings
| Column | Type | Notes |
|---|---|---|
| `booking_id` | uuid (PK) | |
| `guest_name`, `guest_email`, `guest_phone` | text | |
| `package_id` | uuid | |
| `check_in_date`, `check_out_date` | date | |
| `total_price`, `deposit_paid_amount`, `balance_due` | numeric | |
| `payment_status` | text | `PENDING` / `DEPOSIT_PAID` / `BALANCE_DUE` / `FULLY_PAID` / `REFUNDED` |
| `booking_status` | text | `PENDING` / `CONFIRMED` / `COMPLETED` / `CANCELLED` |
| `stripe_payment_intent_id` | text | |
| `notes`, `special_requests`, `admin_notes` | text | |
| `email_confirmation_sent_at`, `reminder_sent_at`, `itinerary_sent_at`, `review_requested_at` | timestamptz | Set by cron once each email goes out |
| `created_at`, `updated_at` | timestamptz | |

**RLS:** admin-only for `SELECT` / `UPDATE` / `DELETE`. Inserts come from the `create-payment-intent` Edge Function (service-role), so no INSERT policy is needed.

### `transactions` — Payment events
| Column | Type | Notes |
|---|---|---|
| `transaction_id` | uuid (PK) | |
| `booking_id` | uuid | |
| `amount` | numeric | |
| `currency` | text | `INR` |
| `payment_method` | text | `STRIPE_CARD` |
| `stripe_transaction_id` | text | charge id |
| `status` | text | `PENDING` / `SUCCESS` / `FAILED` / `REFUNDED` |

**RLS:** admin-only. Inserts come from the `stripe-webhook` Edge Function (service-role).

### `user_roles` — RBAC
| Column | Type | Notes |
|---|---|---|
| `user_id` | uuid | references `auth.users` |
| `role` | enum `app_role` | `admin` / `user` |

**Trigger:** `handle_new_user()` runs on `auth.users` insert — first signup → `admin`, everyone else → `user`.

**Function:** `has_role(_user_id, _role)` is `SECURITY DEFINER` and used inside all RLS policies to avoid recursion.

### `admin_settings` — Notification toggles
Single-row config used by the `/admin/notifications` page.

---

## Why no `admin_users` / `email_templates` / `email_logs`?

The Prompt 5 schema asks for tables that are **already replaced** by better-integrated equivalents:

| Prompt 5 wanted | Actual implementation |
|---|---|
| `admin_users` with `password_hash` | Lovable Cloud auth (`auth.users`) + `user_roles` table. Passwords are never stored in your schema. |
| `email_templates` table | Lovable Email templates live in `supabase/functions/_shared/transactional-email-templates/*.tsx` (React Email). Editable from `/admin/notifications`. |
| `email_logs` table | Lovable's built-in `email_send_log` (auto-created by the email infra) with status, retries, suppression, bounces. |

Using the Prompt 5 schema would have introduced insecure RLS (`auth.uid() = (SELECT admin_id FROM admin_users LIMIT 1)` is trivially bypassable and recursive) and parallel dead-code tables.

---

## Sample data

3 starter packages are already inserted (3-day diving, honeymoon, adventure). Edit or replace them from `/admin/packages`.
