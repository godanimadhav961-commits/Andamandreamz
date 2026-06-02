-- ================================================================
-- Prompt 20: Legal Terms Acceptance on Bookings
-- Captures explicit weather/ferry disclaimer acceptance at checkout.
-- ================================================================

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS terms_accepted       BOOLEAN     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS terms_accepted_at    TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS terms_version        TEXT,       -- semver, e.g. '1.0.0'
  ADD COLUMN IF NOT EXISTS accepted_ip          TEXT;       -- client IP captured at checkout

-- Also add to trip_itineraries for itinerary-based bookings
ALTER TABLE trip_itineraries
  ADD COLUMN IF NOT EXISTS terms_accepted       BOOLEAN     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS terms_accepted_at    TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS accepted_ip          TEXT;

-- Audit log for terms acceptance events
CREATE TABLE IF NOT EXISTS terms_acceptance_log (
  log_id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id       UUID        REFERENCES bookings(booking_id) ON DELETE CASCADE,
  itinerary_id     UUID        REFERENCES trip_itineraries(itinerary_id) ON DELETE CASCADE,
  terms_version    TEXT        NOT NULL DEFAULT '1.0.0',
  accepted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_ip      TEXT,
  user_agent       TEXT,
  CHECK (booking_id IS NOT NULL OR itinerary_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS terms_log_booking_idx ON terms_acceptance_log(booking_id);

GRANT SELECT, INSERT ON terms_acceptance_log TO service_role;
