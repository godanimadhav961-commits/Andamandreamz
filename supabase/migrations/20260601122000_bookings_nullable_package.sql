-- Make package_id nullable on bookings table to support custom itineraries
ALTER TABLE public.bookings ALTER COLUMN package_id DROP NOT NULL;
