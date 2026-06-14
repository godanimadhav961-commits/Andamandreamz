-- Hardens logistics RLS so public visitors can browse catalogs, but cannot
-- read or mutate traveler itineraries, reservations, alerts, or operations data.

CREATE OR REPLACE FUNCTION public.admin_or_booking_guest(p_booking_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.bookings b
      WHERE b.booking_id = p_booking_id
        AND lower(b.guest_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

DROP POLICY IF EXISTS "Anyone can view itineraries" ON public.trip_itineraries;
DROP POLICY IF EXISTS "Anyone can update itineraries" ON public.trip_itineraries;
DROP POLICY IF EXISTS "Anyone can create itineraries" ON public.trip_itineraries;
DROP POLICY IF EXISTS "Admin manage itineraries" ON public.trip_itineraries;

DROP POLICY IF EXISTS "Anyone can create segments" ON public.itinerary_segments;
DROP POLICY IF EXISTS "Anyone can view segments" ON public.itinerary_segments;
DROP POLICY IF EXISTS "Anyone can update segments" ON public.itinerary_segments;
DROP POLICY IF EXISTS "Anyone can delete segments" ON public.itinerary_segments;

DROP POLICY IF EXISTS "Public view reservations" ON public.inventory_reservations;
DROP POLICY IF EXISTS "Admin manage reservations" ON public.inventory_reservations;

DROP POLICY IF EXISTS "Public view overrides" ON public.schedule_overrides;
DROP POLICY IF EXISTS "Admin manage schedule overrides" ON public.schedule_overrides;

DROP POLICY IF EXISTS "Public view traveler alerts" ON public.traveler_alerts;
DROP POLICY IF EXISTS "Admin manage traveler alerts" ON public.traveler_alerts;

DROP POLICY IF EXISTS "Public view booking upsells" ON public.booking_upsells;
DROP POLICY IF EXISTS "Admin manage booking upsells" ON public.booking_upsells;

DROP POLICY IF EXISTS "Admin manage payment events" ON public.provider_payment_events;

CREATE POLICY "Public create draft itineraries"
  ON public.trip_itineraries
  FOR INSERT
  TO public
  WITH CHECK (booking_id IS NULL AND status = 'draft');

CREATE POLICY "Admin or booking guest view itineraries"
  ON public.trip_itineraries
  FOR SELECT
  TO authenticated
  USING (public.admin_or_booking_guest(booking_id));

CREATE POLICY "Admin manage itineraries hardened"
  ON public.trip_itineraries
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public create draft itinerary segments"
  ON public.itinerary_segments
  FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.trip_itineraries ti
      WHERE ti.itinerary_id = itinerary_segments.itinerary_id
        AND ti.booking_id IS NULL
        AND ti.status = 'draft'
    )
  );

CREATE POLICY "Admin or booking guest view itinerary segments"
  ON public.itinerary_segments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.trip_itineraries ti
      WHERE ti.itinerary_id = itinerary_segments.itinerary_id
        AND public.admin_or_booking_guest(ti.booking_id)
    )
  );

CREATE POLICY "Admin manage itinerary segments hardened"
  ON public.itinerary_segments
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin manage reservations hardened"
  ON public.inventory_reservations
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Booking guest view reservations"
  ON public.inventory_reservations
  FOR SELECT
  TO authenticated
  USING (public.admin_or_booking_guest(booking_id));

CREATE POLICY "Admin manage schedule overrides hardened"
  ON public.schedule_overrides
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin manage traveler alerts hardened"
  ON public.traveler_alerts
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Booking guest view traveler alerts"
  ON public.traveler_alerts
  FOR SELECT
  TO authenticated
  USING (public.admin_or_booking_guest(booking_id));

CREATE POLICY "Admin manage booking upsells hardened"
  ON public.booking_upsells
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Booking guest view booking upsells"
  ON public.booking_upsells
  FOR SELECT
  TO authenticated
  USING (public.admin_or_booking_guest(booking_id));

CREATE POLICY "Admin manage provider payment events hardened"
  ON public.provider_payment_events
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
