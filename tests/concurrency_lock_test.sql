-- ================================================================
-- Prompt 15: Concurrency Lock Engine — Stress Test
-- Simulates 10 concurrent booking attempts for 1 remaining seat.
-- Run this in psql with \i tests/concurrency_lock_test.sql
--
-- Expected: exactly 1 success, 9 failures (sold_out or timeout).
-- ================================================================

-- Setup: create a test cab with exactly 1 seat available
DO $$
DECLARE
  v_cab_id UUID;
  v_results JSONB[] := '{}';
  v_result  JSONB;
  v_success_count INT := 0;
  v_fail_count INT := 0;
  v_i INT;
BEGIN
  RAISE NOTICE '=== Concurrency Lock Engine Test ===';

  -- Insert a single cab availability row with 1 seat
  INSERT INTO cab_availability (available_seats)
  VALUES (1)
  RETURNING availability_id INTO v_cab_id;

  RAISE NOTICE 'Created test cab_availability row: %', v_cab_id;
  RAISE NOTICE 'Initial available_seats: 1';
  RAISE NOTICE 'Simulating 10 sequential attempts (true parallel requires pgbench or pg_background)';

  -- Note: In a single session we cannot truly run parallel transactions.
  -- This test validates the logic sequentially. For true parallel testing,
  -- use pgbench or the companion Python script: tests/concurrency_pgbench.py
  FOR v_i IN 1..10 LOOP
    BEGIN
      v_result := finalize_booking_locked(
        gen_random_uuid(),  -- booking_id
        ARRAY[v_cab_id],    -- cab_availability_ids
        ARRAY[]::UUID[]     -- hotel_slot_ids
      );

      IF (v_result->>'success')::boolean THEN
        v_success_count := v_success_count + 1;
        RAISE NOTICE '[%] SUCCESS: seat acquired', v_i;
      ELSE
        v_fail_count := v_fail_count + 1;
        RAISE NOTICE '[%] REJECTED: % — %', v_i, v_result->>'error', v_result->>'message';
      END IF;
    EXCEPTION WHEN OTHERS THEN
      v_fail_count := v_fail_count + 1;
      RAISE NOTICE '[%] EXCEPTION: %', v_i, SQLERRM;
    END;
  END LOOP;

  RAISE NOTICE '---';
  RAISE NOTICE 'Successes: %  (expected: 1)', v_success_count;
  RAISE NOTICE 'Failures:  %  (expected: 9)', v_fail_count;

  -- Verify final state: exactly 0 seats remaining
  DECLARE v_final_seats INT;
  BEGIN
    SELECT available_seats INTO v_final_seats
      FROM cab_availability
     WHERE availability_id = v_cab_id;
    RAISE NOTICE 'Final available_seats: % (expected: 0)', v_final_seats;
  END;

  ASSERT v_success_count = 1, format('Expected 1 success, got %', v_success_count);
  ASSERT v_fail_count = 9,    format('Expected 9 failures, got %', v_fail_count);

  -- Cleanup
  DELETE FROM cab_availability WHERE availability_id = v_cab_id;
  RAISE NOTICE '=== Test PASSED ===';
END $$;
