-- ==============================================================================
-- Security hardening migration
-- Date: 2026-12-22
-- Notes:
--   * Does not delete tables, columns, records, functions, or storage objects.
--   * Confirmed administrator auth UUID:
--       86cd0092-8d20-437e-9ee6-9946222c3961
--   * Apply only after a recoverable backup exists.
-- ==============================================================================

-- ============================================================
-- 1) PROJECTS: public read only; admin-only writes
-- ============================================================
drop policy if exists "write permission" on public.projects;
drop policy if exists "Allow public read" on public.projects;

revoke all on table public.projects from anon;
grant select on table public.projects to anon;

revoke all on table public.projects from authenticated;
grant select, insert, update, delete on table public.projects to authenticated;

drop policy if exists "Admin can insert projects" on public.projects;
create policy "Admin can insert projects"
on public.projects for insert to authenticated
with check ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid);

drop policy if exists "Admin can update projects" on public.projects;
create policy "Admin can update projects"
on public.projects for update to authenticated
using ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid)
with check ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid);

drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
on public.projects for delete to authenticated
using ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid);

-- ============================================================
-- 2) FAQS: public read only; dashboard/service_role writes remain
-- ============================================================
revoke insert, update, delete, truncate, references, trigger
  on table public.faqs from anon, authenticated;
grant select on table public.faqs to anon, authenticated;

-- ============================================================
-- 3) BLUEPRINT LEADS: no direct anon access; admin read/update/delete
-- ============================================================
drop policy if exists "insert" on public.blueprint_leads;

revoke all on table public.blueprint_leads from anon;
revoke all on table public.blueprint_leads from authenticated;
grant select, update, delete on table public.blueprint_leads to authenticated;

drop policy if exists "Admin can read leads" on public.blueprint_leads;
create policy "Admin can read leads"
on public.blueprint_leads for select to authenticated
using ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid);

drop policy if exists "Admin can update leads" on public.blueprint_leads;
create policy "Admin can update leads"
on public.blueprint_leads for update to authenticated
using ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid)
with check ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid);

drop policy if exists "Admin can delete leads" on public.blueprint_leads;
create policy "Admin can delete leads"
on public.blueprint_leads for delete to authenticated
using ((select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid);

create unique index if not exists blueprint_leads_reference_number_key
  on public.blueprint_leads (reference_number)
  where reference_number is not null;

alter table public.blueprint_leads
  add constraint blueprint_leads_selected_service_check
    check (selected_service is null or selected_service in ('design', 'dev', 'full')),
  add constraint blueprint_leads_blueprint_model_check
    check (blueprint_model is null or blueprint_model in ('landing', 'business', 'custom')),
  add constraint blueprint_leads_additional_pages_check
    check (additional_pages is null or additional_pages between 0 and 20),
  add constraint blueprint_leads_hours_prices_check
    check (
      (hours_min is null or hours_min >= 0) and
      (hours_max is null or hours_max >= hours_min) and
      (price_min is null or price_min >= 0) and
      (price_max is null or price_max >= price_min) and
      (fixed_price is null or fixed_price >= 0)
    );

-- ============================================================
-- 4) SERVER-SIDE RATE LIMITING (Edge Functions via service_role)
-- ============================================================
create schema if not exists private;
revoke all on schema private from public;

create table if not exists private.rate_limits (
  bucket text not null,
  subject_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  expires_at timestamptz not null,
  primary key (bucket, subject_hash, window_start)
);

alter table private.rate_limits enable row level security;
revoke all on table private.rate_limits from public, anon, authenticated;
create index if not exists rate_limits_expires_at_idx on private.rate_limits (expires_at);

create or replace function public.consume_rate_limit(
  p_bucket text,
  p_subject_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.now();
  v_window_start timestamptz;
  v_count integer;
  v_retry integer;
begin
  if p_bucket is null or p_subject_hash is null
     or p_limit < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit parameters';
  end if;

  delete from private.rate_limits
  where expires_at < v_now
    and ctid in (
      select ctid from private.rate_limits
      where expires_at < v_now
      limit 50
    );

  v_window_start := pg_catalog.to_timestamp(
    (pg_catalog.floor(pg_catalog.date_part('epoch', v_now) / p_window_seconds)
      * p_window_seconds)::double precision
  );

  insert into private.rate_limits as rl
    (bucket, subject_hash, window_start, request_count, expires_at)
  values
    (p_bucket, p_subject_hash, v_window_start, 1,
     v_window_start + pg_catalog.make_interval(secs => p_window_seconds))
  on conflict (bucket, subject_hash, window_start)
  do update set
    request_count = rl.request_count + 1,
    expires_at = excluded.expires_at
  returning rl.request_count into v_count;

  v_retry := pg_catalog.ceil(
    pg_catalog.date_part('epoch',
      (v_window_start + pg_catalog.make_interval(secs => p_window_seconds) - v_now)
    )
  )::integer;
  if v_retry < 0 then
    v_retry := 0;
  end if;

  return query
  select
    v_count <= p_limit,
    case when p_limit - v_count > 0 then p_limit - v_count else 0 end,
    v_retry;
end;
$$;

revoke all on function public.consume_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer)
  to service_role;

-- ============================================================
-- 5) STORAGE: Option A — private bucket; admin read/delete only
--    Existing 9 objects are preserved. Anonymous upload/list removed.
-- ============================================================
drop policy if exists "Public Upload Access d4nm80_0" on storage.objects;
drop policy if exists "Public Upload Access d4nm80_1" on storage.objects;

update storage.buckets
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = array['application/pdf']
where id = 'blueprints';

