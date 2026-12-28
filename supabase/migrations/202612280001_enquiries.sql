create extension if not exists pgcrypto;
create table public.enquiries (
 id uuid primary key default gen_random_uuid(),
 enquiry_reference text not null unique default ('PS-' || upper(replace(gen_random_uuid()::text,'-',''))),
 idempotency_key uuid not null unique,
 request_hash text not null,
 full_name text not null check(length(trim(full_name)) between 1 and 100),
 age integer not null check(age between 1 and 120),
 phone_number text not null check(phone_number ~ '^\+91[6-9][0-9]{9}$'),
 city text not null check(length(trim(city)) between 1 and 100),
 village text check(length(village)<=100),
 requirement_type text not null check(requirement_type in ('text','voice')),
 requirement_text text check(length(requirement_text)<=2000),
 voice_storage_path text unique,voice_mime_type text,voice_duration_seconds integer,
 additional_requirements text check(length(additional_requirements)<=2000),
 consent_given boolean not null check(consent_given),created_at timestamptz not null default now(),
 enquiry_status text not null default 'new' check(enquiry_status in ('new','contacted','completed')),
 whatsapp_status text not null default 'pending' check(whatsapp_status in ('pending','sent','delivered','failed','not_configured')),
 whatsapp_message_id text,notification_attempts integer not null default 0 check(notification_attempts>=0),
 next_attempt_at timestamptz not null default now(), locked_until timestamptz,
 check ((requirement_type='text' and length(trim(requirement_text))>0 and voice_storage_path is null) or
 (requirement_type='voice' and requirement_text is null and voice_storage_path is not null and voice_mime_type is not null and voice_duration_seconds between 1 and 120))
);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
create table public.notification_parts (
 enquiry_id uuid references public.enquiries on delete cascade,
 part text check(part='audio' or part ~ '^text_[0-9]+$'),status text not null default 'pending' check(status in ('pending','sent','delivered','failed','skipped')),
 message_id text unique, primary key(enquiry_id,part)
);
alter table public.notification_parts enable row level security;
revoke all on public.notification_parts from anon, authenticated;
create table public.rate_limits (key text primary key, window_start timestamptz not null, count integer not null);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
create function public.take_rate_limit(p_key text) returns boolean language plpgsql security definer set search_path=public as $$
declare n integer;
begin
 insert into rate_limits values(p_key,date_trunc('hour',now()),1)
 on conflict(key) do update set count=case when rate_limits.window_start < date_trunc('hour',now()) then 1 else rate_limits.count+1 end,window_start=date_trunc('hour',now()) returning count into n;
 return n<=5;
end $$;
create function public.claim_notifications() returns setof public.enquiries language sql security definer set search_path=public as $$
 update enquiries set locked_until=now()+interval '5 minutes',notification_attempts=notification_attempts+1
 where id in (select id from enquiries where whatsapp_status in ('pending','failed') and notification_attempts<5 and next_attempt_at<=now() and (locked_until is null or locked_until<now()) order by created_at for update skip locked limit 10) returning *;
$$;
revoke all on function public.take_rate_limit(text) from public, anon, authenticated;
revoke all on function public.claim_notifications() from public, anon, authenticated;
grant execute on function public.take_rate_limit(text), public.claim_notifications() to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('enquiry-voice-recordings','enquiry-voice-recordings',false,8388608,array['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/aac','audio/wav','audio/x-wav']) on conflict(id) do nothing;
-- Intentionally NO anonymous or authenticated storage policies.
