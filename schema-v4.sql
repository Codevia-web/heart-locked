-- Heart-Locked v4: lets the lock screen show the site's first photo (cover) before the code is typed.
-- Run once in the Supabase SQL Editor. Without it the site still works; the lock screen just shows a heart.
create or replace function public.heart_cover(p_slug text) returns text
language sql stable security definer set search_path = public as $$
  select to_jsonb(photos)->>0 from public.heart_sites where slug = p_slug $$;
revoke all on function public.heart_cover(text) from public;
grant execute on function public.heart_cover(text) to anon, authenticated;
