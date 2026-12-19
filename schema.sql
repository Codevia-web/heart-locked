-- Run once in Supabase → SQL Editor (already applied to project "gift-sites").
create extension if not exists pgcrypto with schema extensions;

create table public.heart_sites (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}$'),
  lock_hash text not null, edit_hash text not null,
  letter text not null default '', sign text not null default '',
  photos jsonb not null default '[]'::jsonb, songs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.heart_sites enable row level security;  -- no policies: only the functions below can touch it

create function public.heart_hash(p_slug text, p_secret text) returns text
language sql immutable set search_path = extensions, public as $$
  select encode(digest(p_slug || ':' || p_secret, 'sha256'), 'hex') $$;

create function public.heart_create(p_slug text, p_code text, p_edit text, p_letter text default '', p_sign text default '')
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_code !~ '^[0-9]{4}$' then raise exception 'code must be 4 digits'; end if;
  if length(p_edit) < 6 then raise exception 'edit code must be at least 6 characters'; end if;
  insert into public.heart_sites(slug, lock_hash, edit_hash, letter, sign)
  values (p_slug, public.heart_hash(p_slug, p_code), public.heart_hash(p_slug, p_edit), p_letter, p_sign);
  return true;
end $$;
revoke all on function public.heart_create(text,text,text,text,text) from public, anon, authenticated;

create function public.heart_unlock(p_slug text, p_code text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.heart_sites;
begin
  select * into r from public.heart_sites where slug = p_slug and lock_hash = public.heart_hash(p_slug, p_code);
  if not found then return null; end if;
  return jsonb_build_object('letter', r.letter, 'sign', r.sign, 'photos', r.photos, 'songs', r.songs);
end $$;

create function public.heart_save(p_slug text, p_edit text, p_patch jsonb) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  update public.heart_sites set
    letter = coalesce(p_patch->>'letter', letter), sign = coalesce(p_patch->>'sign', sign),
    photos = coalesce(p_patch->'photos', photos), songs = coalesce(p_patch->'songs', songs), updated_at = now()
  where slug = p_slug and edit_hash = public.heart_hash(p_slug, p_edit);
  return found;
end $$;

revoke all on function public.heart_unlock(text,text) from public;
revoke all on function public.heart_save(text,text,jsonb) from public;
grant execute on function public.heart_unlock(text,text) to anon, authenticated;
grant execute on function public.heart_save(text,text,jsonb) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('heart-media','heart-media',true,15728640,
  array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/ogg','audio/webm'])
on conflict (id) do nothing;
create policy "heart media upload" on storage.objects for insert to anon, authenticated with check (bucket_id = 'heart-media');

-- Create a new customer site (run in SQL Editor only; anon can't call this):
-- select public.heart_create('my-love', '1234', 'my-edit-code', 'Letter text...', 'Always yours');
