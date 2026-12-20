-- =============================================
-- Migration: Update blog author role to Web Designer & Developer
-- =============================================

ALTER TABLE public.blog_posts
  ALTER COLUMN author_role SET DEFAULT 'Web Designer & Developer';

UPDATE public.blog_posts
SET author_role = 'Web Designer & Developer'
WHERE author_role IS NULL
   OR author_role = 'Product Designer & AI-Enhanced Web Developer';

-- Keep the Supabase Studio dropdown lookup in sync
INSERT INTO public.blog_roles (role_name)
VALUES ('Web Designer & Developer')
ON CONFLICT (role_name) DO NOTHING;

DELETE FROM public.blog_roles
WHERE role_name = 'Product Designer & AI-Enhanced Web Developer';
