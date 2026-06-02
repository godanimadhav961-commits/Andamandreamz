-- Grant admin privileges to your email
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'godanimadha331@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';ww                    