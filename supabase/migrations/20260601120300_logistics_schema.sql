-- Logistics Schema Migration

-- 1. Create islands table
CREATE TABLE IF NOT EXISTS public.islands (
  island_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE CHECK (code IN ('PB', 'HL', 'NL')),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create routes table
CREATE TABLE IF NOT EXISTS public.routes (
  route_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  origin_island_id UUID NOT NULL REFERENCES public.islands(island_id) ON DELETE CASCADE,
  destination_island_id UUID NOT NULL REFERENCES public.islands(island_id) ON DELETE CASCADE,
  transfer_type TEXT NOT NULL CHECK (transfer_type IN ('ferry', 'cab')),
  estimated_duration_minutes INTEGER NOT NULL CHECK (estimated_duration_minutes > 0),
  distance_km NUMERIC CHECK (distance_km >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_distinct_islands CHECK (origin_island_id != destination_island_id OR transfer_type = 'cab')
);

-- 3. Create ferry_services table
CREATE TABLE IF NOT EXISTS public.ferry_services (
  ferry_service_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_name TEXT NOT NULL,
  vessel_name TEXT NOT NULL,
  capacity_seats INTEGER NOT NULL CHECK (capacity_seats > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create ferry_schedules table
CREATE TABLE IF NOT EXISTS public.ferry_schedules (
  ferry_schedule_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ferry_service_id UUID NOT NULL REFERENCES public.ferry_services(ferry_service_id) ON DELETE CASCADE,
  route_id UUID NOT NULL REFERENCES public.routes(route_id) ON DELETE CASCADE,
  departure_time TIME WITHOUT TIME ZONE NOT NULL,
  arrival_time TIME WITHOUT TIME ZONE NOT NULL,
  price_premium NUMERIC(10, 2) NOT NULL CHECK (price_premium >= 0),
  price_deluxe NUMERIC(10, 2) NOT NULL CHECK (price_deluxe >= 0),
  price_royal NUMERIC(10, 2) NOT NULL CHECK (price_royal >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_ferry_times CHECK (departure_time < arrival_time)
);

-- 5. Create hotels table
CREATE TABLE IF NOT EXISTS public.hotels (
  hotel_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  island_id UUID NOT NULL REFERENCES public.islands(island_id) ON DELETE CASCADE,
  star_rating INTEGER NOT NULL CHECK (star_rating BETWEEN 1 AND 5),
  description TEXT,
  image_url TEXT,
  base_price_per_night NUMERIC(10, 2) NOT NULL CHECK (base_price_per_night >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Create hotel_checkin_slots table
CREATE TABLE IF NOT EXISTS public.hotel_checkin_slots (
  slot_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES public.hotels(hotel_id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_rooms INTEGER NOT NULL CHECK (total_rooms > 0),
  available_rooms INTEGER NOT NULL CHECK (available_rooms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_hotel_date UNIQUE (hotel_id, date),
  CONSTRAINT check_rooms_limit CHECK (available_rooms <= total_rooms)
);

-- 7. Create cabs table
CREATE TABLE IF NOT EXISTS public.cabs (
  cab_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_name TEXT NOT NULL,
  driver_name TEXT,
  driver_phone TEXT,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('Sedan', 'SUV', 'Tempo')),
  capacity_seats INTEGER NOT NULL CHECK (capacity_seats > 0),
  island_id UUID NOT NULL REFERENCES public.islands(island_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Create cab_availability table
CREATE TABLE IF NOT EXISTS public.cab_availability (
  availability_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cab_id UUID NOT NULL REFERENCES public.cabs(cab_id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME WITHOUT TIME ZONE NOT NULL,
  end_time TIME WITHOUT TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'booked', 'maintenance')),
  booking_id UUID REFERENCES public.bookings(booking_id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_cab_times CHECK (start_time < end_time)
);

-- 9. Create trip_itineraries table
CREATE TABLE IF NOT EXISTS public.trip_itineraries (
  itinerary_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(booking_id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(lead_id) ON DELETE SET NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  traveler_count INTEGER NOT NULL CHECK (traveler_count > 0),
  hotel_tier TEXT NOT NULL CHECK (hotel_tier IN ('3-star', '4-star', '5-star', 'boutique')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'confirmed', 'cancelled')),
  total_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (total_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_trip_dates CHECK (start_date <= end_date)
);

-- 10. Create itinerary_segments table
CREATE TABLE IF NOT EXISTS public.itinerary_segments (
  segment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID NOT NULL REFERENCES public.trip_itineraries(itinerary_id) ON DELETE CASCADE,
  segment_type TEXT NOT NULL CHECK (segment_type IN ('ferry', 'cab', 'hotel_checkin', 'activity', 'custom')),
  origin_island_id UUID REFERENCES public.islands(island_id) ON DELETE SET NULL,
  destination_island_id UUID REFERENCES public.islands(island_id) ON DELETE SET NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_segment_times CHECK (start_time <= end_time)
);

-- 11. Create inventory_reservations table
CREATE TABLE IF NOT EXISTS public.inventory_reservations (
  reservation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(booking_id) ON DELETE CASCADE,
  itinerary_segment_id UUID REFERENCES public.itinerary_segments(segment_id) ON DELETE CASCADE,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('ferry', 'cab', 'hotel', 'tour')),
  resource_id UUID NOT NULL,
  reservation_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'hold' CHECK (status IN ('hold', 'confirmed', 'released')),
  hold_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Create schedule_overrides table
CREATE TABLE IF NOT EXISTS public.schedule_overrides (
  override_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type TEXT NOT NULL CHECK (resource_type IN ('ferry', 'cab')),
  resource_id UUID NOT NULL,
  override_date DATE NOT NULL,
  start_time_override TIME WITHOUT TIME ZONE NOT NULL,
  end_time_override TIME WITHOUT TIME ZONE NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_override_times CHECK (start_time_override < end_time_override)
);

-- 13. Create traveler_alerts table
CREATE TABLE IF NOT EXISTS public.traveler_alerts (
  alert_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(booking_id) ON DELETE CASCADE,
  itinerary_segment_id UUID REFERENCES public.itinerary_segments(segment_id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('delay', 'cancellation', 'override', 'general')),
  message TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. Create upsell_offers table
CREATE TABLE IF NOT EXISTS public.upsell_offers (
  offer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  category TEXT NOT NULL CHECK (category IN ('ferry_upgrade', 'room_upgrade', 'activity', 'vip_lounge')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. Create booking_upsells table
CREATE TABLE IF NOT EXISTS public.booking_upsells (
  booking_upsell_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(booking_id) ON DELETE CASCADE,
  offer_id UUID NOT NULL REFERENCES public.upsell_offers(offer_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'selected' CHECK (status IN ('selected', 'paid', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. Create provider_payment_events table
CREATE TABLE IF NOT EXISTS public.provider_payment_events (
  event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(booking_id) ON DELETE CASCADE,
  gateway TEXT NOT NULL CHECK (gateway IN ('stripe', 'razorpay', 'cashfree')),
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'processed' CHECK (status IN ('processed', 'failed', 'ignored')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_routes_islands ON public.routes(origin_island_id, destination_island_id);
CREATE INDEX IF NOT EXISTS idx_ferry_schedules_route ON public.ferry_schedules(route_id);
CREATE INDEX IF NOT EXISTS idx_hotel_slots_date ON public.hotel_checkin_slots(hotel_id, date);
CREATE INDEX IF NOT EXISTS idx_cab_avail_cab_date ON public.cab_availability(cab_id, date);
CREATE INDEX IF NOT EXISTS idx_trip_itineraries_booking ON public.trip_itineraries(booking_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_segments_itinerary ON public.itinerary_segments(itinerary_id);
CREATE INDEX IF NOT EXISTS idx_reservations_expires ON public.inventory_reservations(hold_expires_at) WHERE status = 'hold';
CREATE INDEX IF NOT EXISTS idx_traveler_alerts_booking ON public.traveler_alerts(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_upsells_booking ON public.booking_upsells(booking_id);

-- Triggers for updated_at
CREATE TRIGGER trg_islands_updated_at BEFORE UPDATE ON public.islands
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_routes_updated_at BEFORE UPDATE ON public.routes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_ferry_services_updated_at BEFORE UPDATE ON public.ferry_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_ferry_schedules_updated_at BEFORE UPDATE ON public.ferry_schedules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_hotels_updated_at BEFORE UPDATE ON public.hotels
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_hotel_checkin_slots_updated_at BEFORE UPDATE ON public.hotel_checkin_slots
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_cabs_updated_at BEFORE UPDATE ON public.cabs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_cab_availability_updated_at BEFORE UPDATE ON public.cab_availability
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_trip_itineraries_updated_at BEFORE UPDATE ON public.trip_itineraries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_itinerary_segments_updated_at BEFORE UPDATE ON public.itinerary_segments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_inventory_reservations_updated_at BEFORE UPDATE ON public.inventory_reservations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_schedule_overrides_updated_at BEFORE UPDATE ON public.schedule_overrides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_traveler_alerts_updated_at BEFORE UPDATE ON public.traveler_alerts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_upsell_offers_updated_at BEFORE UPDATE ON public.upsell_offers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_booking_upsells_updated_at BEFORE UPDATE ON public.booking_upsells
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_provider_payment_events_updated_at BEFORE UPDATE ON public.provider_payment_events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS Enforcement
ALTER TABLE public.islands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ferry_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ferry_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotel_checkin_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cabs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cab_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.traveler_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upsell_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_upsells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_payment_events ENABLE ROW LEVEL SECURITY;

-- Select Policies for everyone (read properties)
CREATE POLICY "Public view islands" ON public.islands FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Public view routes" ON public.routes FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Public view ferry services" ON public.ferry_services FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Public view ferry schedules" ON public.ferry_schedules FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Public view hotels" ON public.hotels FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Public view upsell offers" ON public.upsell_offers FOR SELECT TO PUBLIC USING (true);

-- Admin rules for catalogs
CREATE POLICY "Admin manage islands" ON public.islands FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage routes" ON public.routes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage ferry services" ON public.ferry_services FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage ferry schedules" ON public.ferry_schedules FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage hotels" ON public.hotels FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage upsell offers" ON public.upsell_offers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Booking / Client Transaction-specific rules
-- trip_itineraries policies (drafts are public read/write)
CREATE POLICY "Anyone can create itineraries" ON public.trip_itineraries FOR INSERT TO PUBLIC WITH CHECK (true);
CREATE POLICY "Anyone can view itineraries" ON public.trip_itineraries FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Anyone can update itineraries" ON public.trip_itineraries FOR UPDATE TO PUBLIC USING (true);
CREATE POLICY "Admin manage itineraries" ON public.trip_itineraries FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- itinerary_segments policies (public read/write)
CREATE POLICY "Anyone can create segments" ON public.itinerary_segments FOR INSERT TO PUBLIC WITH CHECK (true);
CREATE POLICY "Anyone can view segments" ON public.itinerary_segments FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Anyone can update segments" ON public.itinerary_segments FOR UPDATE TO PUBLIC USING (true);
CREATE POLICY "Anyone can delete segments" ON public.itinerary_segments FOR DELETE TO PUBLIC USING (true);

-- Other tables: Admin-only writing, select policies for user details
CREATE POLICY "Admin manage checkin slots" ON public.hotel_checkin_slots FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view checkin slots" ON public.hotel_checkin_slots FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admin manage cabs" ON public.cabs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view cabs" ON public.cabs FOR SELECT TO PUBLIC USING (status = 'active');

CREATE POLICY "Admin manage cab availability" ON public.cab_availability FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view cab availability" ON public.cab_availability FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admin manage reservations" ON public.inventory_reservations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view reservations" ON public.inventory_reservations FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admin manage schedule overrides" ON public.schedule_overrides FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view overrides" ON public.schedule_overrides FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admin manage traveler alerts" ON public.traveler_alerts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view traveler alerts" ON public.traveler_alerts FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admin manage booking upsells" ON public.booking_upsells FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public view booking upsells" ON public.booking_upsells FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admin manage payment events" ON public.provider_payment_events FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed data for islands
INSERT INTO public.islands (name, code, description) VALUES
  ('Port Blair', 'PB', 'Capital city of Andaman and Nicobar Islands, base for arrival and historical visits.'),
  ('Havelock Island', 'HL', 'Renowned for Radhanagar Beach and world-class scuba diving spots.'),
  ('Neil Island', 'NL', 'Quiet, tranquil beaches and unique natural bridge rock formations.')
ON CONFLICT (code) DO NOTHING;

-- Seed ferry services
INSERT INTO public.ferry_services (operator_name, vessel_name, capacity_seats) VALUES
  ('Makruzz', 'Makruzz Gold', 250),
  ('Nautika', 'Nautika Lite', 180),
  ('Green Ocean', 'Green Ocean 1', 150);

-- Get island IDs for routing
DO $$
DECLARE
  pb_id UUID;
  hl_id UUID;
  nl_id UUID;
  ferry_makruzz UUID;
  ferry_nautika UUID;
  ferry_green_ocean UUID;
  route_pb_hl UUID;
  route_hl_pb UUID;
  route_hl_nl UUID;
  route_nl_hl UUID;
  route_nl_pb UUID;
  route_pb_nl UUID;
  hotel_comfort UUID;
  hotel_premium UUID;
  hotel_luxury UUID;
  cab_pb UUID;
  cab_hl UUID;
  cab_nl UUID;
  d DATE := CURRENT_DATE;
BEGIN
  SELECT island_id INTO pb_id FROM public.islands WHERE code = 'PB';
  SELECT island_id INTO hl_id FROM public.islands WHERE code = 'HL';
  SELECT island_id INTO nl_id FROM public.islands WHERE code = 'NL';

  -- Create ferry routes between islands
  INSERT INTO public.routes (origin_island_id, destination_island_id, transfer_type, estimated_duration_minutes, distance_km) VALUES
    (pb_id, hl_id, 'ferry', 90, 57.0),
    (hl_id, pb_id, 'ferry', 90, 57.0),
    (hl_id, nl_id, 'ferry', 60, 38.0),
    (nl_id, hl_id, 'ferry', 60, 38.0),
    (nl_id, pb_id, 'ferry', 75, 45.0),
    (pb_id, nl_id, 'ferry', 75, 45.0)
  ON CONFLICT DO NOTHING;

  SELECT route_id INTO route_pb_hl FROM public.routes WHERE origin_island_id = pb_id AND destination_island_id = hl_id AND transfer_type = 'ferry';
  SELECT route_id INTO route_hl_pb FROM public.routes WHERE origin_island_id = hl_id AND destination_island_id = pb_id AND transfer_type = 'ferry';
  SELECT route_id INTO route_hl_nl FROM public.routes WHERE origin_island_id = hl_id AND destination_island_id = nl_id AND transfer_type = 'ferry';
  SELECT route_id INTO route_nl_hl FROM public.routes WHERE origin_island_id = nl_id AND destination_island_id = hl_id AND transfer_type = 'ferry';
  SELECT route_id INTO route_nl_pb FROM public.routes WHERE origin_island_id = nl_id AND destination_island_id = pb_id AND transfer_type = 'ferry';
  SELECT route_id INTO route_pb_nl FROM public.routes WHERE origin_island_id = pb_id AND destination_island_id = nl_id AND transfer_type = 'ferry';

  SELECT ferry_service_id INTO ferry_makruzz FROM public.ferry_services WHERE operator_name = 'Makruzz' LIMIT 1;
  SELECT ferry_service_id INTO ferry_nautika FROM public.ferry_services WHERE operator_name = 'Nautika' LIMIT 1;
  SELECT ferry_service_id INTO ferry_green_ocean FROM public.ferry_services WHERE operator_name = 'Green Ocean' LIMIT 1;

  -- Seed ferry schedules
  -- Morning departures
  INSERT INTO public.ferry_schedules (ferry_service_id, route_id, departure_time, arrival_time, price_premium, price_deluxe, price_royal) VALUES
    (ferry_makruzz, route_pb_hl, '08:00:00', '09:30:00', 1200.00, 1600.00, 2200.00),
    (ferry_nautika, route_pb_hl, '09:00:00', '10:30:00', 1100.00, 1500.00, 2100.00),
    (ferry_makruzz, route_hl_nl, '11:00:00', '12:00:00', 1000.00, 1400.00, 1900.00),
    (ferry_green_ocean, route_nl_pb, '15:00:00', '16:15:00', 950.00, 1300.00, 1800.00),
    (ferry_makruzz, route_hl_pb, '16:00:00', '17:30:00', 1200.00, 1600.00, 2200.00);

  -- Seed sample hotels
  INSERT INTO public.hotels (name, island_id, star_rating, description, base_price_per_night) VALUES
    ('Sea Shell Port Blair', pb_id, 4, 'Premium hospitality at Marine Hill with scenic harbor views.', 6500.00),
    ('Barefoot at Havelock', hl_id, 5, 'Eco-friendly luxury cottages nested right next to Radhanagar Beach.', 14500.00),
    ('Summer Sands Neil', nl_id, 3, 'Comfortable beach resort with a sprawling pool and family suites.', 4200.00);

  SELECT hotel_id INTO hotel_premium FROM public.hotels WHERE name = 'Sea Shell Port Blair';
  SELECT hotel_id INTO hotel_luxury FROM public.hotels WHERE name = 'Barefoot at Havelock';
  SELECT hotel_id INTO hotel_comfort FROM public.hotels WHERE name = 'Summer Sands Neil';

  -- Seed hotel checkin slots (available for the next 30 days)
  FOR i IN 0..30 LOOP
    INSERT INTO public.hotel_checkin_slots (hotel_id, date, total_rooms, available_rooms) VALUES
      (hotel_premium, d + i, 20, 15),
      (hotel_luxury, d + i, 15, 10),
      (hotel_comfort, d + i, 25, 20)
    ON CONFLICT (hotel_id, date) DO NOTHING;
  END LOOP;

  -- Seed cabs on each island
  INSERT INTO public.cabs (operator_name, vehicle_type, capacity_seats, island_id) VALUES
    ('Fiesta Cabs PB 1', 'SUV', 6, pb_id),
    ('Fiesta Cabs PB 2', 'Sedan', 4, pb_id),
    ('Fiesta Cabs HL 1', 'SUV', 6, hl_id),
    ('Fiesta Cabs NL 1', 'Sedan', 4, nl_id);

  SELECT cab_id INTO cab_pb FROM public.cabs WHERE operator_name = 'Fiesta Cabs PB 1';
  SELECT cab_id INTO cab_hl FROM public.cabs WHERE operator_name = 'Fiesta Cabs HL 1';
  SELECT cab_id INTO cab_nl FROM public.cabs WHERE operator_name = 'Fiesta Cabs NL 1';

  -- Seed cab availability slots for next 30 days (standard time ranges)
  FOR i IN 0..30 LOOP
    INSERT INTO public.cab_availability (cab_id, date, start_time, end_time, status) VALUES
      (cab_pb, d + i, '07:00:00', '12:00:00', 'available'),
      (cab_pb, d + i, '13:00:00', '19:00:00', 'available'),
      (cab_hl, d + i, '08:00:00', '13:00:00', 'available'),
      (cab_hl, d + i, '14:00:00', '20:00:00', 'available'),
      (cab_nl, d + i, '09:00:00', '14:00:00', 'available');
  END LOOP;

  -- Seed upsell offers
  INSERT INTO public.upsell_offers (offer_name, description, price, category) VALUES
    ('VIP Cruise Lounge Upgrade', 'Upgrade your ferry seat to VIP class with complimentary snacks and priority boarding.', 800.00, 'vip_lounge'),
    ('Standard Room to Sea-View Cottage', 'Upgrade your hotel room to a premium beachfront sea-view cottage.', 2500.00, 'room_upgrade'),
    ('Discover Scuba Diving (DSD)', 'Introductory PADI scuba dive session with an certified instructor at Havelock.', 3500.00, 'activity'),
    ('Private Yacht Candlelight Dinner', 'Celebrate with a private chef dinner cruise around Port Blair harbor.', 8500.00, 'activity');

END $$;
