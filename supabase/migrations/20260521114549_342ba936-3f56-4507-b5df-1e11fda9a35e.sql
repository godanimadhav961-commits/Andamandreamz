-- Packages table
CREATE TABLE public.packages (
  package_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_name TEXT NOT NULL,
  description TEXT,
  duration_days INTEGER NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  deposit_percentage INTEGER NOT NULL DEFAULT 50,
  max_capacity INTEGER,
  image_url TEXT,
  highlights TEXT[] DEFAULT '{}',
  included_activities TEXT[] DEFAULT '{}',
  available_dates_start DATE,
  available_dates_end DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bookings table
CREATE TABLE public.bookings (
  booking_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  package_id UUID NOT NULL REFERENCES public.packages(package_id),
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  deposit_paid_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  balance_due NUMERIC(10, 2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (payment_status IN ('PENDING','DEPOSIT_PAID','BALANCE_DUE','FULLY_PAID','REFUNDED')),
  booking_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (booking_status IN ('PENDING','CONFIRMED','COMPLETED','CANCELLED')),
  stripe_payment_intent_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_bookings_email ON public.bookings(guest_email);
CREATE INDEX idx_bookings_pi ON public.bookings(stripe_payment_intent_id);

-- Transactions table
CREATE TABLE public.transactions (
  transaction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(booking_id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_method TEXT CHECK (payment_method IN ('STRIPE_CARD','BANK_TRANSFER','MANUAL')),
  stripe_transaction_id TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','SUCCESS','FAILED','REFUNDED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_transactions_booking ON public.transactions(booking_id);

-- updated_at trigger fn
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_packages_updated_at BEFORE UPDATE ON public.packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_bookings_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Packages: public read of active packages
CREATE POLICY "Active packages are viewable by everyone"
  ON public.packages FOR SELECT
  USING (is_active = true);

-- Bookings & transactions: no client access. Service role bypasses RLS so edge functions still work.
-- (No policies = deny all for anon/authenticated.)

-- Seed sample packages
INSERT INTO public.packages
  (package_name, description, duration_days, price, deposit_percentage, max_capacity, image_url, highlights, included_activities, available_dates_start, available_dates_end)
VALUES
  ('Honeymoon Bliss', 'Private villa, sunset cruises, and curated romance across Havelock & Neil.', 6, 185000, 50, 2, NULL,
    ARRAY['Overwater villa','Private candlelit dinner','Sunset catamaran cruise'],
    ARRAY['Scuba intro dive','Couples spa','Private beach picnic'],
    '2026-01-01', '2026-12-31'),
  ('Family Paradise', 'Family-friendly resorts, gentle snorkeling, and island hopping for all ages.', 7, 165000, 50, 6, NULL,
    ARRAY['Beachfront family suite','Glass-bottom boat','Radhanagar sunset'],
    ARRAY['Snorkeling','Elephant beach trip','Cellular Jail tour'],
    '2026-01-01', '2026-12-31'),
  ('Andaman Adventure', 'Scuba certification, sea kayaking, jungle treks, and remote island camping.', 8, 220000, 50, 8, NULL,
    ARRAY['PADI open water','Mangrove kayaking','Trek to Mount Harriet'],
    ARRAY['Scuba diving','Sea kayaking','Jungle trek','Game fishing'],
    '2026-01-01', '2026-12-31'),
  ('Luxury Escape', 'Ultra-premium island sojourn with private yacht, helicopter transfers, and Michelin-style dining.', 7, 485000, 50, 4, NULL,
    ARRAY['Private yacht day','Helicopter island transfer','Chef''s table dinner'],
    ARRAY['Private diving','Heli tour','Spa journeys','Yacht charter'],
    '2026-01-01', '2026-12-31');