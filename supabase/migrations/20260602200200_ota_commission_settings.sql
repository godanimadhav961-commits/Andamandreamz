-- ================================================================
-- Prompt 18: OTA Commission Configuration & Yield Settings
-- ================================================================

CREATE TABLE IF NOT EXISTS ota_commission_config (
  config_id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  key                 TEXT        NOT NULL UNIQUE,  -- 'default_ota_rate', 'mmit_rate', etc.
  label               TEXT        NOT NULL,
  value_pct           NUMERIC(5,2) NOT NULL,        -- e.g. 18.00 = 18%
  applies_to          TEXT,                         -- 'all' | hotel_id | package_id
  notes               TEXT,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by          UUID        REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Default OTA commission rate seeds
INSERT INTO ota_commission_config (key, label, value_pct, applies_to, notes)
VALUES
  ('default_ota_rate',   'Default OTA Commission Rate',    18.00, 'all',    'MakeMyTrip / Booking.com typical rate'),
  ('mmt_rate',           'MakeMyTrip Commission',          18.00, 'all',    NULL),
  ('booking_com_rate',   'Booking.com Commission',         15.00, 'all',    NULL),
  ('cleartrip_rate',     'Cleartrip Commission',           12.00, 'all',    NULL),
  ('payment_gateway_fee','Payment Gateway Fee (avg)',       2.00, 'all',    'Stripe/Razorpay blended rate')
ON CONFLICT (key) DO NOTHING;

-- Per-package cost tracking for true margin calculation
CREATE TABLE IF NOT EXISTS package_direct_costs (
  cost_id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id       UUID        REFERENCES packages(package_id) ON DELETE CASCADE,
  cost_type        TEXT        NOT NULL,    -- 'hotel_wholesale', 'ferry', 'cab', 'activity', 'misc'
  label            TEXT        NOT NULL,
  amount           NUMERIC(12,2) NOT NULL,
  currency         TEXT        DEFAULT 'INR',
  valid_from       DATE,
  valid_to         DATE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pkg_costs_package_idx ON package_direct_costs(package_id);

-- View: true margin per booking
CREATE OR REPLACE VIEW v_booking_true_margin AS
SELECT
  b.booking_id,
  b.guest_name,
  b.created_at::DATE                                     AS booking_date,
  p.package_name,
  COALESCE(b.deposit_paid_amount, 0)                     AS collected_amount,
  COALESCE(p.price, 0)                                   AS package_price,
  -- OTA commission if booked via OTA
  ROUND(COALESCE(p.price, 0) * 18 / 100, 2)             AS ota_commission_equivalent,
  -- Gross revenue minus OTA = direct net advantage
  ROUND(COALESCE(p.price, 0) * (1 - 18.0/100), 2)       AS direct_net_equivalent,
  -- Gateway fee (2%)
  ROUND(COALESCE(b.deposit_paid_amount, 0) * 2 / 100, 2) AS gateway_fee,
  b.booking_status,
  b.payment_status
FROM bookings b
LEFT JOIN packages p ON p.package_id = b.package_id;

GRANT SELECT ON v_booking_true_margin TO service_role;
GRANT SELECT, INSERT, UPDATE ON ota_commission_config TO service_role;
GRANT SELECT, INSERT, UPDATE ON package_direct_costs TO service_role;
