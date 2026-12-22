-- ==============================================================================
-- Migration: Remove the legacy blog system
-- ==============================================================================

-- Dropping the table removes it from any publication automatically.

-- Drop tables (policies, indexes, and triggers are removed automatically)
DROP TABLE IF EXISTS public.blog_posts CASCADE;
DROP TABLE IF EXISTS public.blog_categories CASCADE;
DROP TABLE IF EXISTS public.blog_roles CASCADE;

-- Drop blog-specific functions
DROP FUNCTION IF EXISTS public.handle_blog_posts_automation() CASCADE;
DROP FUNCTION IF EXISTS public.update_blog_posts_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.increment_blog_post_views(TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.slugify_title(TEXT) CASCADE;
