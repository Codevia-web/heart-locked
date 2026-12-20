-- Heart-Locked v3: edit password per site + hidden admin panel (already applied to project "gift-sites").
-- Run after schema.sql. Replace CHANGE-ME with your own admin password.
drop function if exists public.heart_create_mine(text,text,text,text);
drop function if exists public.heart_set_code(text,text);
revoke all on public.heart_sites from anon, authenticated;

create table public.heart_admin (id int primary key default 1 check (id = 1), pass_hash text not null);
alter table public.heart_admin enable row level security;
revoke all on public.heart_admin from anon, authenticated;
insert into public.heart_admin(pass_hash) values (public.heart_hash('admin', 'CHANGE-ME'));

create function public.heart_is_admin(p text) returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from public.heart_admin where pass_hash = public.heart_hash('admin', coalesce(p,''))) $$;
revoke all on function public.heart_is_admin(text) from public, anon, authenticated;

create function public.heart_admin_create(p_admin text, p_slug text, p_code text, p_edit text, p_letter text default '', p_sign text default '')
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.heart_is_admin(p_admin) then raise exception 'wrong admin password'; end if;
  if p_code !~ '^[0-9]{4}$' then raise exception 'gift code must be 4 digits'; end if;
  if length(coalesce(p_edit,'')) < 6 then raise exception 'edit password must be at least 6 characters'; end if;
  insert into public.heart_sites(slug, lock_hash, edit_hash, letter, sign)
  values (p_slug, public.heart_hash(p_slug, p_code), public.heart_hash(p_slug, p_edit), p_letter, p_sign);
  return true;
end $$;

create function public.heart_admin_list(p_admin text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.heart_is_admin(p_admin) then raise exception 'wrong admin password'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'created_at', created_at, 'updated_at', updated_at) order by created_at desc) from public.heart_sites), '[]'::jsonb);
end $$;

create function public.heart_admin_delete(p_admin text, p_slug text) returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.heart_is_admin(p_admin) then raise exception 'wrong admin password'; end if;
  delete from public.heart_sites where slug = p_slug; return found;
end $$;

create function public.heart_admin_reset(p_admin text, p_slug text, p_code text, p_edit text) returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.heart_is_admin(p_admin) then raise exception 'wrong admin password'; end if;
  if p_code is not null and p_code !~ '^[0-9]{4}$' then raise exception 'gift code must be 4 digits'; end if;
  if p_edit is not null and length(p_edit) < 6 then raise exception 'edit password must be at least 6 characters'; end if;
  update public.heart_sites set
    lock_hash = case when p_code is null then lock_hash else public.heart_hash(p_slug, p_code) end,
    edit_hash = case when p_edit is null then edit_hash else public.heart_hash(p_slug, p_edit) end, updated_at = now()
  where slug = p_slug; return found;
end $$;

create function public.heart_get_edit(p_slug text, p_edit text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r public.heart_sites;
begin
  select * into r from public.heart_sites where slug = p_slug and edit_hash = public.heart_hash(p_slug, coalesce(p_edit,''));
  if not found then return null; end if;
  return jsonb_build_object('letter', r.letter, 'sign', r.sign, 'photos', r.photos, 'songs', r.songs);
end $$;

create function public.heart_set_secrets(p_slug text, p_edit text, p_code text, p_new_edit text) returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_code is not null and p_code !~ '^[0-9]{4}$' then raise exception 'gift code must be 4 digits'; end if;
  if p_new_edit is not null and length(p_new_edit) < 6 then raise exception 'edit password must be at least 6 characters'; end if;
  update public.heart_sites set
    lock_hash = case when p_code is null then lock_hash else public.heart_hash(p_slug, p_code) end,
    edit_hash = case when p_new_edit is null then edit_hash else public.heart_hash(p_slug, p_new_edit) end, updated_at = now()
  where slug = p_slug and edit_hash = public.heart_hash(p_slug, coalesce(p_edit,''));
  return found;
end $$;

revoke all on function public.heart_admin_create(text,text,text,text,text,text), public.heart_admin_list(text), public.heart_admin_delete(text,text),
  public.heart_admin_reset(text,text,text,text), public.heart_get_edit(text,text), public.heart_set_secrets(text,text,text,text), public.heart_save(text,text,jsonb) from public;
grant execute on function public.heart_admin_create(text,text,text,text,text,text), public.heart_admin_list(text), public.heart_admin_delete(text,text),
  public.heart_admin_reset(text,text,text,text), public.heart_get_edit(text,text), public.heart_set_secrets(text,text,text,text), public.heart_save(text,text,jsonb) to anon, authenticated;
-- uploads go through the "heart-upload" edge function (signed URLs); no storage insert policy for anon.
