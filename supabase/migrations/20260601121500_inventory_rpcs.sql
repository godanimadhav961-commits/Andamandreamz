-- Inventory Locking and Transaction-safe RPCs

-- 1. Create a trigger function to handle automatic inventory adjustments when reservations change
CREATE OR REPLACE FUNCTION public.handle_inventory_reservation_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seg_rec RECORD;
  loop_date DATE;
  num_days INTEGER;
BEGIN
  -- We only handle hotel check-in slot adjustments and cab availability adjustments here
  -- For INSERT
  IF TG_OP = 'INSERT' THEN
    IF NEW.status = 'hold' OR NEW.status = 'confirmed' THEN
      -- Handle Hotel
      IF NEW.resource_type = 'hotel' THEN
        UPDATE public.hotel_checkin_slots
        SET available_rooms = available_rooms - 1
        WHERE hotel_id = NEW.resource_id AND date = NEW.reservation_date;
      
      -- Handle Cab
      ELSIF NEW.resource_type = 'cab' THEN
        -- Find overlapping availability slot
        SELECT s.start_time, s.end_time INTO seg_rec
        FROM public.itinerary_segments s
        WHERE s.segment_id = NEW.itinerary_segment_id;

        UPDATE public.cab_availability
        SET status = 'booked', booking_id = NEW.booking_id
        WHERE cab_id = NEW.resource_id 
          AND date = NEW.reservation_date
          AND start_time <= seg_rec.start_time::time
          AND end_time >= seg_rec.start_time::time
          AND status = 'available';
      END IF;
    END IF;

  -- For UPDATE (e.g. status changed from hold to confirmed, or hold to released)
  ELSIF TG_OP = 'UPDATE' THEN
    -- If status went from active (hold/confirmed) to inactive (released)
    IF (OLD.status = 'hold' OR OLD.status = 'confirmed') AND NEW.status = 'released' THEN
      IF NEW.resource_type = 'hotel' THEN
        UPDATE public.hotel_checkin_slots
        SET available_rooms = available_rooms + 1
        WHERE hotel_id = NEW.resource_id AND date = NEW.reservation_date;
      
      ELSIF NEW.resource_type = 'cab' THEN
        SELECT s.start_time, s.end_time INTO seg_rec
        FROM public.itinerary_segments s
        WHERE s.segment_id = NEW.itinerary_segment_id;

        UPDATE public.cab_availability
        SET status = 'available', booking_id = NULL
        WHERE cab_id = NEW.resource_id
          AND date = NEW.reservation_date
          AND start_time <= seg_rec.start_time::time
          AND end_time >= seg_rec.start_time::time
          AND status = 'booked';
      END IF;
    
    -- If status went from inactive (released) to active
    ELSIF OLD.status = 'released' AND (NEW.status = 'hold' OR NEW.status = 'confirmed') THEN
      IF NEW.resource_type = 'hotel' THEN
        UPDATE public.hotel_checkin_slots
        SET available_rooms = available_rooms - 1
        WHERE hotel_id = NEW.resource_id AND date = NEW.reservation_date;
      
      ELSIF NEW.resource_type = 'cab' THEN
        SELECT s.start_time, s.end_time INTO seg_rec
        FROM public.itinerary_segments s
        WHERE s.segment_id = NEW.itinerary_segment_id;

        UPDATE public.cab_availability
        SET status = 'booked', booking_id = NEW.booking_id
        WHERE cab_id = NEW.resource_id
          AND date = NEW.reservation_date
          AND start_time <= seg_rec.start_time::time
          AND end_time >= seg_rec.start_time::time
          AND status = 'available';
      END IF;
    END IF;

  -- For DELETE
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.status = 'hold' OR OLD.status = 'confirmed' THEN
      IF OLD.resource_type = 'hotel' THEN
        UPDATE public.hotel_checkin_slots
        SET available_rooms = available_rooms + 1
        WHERE hotel_id = OLD.resource_id AND date = OLD.reservation_date;
      
      ELSIF OLD.resource_type = 'cab' THEN
        SELECT s.start_time, s.end_time INTO seg_rec
        FROM public.itinerary_segments s
        WHERE s.segment_id = OLD.itinerary_segment_id;

        UPDATE public.cab_availability
        SET status = 'available', booking_id = NULL
        WHERE cab_id = OLD.resource_id
          AND date = OLD.reservation_date
          AND start_time <= seg_rec.start_time::time
          AND end_time >= seg_rec.start_time::time
          AND status = 'booked';
      END IF;
    END IF;
  END IF;

  RETURN NULL;
