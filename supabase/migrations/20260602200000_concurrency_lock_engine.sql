-- ================================================================
-- Prompt 15: Concurrency-Hardened Booking Lock Engine
-- Uses SELECT...FOR UPDATE with 5-second lock_timeout to prevent
-- double-bookings under high concurrency.
-- ================================================================

-- Add columns to inventory tables if not already present
ALTER TABLE cab_availability
  ADD COLUMN IF NOT EXISTS available_seats INTEGER NOT NULL DEFAULT 4;

ALTER TABLE hotel_checkin_slots
  ADD COLUMN IF NOT EXISTS available_rooms INTEGER NOT NULL DEFAULT 10;

-- ----------------------------------------------------------------
-- finalize_booking_locked: acquires row-level locks, validates
-- availability, decrements inventory, and returns a clean JSON result.
-- Call this inside a transaction immediately before confirming payment.
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION finalize_booking_locked(
  p_booking_id           UUID,
  p_cab_availability_ids UUID[],
  p_hotel_slot_ids       UUID[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cab         RECORD;
  v_hotel       RECORD;
  v_locked_cabs UUID[] := '{}';
  v_locked_hotels UUID[] := '{}';
BEGIN
  -- Abort quickly if another transaction holds the lock for > 5 seconds
  SET LOCAL lock_timeout = '5s';

  -- ---- Lock cab rows ----
  IF array_length(p_cab_availability_ids, 1) > 0 THEN
    FOR v_cab IN
      SELECT availability_id, available_seats, route_id
        FROM cab_availability
       WHERE availability_id = ANY(p_cab_availability_ids)
         FOR UPDATE
    LOOP
      IF v_cab.available_seats <= 0 THEN
        RETURN jsonb_build_object(
          'success',       false,
          'error',         'sold_out',
          'resource_type', 'cab',
          'resource_id',   v_cab.availability_id,
          'message',       'Cab is fully booked for this slot. Please choose another time.'
        );
      END IF;
      v_locked_cabs := v_locked_cabs || v_cab.availability_id;
    END LOOP;
  END IF;

  -- ---- Lock hotel rows ----
  IF array_length(p_hotel_slot_ids, 1) > 0 THEN
    FOR v_hotel IN
      SELECT slot_id, available_rooms, hotel_id, checkin_date
        FROM hotel_checkin_slots
       WHERE slot_id = ANY(p_hotel_slot_ids)
         FOR UPDATE
    LOOP
      IF v_hotel.available_rooms <= 0 THEN
        RETURN jsonb_build_object(
          'success',       false,
          'error',         'sold_out',
          'resource_type', 'hotel_slot',
          'resource_id',   v_hotel.slot_id,
          'message',       format('Hotel is fully booked for check-in on %s. Please choose another property.', v_hotel.checkin_date)
        );
      END IF;
      v_locked_hotels := v_locked_hotels || v_hotel.slot_id;
    END LOOP;
  END IF;

  -- ---- Decrement inventory ----
  IF array_length(v_locked_cabs, 1) > 0 THEN
    UPDATE cab_availability
       SET available_seats = available_seats - 1
     WHERE availability_id = ANY(v_locked_cabs);
  END IF;

  IF array_length(v_locked_hotels, 1) > 0 THEN
    UPDATE hotel_checkin_slots
       SET available_rooms = available_rooms - 1
     WHERE slot_id = ANY(v_locked_hotels);
  END IF;

  -- ---- Link reservation to booking ----
  UPDATE inventory_reservations
     SET status = 'confirmed',
         booking_id = p_booking_id
   WHERE booking_id = p_booking_id
     AND status = 'held';

  RETURN jsonb_build_object('success', true);

EXCEPTION
  WHEN lock_not_available THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'timeout',
      'message', 'Another booking is finalizing this slot. Please retry in a few seconds.'
    );
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error',   'internal',
      'message', SQLERRM
    );
END;
$$;

-- Grant to service role used by edge functions
GRANT EXECUTE ON FUNCTION finalize_booking_locked(UUID, UUID[], UUID[]) TO service_role;

-- ----------------------------------------------------------------
-- Concurrency stress-test script (10 parallel sessions, 1 seat left)
-- Run this manually in psql or Supabase SQL editor to validate.
-- ----------------------------------------------------------------
-- The test expects a pre-existing cab_availability row whose
-- available_seats = 1. It runs 10 concurrent attempts and asserts
-- exactly 1 succeeds.  See tests/concurrency_lock_test.sql.
-- ----------------------------------------------------------------
