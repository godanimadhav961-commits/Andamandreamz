-- Claim-ready hardening: draft tokens, unified overrides, inventory sync, exception rules, upsell validation

-- ─── Draft itinerary tokens (short-lived, server-issued) ───────────────────
CREATE TABLE IF NOT EXISTS public.draft_itinerary_tokens (
  token_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID NOT NULL REFERENCES public.trip_itineraries(itinerary_id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  used_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_draft_tokens_expires ON public.draft_itinerary_tokens(expires_at);
ALTER TABLE public.draft_itinerary_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages draft tokens"
  ON public.draft_itinerary_tokens FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Revoke public draft INSERT on itineraries (use edge function instead)
DROP POLICY IF EXISTS "Public create draft itineraries" ON public.trip_itineraries;
DROP POLICY IF EXISTS "Public create draft itinerary segments" ON public.itinerary_segments;

-- ─── Inventory sync audit log ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.inventory_sync_log (
  sync_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  synced_count INTEGER NOT NULL DEFAULT 0,
  stale_count INTEGER NOT NULL DEFAULT 0,
  errors JSONB NOT NULL DEFAULT '[]'::jsonb,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.inventory_sync_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin view inventory sync log"
  ON public.inventory_sync_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ─── Upsell compatibility rules ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.upsell_compatibility_rules (
  rule_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_category TEXT NOT NULL,
  incompatible_categories TEXT[] NOT NULL DEFAULT '{}',
  max_per_booking INTEGER NOT NULL DEFAULT 3,
  required_islands TEXT[] NOT NULL DEFAULT '{}',
  min_travelers INTEGER,
  max_travelers INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true
);

INSERT INTO public.upsell_compatibility_rules (offer_category, incompatible_categories, max_per_booking)
SELECT * FROM (VALUES
  ('room_upgrade', ARRAY['room_upgrade']::TEXT[], 1),
  ('ferry_upgrade', ARRAY['ferry_upgrade']::TEXT[], 1),
  ('vip_lounge', ARRAY['vip_lounge']::TEXT[], 1),
  ('activity', ARRAY[]::TEXT[], 3)
) AS v(offer_category, incompatible_categories, max_per_booking)
WHERE NOT EXISTS (
  SELECT 1 FROM public.upsell_compatibility_rules r WHERE r.offer_category = v.offer_category
);

ALTER TABLE public.upsell_compatibility_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read upsell rules"
  ON public.upsell_compatibility_rules FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Admin manage upsell rules"
  ON public.upsell_compatibility_rules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ─── Validate upsell selection server-side ────────────────────────────────────
CREATE OR REPLACE FUNCTION public.validate_upsell_selection(
  p_offer_ids UUID[],
  p_traveler_count INTEGER DEFAULT 1,
  p_islands TEXT[] DEFAULT '{}'
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_offer RECORD;
  v_category_counts JSONB := '{}'::jsonb;
  v_count INTEGER;
  v_rule RECORD;
  v_total NUMERIC := 0;
BEGIN
  IF p_offer_ids IS NULL OR array_length(p_offer_ids, 1) IS NULL THEN
    RETURN jsonb_build_object('valid', true, 'total', 0, 'offers', '[]'::jsonb);
  END IF;

  FOR v_offer IN
    SELECT o.offer_id, o.offer_name, o.price, o.category
    FROM public.upsell_offers o
    WHERE o.offer_id = ANY(p_offer_ids) AND o.is_active = true
  LOOP
  SELECT * INTO v_rule FROM public.upsell_compatibility_rules
    WHERE offer_category = v_offer.category AND is_active = true;

    IF v_rule IS NOT NULL THEN
      IF v_rule.min_travelers IS NOT NULL AND p_traveler_count < v_rule.min_travelers THEN
        RETURN jsonb_build_object('valid', false, 'error', format('Offer %s requires min %s travelers', v_offer.offer_name, v_rule.min_travelers));
      END IF;
      IF v_rule.max_travelers IS NOT NULL AND p_traveler_count > v_rule.max_travelers THEN
        RETURN jsonb_build_object('valid', false, 'error', format('Offer %s max %s travelers', v_offer.offer_name, v_rule.max_travelers));
      END IF;
      IF array_length(v_rule.required_islands, 1) > 0 AND NOT (v_rule.required_islands && p_islands) THEN
        RETURN jsonb_build_object('valid', false, 'error', format('Offer %s not available for selected islands', v_offer.offer_name));
      END IF;

      v_count := COALESCE((v_category_counts->>v_offer.category)::INTEGER, 0) + 1;
      v_category_counts := jsonb_set(v_category_counts, ARRAY[v_offer.category], to_jsonb(v_count));
      IF v_count > v_rule.max_per_booking THEN
        RETURN jsonb_build_object('valid', false, 'error', format('Max %s %s offers per booking', v_rule.max_per_booking, v_offer.category));
      END IF;
    END IF;

    v_total := v_total + v_offer.price;
  END LOOP;

  -- Verify all requested IDs were found (duplicate prevention)
  IF (SELECT COUNT(*) FROM public.upsell_offers WHERE offer_id = ANY(p_offer_ids) AND is_active = true)
     <> array_length(p_offer_ids, 1) THEN
    RETURN jsonb_build_object('valid', false, 'error', 'One or more upsell offers are invalid or inactive');
  END IF;

  RETURN jsonb_build_object('valid', true, 'total', v_total);
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_upsell_selection TO service_role;

-- ─── Unified schedule override RPC (ferry, cab, hotel, activity) ──────────────
CREATE OR REPLACE FUNCTION public.preview_schedule_override(
  p_resource_type TEXT,
  p_resource_id UUID,
  p_override_date DATE,
  p_new_start TIME WITHOUT TIME ZONE,
  p_new_end TIME WITHOUT TIME ZONE
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conflicts JSONB := '[]'::jsonb;
  v_affected INTEGER := 0;
BEGIN
  SELECT COUNT(*), jsonb_agg(jsonb_build_object(
    'segment_id', s.segment_id,
    'itinerary_id', s.itinerary_id,
    'old_start', s.start_time,
    'type', s.segment_type
  ))
  INTO v_affected, v_conflicts
  FROM public.itinerary_segments s
  WHERE s.segment_type = p_resource_type
    AND s.start_time::date = p_override_date
    AND (
      (p_resource_type = 'ferry' AND (s.details->>'ferry_schedule_id')::uuid = p_resource_id)
      OR (p_resource_type = 'cab' AND (s.details->>'cab_availability_id')::uuid = p_resource_id)
      OR (p_resource_type = 'hotel_checkin' AND (s.details->>'hotel_slot_id')::uuid = p_resource_id)
      OR (p_resource_type = 'activity' AND (s.details->>'activity_id')::text = p_resource_id::text)
    );

  RETURN jsonb_build_object(
    'affected_count', COALESCE(v_affected, 0),
    'conflicts', COALESCE(v_conflicts, '[]'::jsonb),
    'new_start', p_new_start,
    'new_end', p_new_end
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.apply_schedule_override(
  p_resource_type TEXT,
  p_resource_id UUID,
  p_override_date DATE,
  p_new_start TIME WITHOUT TIME ZONE,
  p_new_end TIME WITHOUT TIME ZONE,
  p_reason TEXT,
  p_applied_by UUID DEFAULT NULL,
  p_is_manual_exception BOOLEAN DEFAULT false,
  p_severity TEXT DEFAULT 'info'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_preview JSONB;
  v_override_id UUID;
  v_alerts_created INTEGER := 0;
  v_segment RECORD;
  v_new_start_ts TIMESTAMPTZ;
  v_new_end_ts TIMESTAMPTZ;
BEGIN
  -- Manual exception safety rules
  IF p_is_manual_exception THEN
    IF p_applied_by IS NULL THEN
      RETURN jsonb_build_object('success', false, 'error', 'Staff ID required for manual exceptions');
    END IF;
    IF length(trim(p_reason)) < 10 THEN
      RETURN jsonb_build_object('success', false, 'error', 'Manual exceptions require a detailed reason (min 10 chars)');
    END IF;
    IF p_severity NOT IN ('info', 'warning', 'critical') THEN
      RETURN jsonb_build_object('success', false, 'error', 'Invalid severity level');
    END IF;
  ELSE
    IF length(trim(p_reason)) < 3 THEN
      RETURN jsonb_build_object('success', false, 'error', 'Reason is required');
    END IF;
  END IF;

  IF p_new_start >= p_new_end THEN
    RETURN jsonb_build_object('success', false, 'error', 'Start must be before end');
  END IF;

  v_preview := public.preview_schedule_override(p_resource_type, p_resource_id, p_override_date, p_new_start, p_new_end);
  v_new_start_ts := (p_override_date || ' ' || p_new_start)::TIMESTAMPTZ;
  v_new_end_ts := (p_override_date || ' ' || p_new_end)::TIMESTAMPTZ;

  -- Ferry overrides delegate to existing RPC for downstream cab/hotel recalculation
  IF p_resource_type = 'ferry' THEN
    RETURN public.apply_ferry_override(
      p_resource_id, p_override_date, p_new_start, p_new_end,
      p_reason, p_applied_by, p_is_manual_exception
    );
  END IF;

  INSERT INTO public.schedule_overrides (
    resource_type, resource_id, override_date,
    start_time_override, end_time_override,
    reason, applied_by, is_manual_exception
  ) VALUES (
    p_resource_type, p_resource_id, p_override_date,
    p_new_start, p_new_end, p_reason, p_applied_by, p_is_manual_exception
  ) RETURNING override_id INTO v_override_id;

  FOR v_segment IN
    SELECT s.segment_id, s.itinerary_id, ti.booking_id
    FROM public.itinerary_segments s
    JOIN public.trip_itineraries ti ON s.itinerary_id = ti.itinerary_id
    WHERE s.segment_type = p_resource_type
      AND s.start_time::date = p_override_date
      AND (
        (p_resource_type = 'cab' AND (s.details->>'cab_availability_id')::uuid = p_resource_id)
        OR (p_resource_type = 'hotel_checkin' AND (s.details->>'hotel_slot_id')::uuid = p_resource_id)
        OR (p_resource_type = 'activity' AND (s.details->>'activity_id')::text = p_resource_id::text)
      )
    FOR UPDATE OF s
  LOOP
    UPDATE public.itinerary_segments
    SET start_time = v_new_start_ts, end_time = v_new_end_ts, updated_at = now()
    WHERE segment_id = v_segment.segment_id;

    IF v_segment.booking_id IS NOT NULL THEN
      INSERT INTO public.traveler_alerts (booking_id, itinerary_segment_id, alert_type, message, severity)
      VALUES (
        v_segment.booking_id, v_segment.segment_id, 'override',
        format('Your %s schedule updated to %s–%s. Reason: %s', p_resource_type, p_new_start, p_new_end, p_reason),
        CASE WHEN p_is_manual_exception THEN p_severity ELSE 'info' END
      );
      v_alerts_created := v_alerts_created + 1;
    END IF;
  END LOOP;

  -- Audit trail for manual exceptions
  IF p_is_manual_exception THEN
    INSERT INTO public.schedule_overrides (
      resource_type, resource_id, override_date, reason, applied_by, is_manual_exception,
      affected_segments
    ) VALUES (
      'audit', p_resource_id, p_override_date,
      format('MANUAL_EXCEPTION: %s [severity=%s]', p_reason, p_severity),
      p_applied_by, true, v_preview
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'override_id', v_override_id,
    'preview', v_preview,
    'alerts_created', v_alerts_created
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.preview_schedule_override TO authenticated;
GRANT EXECUTE ON FUNCTION public.apply_schedule_override TO authenticated;

-- ─── Inventory audit view ─────────────────────────────────────────────────────
CREATE OR REPLACE VIEW public.inventory_audit_summary AS
SELECT
  'ferry' AS resource_type,
  fs.ferry_schedule_id AS resource_id,
  fs.available_seats AS available_units,
  fs.updated_at AS last_updated,
  CASE WHEN fs.updated_at < now() - INTERVAL '24 hours' THEN true ELSE false END AS is_stale
FROM public.ferry_schedules fs WHERE fs.is_active = true
UNION ALL
SELECT
  'cab', ca.availability_id, ca.available_seats, ca.updated_at,
  CASE WHEN ca.updated_at < now() - INTERVAL '24 hours' THEN true ELSE false END
FROM public.cab_availability ca
UNION ALL
SELECT
  'hotel', hr.slot_id, hr.available_rooms, hr.updated_at,
  CASE WHEN hr.updated_at < now() - INTERVAL '24 hours' THEN true ELSE false END
FROM public.hotel_room_slots hr;
