-- Sullam English · Phase 7: AI speaking practice (Edge Function "speaking-ai").
-- Run once in Supabase → SQL Editor. Counts each learner's AI calls per day so one learner cannot run up the bill.
create table if not exists public.ai_speaking_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  kind text not null check (kind in ('turn', 'grade')),
  calls integer not null default 0,
  primary key (user_id, day, kind)
);
alter table public.ai_speaking_usage enable row level security;
-- no policies: only the Edge Function (service role) reads and writes it.

-- Adds one call; returns false (and adds nothing) when the learner has reached today's limit.
create or replace function public.ai_speaking_use(p_user uuid, p_kind text, p_limit integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare v integer;
begin
  insert into public.ai_speaking_usage (user_id, day, kind, calls) values (p_user, current_date, p_kind, 0)
    on conflict (user_id, day, kind) do nothing;
  update public.ai_speaking_usage set calls = calls + 1
    where user_id = p_user and day = current_date and kind = p_kind and calls < p_limit
    returning calls into v;
  return v is not null;
end $$;
revoke all on function public.ai_speaking_use(uuid, text, integer) from public, anon, authenticated;