END;
$$;

-- Create the trigger
CREATE OR REPLACE TRIGGER trg_handle_inventory_reservation
AFTER INSERT OR UPDATE OR DELETE ON public.inventory_reservations
FOR EACH ROW EXECUTE FUNCTION public.handle_inventory_reservation_change();


-- 2. Conflict Checker Function (check_inventory_conflicts)
-- Scans itinerary segments and determines if any conflicts exist.
-- Returns structured conflict reports.
CREATE OR REPLACE FUNCTION public.check_inventory_conflicts(p_itinerary_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_itinerary RECORD;
  v_segment RECORD;
  v_conflict JSONB := '[]'::jsonb;
  v_capacity INTEGER;
  v_booked INTEGER;
  v_avail_rooms INTEGER;
  v_cab_avail_id UUID;
  v_loop_date DATE;
  v_duration INTEGER;
  v_alternatives JSONB;
BEGIN
  -- Get trip details
  SELECT * INTO v_itinerary FROM public.trip_itineraries WHERE itinerary_id = p_itinerary_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Itinerary not found');
  END IF;

  -- Loop through segments
  FOR v_segment IN 
    SELECT * FROM public.itinerary_segments 
    WHERE itinerary_id = p_itinerary_id 
    ORDER BY sort_order, start_time
  LOOP
    -- A. Check Ferry Seats
    IF v_segment.segment_type = 'ferry' THEN
      -- Get total seats and bookings
      SELECT f.capacity_seats INTO v_capacity
      FROM public.ferry_schedules fs
      JOIN public.ferry_services f ON fs.ferry_service_id = f.ferry_service_id
      WHERE fs.ferry_schedule_id = (v_segment.details->>'ferry_schedule_id')::uuid;

      -- Sum confirmed and active holds
      SELECT COALESCE(SUM(ti.traveler_count), 0) INTO v_booked
      FROM public.inventory_reservations r
      JOIN public.itinerary_segments s ON r.itinerary_segment_id = s.segment_id
      JOIN public.trip_itineraries ti ON s.itinerary_id = ti.itinerary_id
      WHERE r.resource_id = (v_segment.details->>'ferry_schedule_id')::uuid
        AND r.reservation_date = v_segment.start_time::date
        AND r.status IN ('hold', 'confirmed')
        AND (r.status = 'confirmed' OR r.hold_expires_at > now());

      IF v_capacity IS NULL OR v_booked + v_itinerary.traveler_count > v_capacity THEN
        -- Find alternative ferries on same route and day
        SELECT jsonb_agg(jsonb_build_object(
          'ferry_schedule_id', fs.ferry_schedule_id,
          'vessel_name', f.vessel_name,
          'departure_time', fs.departure_time,
          'arrival_time', fs.arrival_time
        )) INTO v_alternatives
        FROM public.ferry_schedules fs
        JOIN public.ferry_services f ON fs.ferry_service_id = f.ferry_service_id
        WHERE fs.route_id = (
          SELECT route_id FROM public.ferry_schedules 
          WHERE ferry_schedule_id = (v_segment.details->>'ferry_schedule_id')::uuid
        ) AND fs.ferry_schedule_id != (v_segment.details->>'ferry_schedule_id')::uuid
          AND fs.is_active = true;

        v_conflict := v_conflict || jsonb_build_object(
          'segment_id', v_segment.segment_id,
          'resource_type', 'ferry',
          'requested_time', v_segment.start_time,
          'message', 'Ferry capacity exceeded. Booked: ' || v_booked || '/' || v_capacity || ', Requested: ' || v_itinerary.traveler_count,
          'alternatives', COALESCE(v_alternatives, '[]'::jsonb)
        );
      END IF;

    -- B. Check Hotel Stays
    ELSIF v_segment.segment_type = 'hotel_checkin' THEN
      v_duration := EXTRACT(DAY FROM (v_segment.end_time - v_segment.start_time));
      IF v_duration = 0 THEN v_duration := 1; END IF;

      FOR i IN 0..(v_duration - 1) LOOP
        v_loop_date := (v_segment.start_time + (i * interval '1 day'))::date;
        
        SELECT available_rooms INTO v_avail_rooms
        FROM public.hotel_checkin_slots
        WHERE hotel_id = (v_segment.details->>'hotel_id')::uuid AND date = v_loop_date;

        IF v_avail_rooms IS NULL OR v_avail_rooms < 1 THEN
          -- Alternative hotels on the same island
          SELECT jsonb_agg(jsonb_build_object(
            'hotel_id', h.hotel_id,
            'name', h.name,
            'star_rating', h.star_rating,
            'base_price', h.base_price_per_night
          )) INTO v_alternatives
          FROM public.hotels h
          WHERE h.island_id = v_segment.origin_island_id
            AND h.hotel_id != (v_segment.details->>'hotel_id')::uuid
            AND h.is_active = true;

          v_conflict := v_conflict || jsonb_build_object(
            'segment_id', v_segment.segment_id,
            'resource_type', 'hotel',
            'requested_time', v_loop_date,
            'message', 'No rooms available at hotel on ' || v_loop_date,
            'alternatives', COALESCE(v_alternatives, '[]'::jsonb)
          );
          EXIT; -- One conflict per hotel block is sufficient
        END IF;
      END LOOP;

    -- C. Check Cab Slots
    ELSIF v_segment.segment_type = 'cab' THEN
      -- Find available cab on the island at that timing
      SELECT s.availability_id INTO v_cab_avail_id
      FROM public.cab_availability s
      WHERE s.cab_id = (v_segment.details->>'cab_id')::uuid
        AND s.date = v_segment.start_time::date
        AND s.start_time <= v_segment.start_time::time
        AND s.end_time >= v_segment.start_time::time
        AND s.status = 'available';

      IF v_cab_avail_id IS NULL THEN
        -- Alternative cabs available on the island
        SELECT jsonb_agg(jsonb_build_object(
          'cab_id', c.cab_id,
          'operator_name', c.operator_name,
          'vehicle_type', c.vehicle_type
        )) INTO v_alternatives
        FROM public.cab_availability a
        JOIN public.cabs c ON a.cab_id = c.cab_id
        WHERE c.island_id = v_segment.origin_island_id
          AND c.cab_id != (v_segment.details->>'cab_id')::uuid
          AND a.date = v_segment.start_time::date
          AND a.start_time <= v_segment.start_time::time
          AND a.end_time >= v_segment.start_time::time
          AND a.status = 'available';

        v_conflict := v_conflict || jsonb_build_object(
          'segment_id', v_segment.segment_id,
          'resource_type', 'cab',
          'requested_time', v_segment.start_time,
          'message', 'Selected cab is not available at this hour.',
          'alternatives', COALESCE(v_alternatives, '[]'::jsonb)
        );
      END IF;

    END IF;
  END LOOP;

  RETURN v_conflict;
END;
$$;


-- 3. Reserve Trip Inventory Function (reserve_trip_inventory)
-- Sets up hold reservations for an itinerary. Locks matching database rows to prevent race conditions.
CREATE OR REPLACE FUNCTION public.reserve_trip_inventory(
  p_itinerary_id UUID,
  p_booking_id UUID,
  p_hold_duration_minutes INTEGER DEFAULT 15
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_itinerary RECORD;
  v_segment RECORD;
  v_conflicts JSONB;
  v_hold_expires TIMESTAMPTZ;
  v_loop_date DATE;
  v_duration INTEGER;
  v_reservations_created INTEGER := 0;
BEGIN
  -- Begin transaction/lock section
  -- A. Lock the itineraries and bookings rows
  SELECT * INTO v_itinerary FROM public.trip_itineraries WHERE itinerary_id = p_itinerary_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Itinerary not found');
  END IF;

  -- B. Check for conflicts first (stable read is fine as we will lock row updates next)
  v_conflicts := public.check_inventory_conflicts(p_itinerary_id);
  IF jsonb_array_length(v_conflicts) > 0 THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'CONFLICT', 
      'conflicts', v_conflicts
    );
  END IF;

  -- C. Set hold expiration time
  v_hold_expires := now() + (p_hold_duration_minutes * interval '1 minute');

  -- D. Loop through segments and insert hold reservations (which will trigger availability changes)
  FOR v_segment IN 
    SELECT * FROM public.itinerary_segments 
    WHERE itinerary_id = p_itinerary_id 
    ORDER BY sort_order, start_time
  LOOP
    -- Lock underlying slots/schedules for transactional safety
    -- 1. Ferry
    IF v_segment.segment_type = 'ferry' THEN
      PERFORM 1 FROM public.ferry_services
      WHERE ferry_service_id = (
        SELECT ferry_service_id FROM public.ferry_schedules 
        WHERE ferry_schedule_id = (v_segment.details->>'ferry_schedule_id')::uuid
      ) FOR UPDATE;

      INSERT INTO public.inventory_reservations (
        booking_id, itinerary_segment_id, resource_type, resource_id, 
        reservation_date, status, hold_expires_at
      ) VALUES (
        p_booking_id, v_segment.segment_id, 'ferry', (v_segment.details->>'ferry_schedule_id')::uuid,
        v_segment.start_time::date, 'hold', v_hold_expires
      );
      v_reservations_created := v_reservations_created + 1;

    -- 2. Hotel stay check-in
    ELSIF v_segment.segment_type = 'hotel_checkin' THEN
      v_duration := EXTRACT(DAY FROM (v_segment.end_time - v_segment.start_time));
      IF v_duration = 0 THEN v_duration := 1; END IF;

      FOR i IN 0..(v_duration - 1) LOOP
        v_loop_date := (v_segment.start_time + (i * interval '1 day'))::date;
        
        -- Lock slot row
        PERFORM 1 FROM public.hotel_checkin_slots
        WHERE hotel_id = (v_segment.details->>'hotel_id')::uuid AND date = v_loop_date FOR UPDATE;

        INSERT INTO public.inventory_reservations (
          booking_id, itinerary_segment_id, resource_type, resource_id, 
          reservation_date, status, hold_expires_at
        ) VALUES (
          p_booking_id, v_segment.segment_id, 'hotel', (v_segment.details->>'hotel_id')::uuid,
          v_loop_date, 'hold', v_hold_expires
        );
        v_reservations_created := v_reservations_created + 1;
      END LOOP;

    -- 3. Cab segment
    ELSIF v_segment.segment_type = 'cab' THEN
      -- Lock the availability row
      PERFORM 1 FROM public.cab_availability
      WHERE cab_id = (v_segment.details->>'cab_id')::uuid
        AND date = v_segment.start_time::date
        AND start_time <= v_segment.start_time::time
        AND end_time >= v_segment.start_time::time
        AND status = 'available' FOR UPDATE;

      INSERT INTO public.inventory_reservations (
        booking_id, itinerary_segment_id, resource_type, resource_id, 
        reservation_date, status, hold_expires_at
      ) VALUES (
        p_booking_id, v_segment.segment_id, 'cab', (v_segment.details->>'cab_id')::uuid,
        v_segment.start_time::date, 'hold', v_hold_expires
      );
      v_reservations_created := v_reservations_created + 1;
    END IF;

  END LOOP;

  -- Return successfully created hold
  RETURN jsonb_build_object(
    'success', true, 
    'hold_expires_at', v_hold_expires,
    'reservations_created', v_reservations_created
  );
END;
$$;


-- 4. Confirm Trip Inventory Function (confirm_trip_inventory)
-- Converts holds to permanent reservations.
CREATE OR REPLACE FUNCTION public.confirm_trip_inventory(p_booking_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INTEGER;
BEGIN
  UPDATE public.inventory_reservations
  SET status = 'confirmed', hold_expires_at = NULL
  WHERE booking_id = p_booking_id AND status = 'hold';
  
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  
  RETURN jsonb_build_object('success', true, 'confirmed_count', v_updated);
END;
$$;


-- 5. Release Trip Inventory Function (release_trip_inventory)
-- Releases reservation locks, updating availability statuses.
CREATE OR REPLACE FUNCTION public.release_trip_inventory(p_booking_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_released INTEGER;
BEGIN
  -- Update reservation status to released, triggering trigger functions
  UPDATE public.inventory_reservations
  SET status = 'released'
  WHERE booking_id = p_booking_id AND (status = 'hold' OR status = 'confirmed');
  
  GET DIAGNOSTICS v_released = ROW_COUNT;

  -- Delete released reservations to clean up space
  DELETE FROM public.inventory_reservations
  WHERE booking_id = p_booking_id AND status = 'released';
  
  RETURN jsonb_build_object('success', true, 'released_count', v_released);
END;
$$;


-- 6. Cron Cleanup Function
-- Periodically checks and cleans up expired holds.
CREATE OR REPLACE FUNCTION public.cleanup_expired_holds()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expired_rec RECORD;
  v_count INTEGER := 0;
BEGIN
  -- Find expired holds and loop through booking ids to process release logic cleanly (firing triggers)
  FOR v_expired_rec IN 
    SELECT DISTINCT booking_id 
    FROM public.inventory_reservations 
    WHERE status = 'hold' AND hold_expires_at <= now()
  LOOP
    IF v_expired_rec.booking_id IS NOT NULL THEN
      PERFORM public.release_trip_inventory(v_expired_rec.booking_id);
      v_count := v_count + 1;
    END IF;
  END LOOP;
  
  RETURN v_count;
END;
$$;
