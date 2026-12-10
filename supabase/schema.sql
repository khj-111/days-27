-- 애본의 보라 다이어리 v1.0.1 · days27_ namespace
-- Run in the SQL Editor of your OWN Supabase project.
-- Re-runnable: manages this app's days27_* objects and days27_private bucket.
-- Creates a new namespace; does not rename/copy/delete existing diary_* data.
-- This does not register any owner. Complete owner.sql.example after first sign-in.

begin;

create table if not exists public.days27_owners (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.days27_owners enable row level security;
revoke all on public.days27_owners from anon, authenticated;
grant select on public.days27_owners to authenticated;
drop policy if exists days27_owner_self_read on public.days27_owners;
create policy days27_owner_self_read on public.days27_owners
  for select to authenticated using (owner_id = (select auth.uid()) and active);

create or replace function public.days27_is_owner()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.days27_owners
    where owner_id = (select auth.uid()) and active
  );
$$;
revoke all on function public.days27_is_owner() from public, anon;
grant execute on function public.days27_is_owner() to authenticated;

create or replace function public.days27_payload_valid(record_kind text, payload jsonb)
returns boolean language plpgsql immutable
set search_path = ''
as $$
declare
  field_name text;
  date_text text;
  number_value numeric;
begin
  if record_kind not in ('plans','tasks','entries','events','boards','cards','trips','transactions','budgets','career','documents','albums','photos','settings','imports') then return false; end if;
  if payload is null or jsonb_typeof(payload) <> 'object' or octet_length(payload::text) > 524288 then return false; end if;
  if payload ?| array['__proto__','constructor','prototype','owner_id'] then return false; end if;
  if payload ? 'title' and (jsonb_typeof(payload->'title') <> 'string' or length(payload->>'title') > 500) then return false; end if;
  if payload ? 'importKey' and (jsonb_typeof(payload->'importKey') <> 'string' or length(payload->>'importKey') > 200) then return false; end if;
  foreach field_name in array array['date','startDate','endDate','dueDate','scheduledDate','targetDate','expectedDate','performedDate','expiresAt','repeatUntil'] loop
    date_text := payload->>field_name;
    if date_text is not null and date_text <> '' then
      if date_text !~ '^\d{4}-\d{2}-\d{2}$' then return false; end if;
      if (date_text::date)::text <> date_text then return false; end if;
    end if;
  end loop;
  if record_kind = 'transactions' then
    if coalesce(payload->>'date','') = '' then return false; end if;
    if coalesce(jsonb_typeof(payload->'amount'),'') <> 'number' then return false; end if;
    number_value := (payload->>'amount')::numeric;
    if number_value < 0 or number_value > 1000000000000000 then return false; end if;
    if coalesce(payload->>'type','') not in ('income','expense','transfer','refund','settlement') then return false; end if;
    if coalesce(payload->>'status','') not in ('actual','planned') then return false; end if;
  end if;
  if record_kind = 'budgets' then
    if coalesce(payload->>'month','') !~ '^\d{4}-(0[1-9]|1[0-2])$' then return false; end if;
    if coalesce(jsonb_typeof(payload->'amount'),'') <> 'number' then return false; end if;
    number_value := (payload->>'amount')::numeric;
    if number_value < 0 or number_value > 1000000000000000 then return false; end if;
  end if;
  if record_kind = 'entries' then
    if payload ? 'photoIds' and jsonb_typeof(payload->'photoIds') <> 'array' then return false; end if;
    if payload ? 'stickers' then
      if jsonb_typeof(payload->'stickers') <> 'array' then return false; end if;
      if jsonb_array_length(payload->'stickers') > 200 then return false; end if;
    end if;
  end if;
  if record_kind = 'career' and payload ? 'verified' and jsonb_typeof(payload->'verified') <> 'boolean' then return false; end if;
  if record_kind = 'cards' and payload ? 'fields' and jsonb_typeof(payload->'fields') <> 'object' then return false; end if;
  return true;
exception when others then
  return false;
end;
$$;
revoke all on function public.days27_payload_valid(text,jsonb) from public, anon;
grant execute on function public.days27_payload_valid(text,jsonb) to authenticated;

create table if not exists public.days27_records (
  id uuid not null default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (owner_id, id),
  constraint days27_record_payload_check check (public.days27_payload_valid(kind,data))
);
create index if not exists days27_records_owner_kind on public.days27_records(owner_id,kind);
create index if not exists days27_records_owner_updated on public.days27_records(owner_id,updated_at desc);
create unique index if not exists days27_records_transaction_import_key
  on public.days27_records(owner_id,(data->>'importKey'))
  where kind='transactions' and (data->>'importKey') is not null and (data->>'importKey') <> '';

create or replace function public.days27_record_revision()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  if TG_OP = 'UPDATE' then
    if new.owner_id is distinct from old.owner_id or new.id is distinct from old.id or new.kind is distinct from old.kind or new.created_at is distinct from old.created_at then
      raise exception 'A diary record identity and creation time are immutable' using errcode = '22023';
    end if;
    if new.revision is distinct from old.revision then
      raise exception 'Revision is controlled by the server' using errcode = '22023';
    end if;
    new.revision := old.revision + 1;
  else
    new.revision := 1;
    new.created_at := coalesce(new.created_at, now());
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.days27_record_revision() from public, anon;
drop trigger if exists days27_records_revision_trigger on public.days27_records;
create trigger days27_records_revision_trigger
  before insert or update on public.days27_records
  for each row execute function public.days27_record_revision();

alter table public.days27_records enable row level security;
revoke all on public.days27_records from anon, authenticated;
grant select, insert, update on public.days27_records to authenticated;
drop policy if exists days27_records_owner_select on public.days27_records;
drop policy if exists days27_records_owner_insert on public.days27_records;
drop policy if exists days27_records_owner_update on public.days27_records;
create policy days27_records_owner_select on public.days27_records
  for select to authenticated
  using (owner_id = (select auth.uid()) and (select public.days27_is_owner()));
create policy days27_records_owner_insert on public.days27_records
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and (select public.days27_is_owner()));
create policy days27_records_owner_update on public.days27_records
  for update to authenticated
  using (owner_id = (select auth.uid()) and (select public.days27_is_owner()))
  with check (owner_id = (select auth.uid()) and (select public.days27_is_owner()));

-- Private storage. Do not change this bucket to public.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('days27_private','days27_private',false,20971520,array[
  'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif',
  'application/pdf','text/plain','text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists days27_files_owner_select on storage.objects;
drop policy if exists days27_files_owner_insert on storage.objects;
drop policy if exists days27_files_owner_update on storage.objects;
drop policy if exists days27_files_owner_delete on storage.objects;
create policy days27_files_owner_select on storage.objects for select to authenticated
  using (bucket_id='days27_private' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.days27_is_owner()));
create policy days27_files_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id='days27_private' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.days27_is_owner()));
create policy days27_files_owner_update on storage.objects for update to authenticated
  using (bucket_id='days27_private' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.days27_is_owner()))
  with check (bucket_id='days27_private' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.days27_is_owner()));
create policy days27_files_owner_delete on storage.objects for delete to authenticated
  using (bucket_id='days27_private' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.days27_is_owner()));

commit;

-- After first successful identity-provider sign-in, register ONLY your UUID using owner.sql.example.
-- Auth settings are shared across apps in this project. Keep other apps' sign-up requirements.
-- On a dedicated personal project, you may disable new/anonymous sign-ins after owner setup.
-- Browser clients must never receive a secret/service_role key.
