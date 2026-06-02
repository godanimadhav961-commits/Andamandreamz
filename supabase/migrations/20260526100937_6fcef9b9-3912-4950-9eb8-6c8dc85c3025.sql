-- 1. Remove permissive UPDATE on leads; enrichment will go through edge function (service role)
DROP POLICY IF EXISTS "Anyone can update leads by email" ON public.leads;

CREATE POLICY "Admins can update leads"
  ON public.leads FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Lock down SECURITY DEFINER helper functions: triggers and policy checks still work
--    (they run as owner), but external API callers cannot invoke them directly.
REVOKE EXECUTE ON FUNCTION public.validate_lead() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
-- has_role must remain callable by authenticated for RLS expressions in client-issued queries
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;