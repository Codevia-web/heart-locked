-- Heart-Locked v2: user accounts (already applied to project "gift-sites").
-- Run AFTER schema.sql. Needs Supabase Auth (email + password).
alter table public.heart_sites add column if not exists owner_id uuid references auth.users(id) on delete cascade;
create index if not exists heart_sites_owner_idx on public.heart_sites(owner_id);

revoke all on public.heart_sites from anon, authenticated;
grant select (slug, letter, sign, photos, songs, created_at, updated_at, owner_id) on public.heart_sites to authenticated;
grant update (letter, sign, photos, songs, updated_at) on public.heart_sites to authenticated;
create policy "owner reads own site" on public.heart_sites for select to authenticated using (owner_id = (select auth.uid()));
create policy "owner updates own site" on public.heart_sites for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create function public.heart_create_mine(p_slug text, p_code text, p_letter text default '', p_sign text default '')
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if p_code !~ '^[0-9]{4}$' then raise exception 'passcode must be 4 digits'; end if;
  if (select count(*) from public.heart_sites where owner_id = uid) >= 3 then raise exception 'site limit reached (3 per account)'; end if;
  insert into public.heart_sites(slug, lock_hash, edit_hash, letter, sign, owner_id)
  values (p_slug, public.heart_hash(p_slug, p_code), public.heart_hash(p_slug, gen_random_uuid()::text), p_letter, p_sign, uid);
  return true;
end $$;

create function public.heart_set_code(p_slug text, p_code text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_code !~ '^[0-9]{4}$' then raise exception 'passcode must be 4 digits'; end if;
  update public.heart_sites set lock_hash = public.heart_hash(p_slug, p_code), updated_at = now()
  where slug = p_slug and owner_id = auth.uid();
  return found;
end $$;

revoke all on function public.heart_create_mine(text,text,text,text) from public, anon;
revoke all on function public.heart_set_code(text,text) from public, anon;
grant execute on function public.heart_create_mine(text,text,text,text) to authenticated;
grant execute on function public.heart_set_code(text,text) to authenticated;
revoke all on function public.heart_save(text,text,jsonb) from public, anon, authenticated;

drop policy if exists "heart media upload" on storage.objects;
create policy "heart media upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'heart-media' and (storage.foldername(name))[1] = (select auth.uid()::text));
create policy "heart media delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'heart-media' and (storage.foldername(name))[1] = (select auth.uid()::text));
