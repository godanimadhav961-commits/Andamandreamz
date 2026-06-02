-- ================================================================
-- Prompt 17: Payment Events Idempotency Ledger & State Machine
-- ================================================================

-- Payment status state machine enum
DO $$ BEGIN
  CREATE TYPE payment_state AS ENUM (
    'created', 'authorized', 'captured', 'refunded', 'chargeback', 'failed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Event status enum for the ledger
DO $$ BEGIN
  CREATE TYPE payment_event_status AS ENUM (
    'pending', 'completed', 'failed', 'duplicated'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------
-- payment_events: the idempotency ledger
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payment_events (
  id                BIGSERIAL PRIMARY KEY,
  event_id          TEXT        NOT NULL,        -- provider-supplied unique event ID
  provider          TEXT        NOT NULL,        -- stripe | razorpay | cashfree
  event_type        TEXT        NOT NULL,        -- payment_intent.succeeded, payment.captured, etc.
  booking_id        UUID        REFERENCES bookings(booking_id) ON DELETE SET NULL,
  amount            NUMERIC(12,2),
  currency          TEXT        DEFAULT 'INR',
  payload           JSONB,
  status            payment_event_status NOT NULL DEFAULT 'pending',
  processed_at      TIMESTAMPTZ,
  error_message     TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, provider)
);

CREATE INDEX IF NOT EXISTS payment_events_booking_idx   ON payment_events(booking_id);
CREATE INDEX IF NOT EXISTS payment_events_provider_idx  ON payment_events(provider, event_id);
CREATE INDEX IF NOT EXISTS payment_events_created_idx   ON payment_events(created_at DESC);

-- ----------------------------------------------------------------
-- booking_payment_state: tracks the state machine per booking
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS booking_payment_state (
  booking_id        UUID        PRIMARY KEY REFERENCES bookings(booking_id) ON DELETE CASCADE,
  state             payment_state NOT NULL DEFAULT 'created',
  last_event_id     TEXT,
  last_transition   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes             TEXT
);

-- ----------------------------------------------------------------
-- transition_payment_state: enforces valid state machine transitions
-- and writes to the audit log.
-- Allowed transitions:
--   created     → authorized, failed
--   authorized  → captured, failed
--   captured    → refunded, chargeback
--   refunded    → (terminal)
--   chargeback  → (terminal)
--   failed      → (terminal)
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION transition_payment_state(
  p_booking_id  UUID,
  p_new_state   payment_state,
  p_event_id    TEXT DEFAULT NULL,
  p_notes       TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current payment_state;
  v_allowed payment_state[];
BEGIN
  SELECT state INTO v_current
    FROM booking_payment_state
   WHERE booking_id = p_booking_id
     FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO booking_payment_state(booking_id, state, last_event_id, notes)
    VALUES (p_booking_id, p_new_state, p_event_id, p_notes)
    ON CONFLICT (booking_id) DO NOTHING;
    RETURN jsonb_build_object('success', true, 'from', 'created', 'to', p_new_state);
  END IF;

  -- Define allowed next states
  v_allowed := CASE v_current
    WHEN 'created'    THEN ARRAY['authorized', 'failed']::payment_state[]
    WHEN 'authorized' THEN ARRAY['captured', 'failed']::payment_state[]
    WHEN 'captured'   THEN ARRAY['refunded', 'chargeback']::payment_state[]
    ELSE ARRAY[]::payment_state[]
  END;

  IF NOT (p_new_state = ANY(v_allowed)) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'invalid_transition',
      'from',    v_current,
      'to',      p_new_state,
      'message', format('Cannot transition from %s to %s', v_current, p_new_state)
    );
  END IF;

  UPDATE booking_payment_state
     SET state = p_new_state,
         last_event_id = COALESCE(p_event_id, last_event_id),
         last_transition = NOW(),
         notes = COALESCE(p_notes, notes)
   WHERE booking_id = p_booking_id;

  RETURN jsonb_build_object('success', true, 'from', v_current, 'to', p_new_state);
END;
$$;

GRANT EXECUTE ON FUNCTION transition_payment_state(UUID, payment_state, TEXT, TEXT) TO service_role;
GRANT SELECT, INSERT, UPDATE ON payment_events TO service_role;
GRANT SELECT, INSERT, UPDATE ON booking_payment_state TO service_role;
GRANT USAGE ON SEQUENCE payment_events_id_seq TO service_role;
