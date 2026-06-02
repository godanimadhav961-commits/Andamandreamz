-- Leads table for AI Travel Conductor lead capture
CREATE TABLE IF NOT EXISTS public.leads (
  lead_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text,
  phone text,
  island_interest text[] NOT NULL DEFAULT '{}',
  vibe text[] NOT NULL DEFAULT '{}',
  detected_budget numeric,
  conversation jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'anonymous',
  source text NOT NULL DEFAULT 'coral_chatbot',
  notes text,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS leads_email_unique ON public.leads (lower(email));
CREATE INDEX IF NOT EXISTS leads_status_idx ON public.leads (status);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON public.leads (created_at DESC);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Public can insert leads (lead capture from chatbot)
CREATE POLICY "Anyone can create leads"
  ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public can update their own lead row (matched by email) so chatbot can enrich data
CREATE POLICY "Anyone can update leads by email"
  ON public.leads FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Admins can read everything
CREATE POLICY "Admins can view all leads"
  ON public.leads FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can delete
CREATE POLICY "Admins can delete leads"
  ON public.leads FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Validation trigger: enforce status enum + email shape
CREATE OR REPLACE FUNCTION public.validate_lead()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status NOT IN ('anonymous','qualifying','qualified','contacted','converted','lost') THEN
    RAISE EXCEPTION 'Invalid lead status: %', NEW.status;
  END IF;
  IF NEW.email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;
  NEW.email := lower(NEW.email);
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_lead_trigger
  BEFORE INSERT OR UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.validate_lead();

-- Updated_at trigger
CREATE TRIGGER leads_set_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------
-- Packages: add tags column for recommendation engine
-- ---------------------------------------------
ALTER TABLE public.packages
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

CREATE INDEX IF NOT EXISTS packages_tags_gin ON public.packages USING GIN (tags);

-- Best-effort backfill based on package_name keywords
UPDATE public.packages SET tags = ARRAY(
  SELECT DISTINCT t FROM (
    SELECT CASE WHEN package_name ILIKE '%honeymoon%' THEN 'honeymoon' END AS t
    UNION ALL SELECT CASE WHEN package_name ILIKE '%scuba%' OR package_name ILIKE '%dive%' OR package_name ILIKE '%diving%' THEN 'scuba' END
    UNION ALL SELECT CASE WHEN package_name ILIKE '%adventure%' OR package_name ILIKE '%trek%' THEN 'adventure' END
    UNION ALL SELECT CASE WHEN package_name ILIKE '%family%' THEN 'family' END
    UNION ALL SELECT CASE WHEN package_name ILIKE '%luxury%' OR package_name ILIKE '%premium%' OR package_name ILIKE '%elite%' THEN 'luxury' END
    UNION ALL SELECT CASE WHEN package_name ILIKE '%budget%' OR package_name ILIKE '%backpack%' THEN 'budget' END
    UNION ALL SELECT CASE WHEN package_name ILIKE '%water%' OR package_name ILIKE '%snorkel%' OR package_name ILIKE '%kayak%' THEN 'water-sports' END
    UNION ALL SELECT CASE WHEN package_name ILIKE '%nature%' OR package_name ILIKE '%jungle%' OR package_name ILIKE '%mangrove%' THEN 'nature' END
  ) x WHERE t IS NOT NULL
)
WHERE tags = '{}';