drop policy if exists "Admin can read blueprint PDFs" on storage.objects;
create policy "Admin can read blueprint PDFs"
on storage.objects for select to authenticated
using (
  bucket_id = 'blueprints'
  and (select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid
);

drop policy if exists "Admin can delete blueprint PDFs" on storage.objects;
create policy "Admin can delete blueprint PDFs"
on storage.objects for delete to authenticated
using (
  bucket_id = 'blueprints'
  and (select auth.uid()) = '86cd0092-8d20-437e-9ee6-9946222c3961'::uuid
);

-- ============================================================
-- 6) FUNCTION EXECUTE REVOKES
-- ============================================================
revoke all on function public.fetch_monthly_leaderboard_top5_and_me(text, text)
  from public, anon, authenticated;
revoke all on function public.increment_blog_post_views(text)
  from public, anon, authenticated;
revoke all on function public.rls_auto_enable()
  from public, anon, authenticated;
revoke all on function public.handle_blog_posts_automation()
  from public, anon, authenticated;
revoke all on function public.slugify_title(text)
  from public, anon, authenticated;
revoke all on function public.update_blog_posts_updated_at()
  from public, anon, authenticated;

-- Recreate with empty search_path and schema-qualified references.
-- Behavior is preserved; blog tables remain absent and functions remain
-- inaccessible to public API roles.
create or replace function public.fetch_monthly_leaderboard_top5_and_me(
  p_month_start text,
  p_month_end text
)
returns table(
  user_id uuid,
  full_name text,
  avatar_url text,
  on_time_count bigint,
  rank bigint,
  is_me boolean
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_current_user_id uuid := auth.uid();
begin
  return query
  with ranked as (
    select
      p.user_id,
      coalesce(u.full_name, 'Unknown') as full_name,
      u.avatar_url,
      count(p.id) as on_time_count,
      rank() over (order by count(p.id) desc) as rank,
      (p.user_id = v_current_user_id) as is_me
    from public.prayers p
    left join public.user_profiles_public u on u.id = p.user_id
    where p.status in ('onTime', 'excused')
      and p.date >= p_month_start
      and p.date <= p_month_end
    group by p.user_id, u.full_name, u.avatar_url
  )
  select r.user_id, r.full_name, r.avatar_url, r.on_time_count, r.rank, r.is_me
  from ranked r
  where r.rank <= 5 or r.is_me = true
  order by r.rank asc;
end;
$function$;

create or replace function public.increment_blog_post_views(post_slug text)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_views integer;
begin
  update public.blog_posts
  set views = coalesce(views, 0) + 1
  where slug = post_slug
  returning views into current_views;

  return current_views;
end;
$function$;

create or replace function public.update_blog_posts_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$function$;

create or replace function public.slugify_title(title_text text)
returns text
language plpgsql
immutable
set search_path = ''
as $function$
declare
  clean_slug text;
begin
  if title_text is null or pg_catalog.btrim(title_text) = '' then
    return 'post-' || pg_catalog.floor(
      pg_catalog.date_part('epoch', pg_catalog.now())
    )::text;
  end if;

  clean_slug := pg_catalog.lower(
    pg_catalog.btrim(
      pg_catalog.regexp_replace(
        pg_catalog.regexp_replace(title_text, '[^a-zA-Z0-9\s-]', '', 'g'),
        '\s+', '-', 'g'
      )
    )
  );
  clean_slug := pg_catalog.regexp_replace(clean_slug, '-+', '-', 'g');
  clean_slug := pg_catalog.btrim(clean_slug, '-');

  return clean_slug;
end;
$function$;

create or replace function public.handle_blog_posts_automation()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  formatted_tags text[] := '{}';
  t text;
begin
  if new.slug is null or pg_catalog.btrim(new.slug) = '' then
    new.slug := public.slugify_title(new.title);
  else
    new.slug := public.slugify_title(new.slug);
  end if;

  if new.cover_image is null or pg_catalog.btrim(new.cover_image) = '' then
    new.cover_image := '/img/portfolio/thumbnail-temp.webp';
  elsif new.cover_image like '%.web' then
    new.cover_image := pg_catalog.replace(new.cover_image, '.web', '.webp');
  end if;

  if new.reading_time is null or pg_catalog.btrim(new.reading_time) = '' then
    new.reading_time := '3 mins read';
  end if;

  if new.author_name is null or pg_catalog.btrim(new.author_name) = '' then
    new.author_name := 'Sahed Alom Sumit';
  end if;

  if new.author_role is null or pg_catalog.btrim(new.author_role) = '' then
    new.author_role := 'Product Designer & AI-Enhanced Web Developer';
  end if;

  if new.tags is null
     or pg_catalog.array_length(new.tags, 1) is null
     or pg_catalog.array_length(new.tags, 1) = 0 then
    new.tags := array['#SahedAlomSumit', '#ProductDesign', '#ProductDevelopment']::text[];
  else
    foreach t in array new.tags loop
      if t is not null and pg_catalog.btrim(t) <> '' then
        if pg_catalog.left(pg_catalog.btrim(t), 1) <> '#' then
          formatted_tags := pg_catalog.array_append(
            formatted_tags, '#' || pg_catalog.btrim(t)
          );
        else
          formatted_tags := pg_catalog.array_append(
            formatted_tags, pg_catalog.btrim(t)
          );
        end if;
      end if;
    end loop;
    new.tags := formatted_tags;
  end if;

  if new.seo_title is null or pg_catalog.btrim(new.seo_title) = '' then
    new.seo_title := new.title;
  end if;

  if new.seo_description is null or pg_catalog.btrim(new.seo_description) = '' then
    new.seo_description := new.excerpt;
  end if;

  new.updated_at := pg_catalog.now();
  return new;
end;
$function$;

-- rls_auto_enable() already uses search_path=pg_catalog; only EXECUTE is revoked.
