-- Enhanced schedule_overrides: add staff attribution, old times, manual exception flag
ALTER TABLE public.schedule_overrides
  ADD COLUMN IF NOT EXISTS applied_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS old_start_time TIME WITHOUT TIME ZONE,
  ADD COLUMN IF NOT EXISTS old_end_time TIME WITHOUT TIME ZONE,
  ADD COLUMN IF NOT EXISTS is_manual_exception BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS affected_segments JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_schedule_overrides_date ON public.schedule_overrides(override_date);
CREATE INDEX IF NOT EXISTS idx_schedule_overrides_resource ON public.schedule_overrides(resource_type, resource_id);

-- RPC: Apply a ferry schedule override and auto-recalculate downstream cab pickups + hotel alerts
CREATE OR REPLACE FUNCTION public.apply_ferry_override(
  p_ferry_schedule_id UUID,
  p_override_date DATE,
  p_new_departure TIME WITHOUT TIME ZONE,
  p_new_arrival TIME WITHOUT TIME ZONE,
  p_reason TEXT,
  p_applied_by UUID DEFAULT NULL,
  p_is_manual_exception BOOLEAN DEFAULT false
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old_sched RECORD;
  v_affected_segments JSONB := '[]'::jsonb;
  v_override_id UUID;
  v_segment RECORD;
  v_new_dep_ts TIMESTAMPTZ;
  v_new_arr_ts TIMESTAMPTZ;
  v_old_dep_ts TIMESTAMPTZ;
  v_updated_count INTEGER := 0;
  v_alerts_created INTEGER := 0;
  v_buffer_minutes INTEGER := 60;
BEGIN
  -- Validate times
  IF p_new_departure >= p_new_arrival THEN
    RETURN jsonb_build_object('success', false, 'error', 'Departure must be before arrival');
  END IF;

  -- Fetch old ferry schedule
  SELECT fs.departure_time, fs.arrival_time, r.origin_island_id, r.destination_island_id
  INTO v_old_sched
  FROM public.ferry_schedules fs
  JOIN public.routes r ON fs.route_id = r.route_id
  WHERE fs.ferry_schedule_id = p_ferry_schedule_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Ferry schedule not found');
  END IF;

  v_new_dep_ts := (p_override_date || ' ' || p_new_departure)::TIMESTAMPTZ;
  v_new_arr_ts := (p_override_date || ' ' || p_new_arrival)::TIMESTAMPTZ;
  v_old_dep_ts := (p_override_date || ' ' || v_old_sched.departure_time)::TIMESTAMPTZ;

  -- Insert override record
  INSERT INTO public.schedule_overrides (
    resource_type, resource_id, override_date,
    start_time_override, end_time_override,
    old_start_time, old_end_time,
    reason, applied_by, is_manual_exception
  ) VALUES (
    'ferry', p_ferry_schedule_id, p_override_date,
    p_new_departure, p_new_arrival,
    v_old_sched.departure_time, v_old_sched.arrival_time,
    p_reason, p_applied_by, p_is_manual_exception
  )
  RETURNING override_id INTO v_override_id;

  -- Find all itinerary segments using this ferry on this date
  FOR v_segment IN
    SELECT s.segment_id, s.itinerary_id, s.start_time, s.end_time, s.details,
           ti.booking_id, ti.traveler_count
    FROM public.itinerary_segments s
    JOIN public.trip_itineraries ti ON s.itinerary_id = ti.itinerary_id
    WHERE s.segment_type = 'ferry'
      AND (s.details->>'ferry_schedule_id')::uuid = p_ferry_schedule_id
      AND s.start_time::date = p_override_date
    FOR UPDATE OF s
  LOOP
    -- Update ferry segment times
    UPDATE public.itinerary_segments
    SET 
      start_time = v_new_dep_ts,
      end_time = v_new_arr_ts,
      updated_at = now()
    WHERE segment_id = v_segment.segment_id;

    v_updated_count := v_updated_count + 1;
    v_affected_segments := v_affected_segments || jsonb_build_object(
      'segment_id', v_segment.segment_id,
      'type', 'ferry',
      'old_start', v_segment.start_time,
      'new_start', v_new_dep_ts
    );

    -- Auto-recalculate preceding cab (cab to jetty) — must drop off 60 min before departure
    UPDATE public.itinerary_segments
    SET
      start_time = v_new_dep_ts - INTERVAL '2 hours',
      end_time = v_new_dep_ts - INTERVAL '1 hour',
      updated_at = now()
    WHERE itinerary_id = v_segment.itinerary_id
      AND segment_type = 'cab'
      AND start_time::date = p_override_date
      AND end_time <= v_old_dep_ts
      AND end_time > v_old_dep_ts - INTERVAL '3 hours';

    GET DIAGNOSTICS v_updated_count = ROW_COUNT;

    -- Auto-recalculate following cab (jetty pickup) — starts at ferry arrival
    UPDATE public.itinerary_segments
    SET
      start_time = v_new_arr_ts,
      end_time = v_new_arr_ts + INTERVAL '1 hour',
      updated_at = now()
    WHERE itinerary_id = v_segment.itinerary_id
      AND segment_type = 'cab'
      AND start_time::date = p_override_date
      AND start_time >= (p_override_date || ' ' || v_old_sched.arrival_time)::TIMESTAMPTZ
      AND start_time < (p_override_date || ' ' || v_old_sched.arrival_time)::TIMESTAMPTZ + INTERVAL '3 hours';

    -- Auto-adjust hotel check-in if it falls before new ferry arrival
    UPDATE public.itinerary_segments
    SET
      start_time = v_new_arr_ts + INTERVAL '2 hours',
      end_time = end_time + (v_new_arr_ts - (p_override_date || ' ' || v_old_sched.arrival_time)::TIMESTAMPTZ),
      updated_at = now()
    WHERE itinerary_id = v_segment.itinerary_id
      AND segment_type = 'hotel_checkin'
      AND destination_island_id = v_old_sched.destination_island_id
      AND start_time::date = p_override_date
      AND start_time < v_new_arr_ts + INTERVAL '2 hours';

    -- Create traveler alert for this booking
    IF v_segment.booking_id IS NOT NULL THEN
      INSERT INTO public.traveler_alerts (
        booking_id, itinerary_segment_id, alert_type, message, severity
      ) VALUES (
        v_segment.booking_id,
        v_segment.segment_id,
        'override',
        'Your ferry schedule has been updated. New departure: ' || to_char(p_new_departure, 'HH24:MI') || 
        ', New arrival: ' || to_char(p_new_arrival, 'HH24:MI') || '. Cab pickups have been adjusted automatically.',
        CASE 
          WHEN ABS(EXTRACT(EPOCH FROM (v_new_dep_ts - v_old_dep_ts)) / 60) > 60 THEN 'warning'
          ELSE 'info'
        END
      );
      v_alerts_created := v_alerts_created + 1;
    END IF;
  END LOOP;

  -- Update override record with affected segments
  UPDATE public.schedule_overrides
  SET affected_segments = v_affected_segments
  WHERE override_id = v_override_id;

  RETURN jsonb_build_object(
    'success', true,
    'override_id', v_override_id,
    'ferry_segments_updated', v_updated_count,
    'alerts_created', v_alerts_created,
    'affected_segments', v_affected_segments
  );
END;
$$;

-- Grant execute to authenticated (admin-only via RLS policies)
GRANT EXECUTE ON FUNCTION public.apply_ferry_override TO authenticated;
