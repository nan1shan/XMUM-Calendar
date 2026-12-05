-- 手机日历订阅：每个用户一条私密令牌，订阅链接凭令牌读取自己的 DDL 和每日任务。
-- 在 Supabase SQL Editor 执行一次即可，可重复执行。
-- 不需要 service role 密钥：读取通过下面的 security definer 函数完成，只认令牌。

create table if not exists public.calendar_feeds (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token text not null unique,
  created_at timestamptz not null default now()
);

alter table public.calendar_feeds enable row level security;

drop policy if exists "Users manage their own feed" on public.calendar_feeds;
create policy "Users manage their own feed"
  on public.calendar_feeds for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and length(token) >= 32);

grant select, insert, update, delete on public.calendar_feeds to authenticated;
revoke all on table public.calendar_feeds from anon;

-- 订阅接口调用：凭令牌返回 7 天前到 180 天后的未完成 DDL 和每日任务。
create or replace function public.get_calendar_feed(feed_token text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  owner uuid;
  from_date text := to_char((now() at time zone 'Asia/Kuala_Lumpur')::date - 7, 'YYYY-MM-DD');
  to_date_ text := to_char((now() at time zone 'Asia/Kuala_Lumpur')::date + 180, 'YYYY-MM-DD');
begin
  if feed_token is null or length(feed_token) < 32 then
    return null;
  end if;
  select user_id into owner from public.calendar_feeds where token = feed_token;
  if owner is null then
    return null;
  end if;
  return json_build_object(
    'events', coalesce((
      select json_agg(json_build_object(
        'id', e.id, 'date', e.date, 'time', e.time, 'type', e.type,
        'course', e.course, 'title', e.title, 'location', e.location, 'done', e.done))
      from public.events e
      where e.user_id = owner and coalesce(e.done, false) = false
        and e.date::text >= from_date and e.date::text <= to_date_
    ), '[]'::json),
    'tasks', coalesce((
      select json_agg(json_build_object(
        'id', t.id, 'task_date', t.task_date, 'start_time', t.start_time, 'period', t.period,
        'title', t.title, 'is_completed', t.is_completed, 'updated_at', t.updated_at))
      from public.daily_planner_tasks t
      where t.user_id = owner and t.is_completed = false and t.task_date is not null
        and t.task_date >= ((now() at time zone 'Asia/Kuala_Lumpur')::date - 7)
        and t.task_date <= ((now() at time zone 'Asia/Kuala_Lumpur')::date + 180)
    ), '[]'::json)
  );
end;
$$;

revoke all on function public.get_calendar_feed(text) from public;
grant execute on function public.get_calendar_feed(text) to anon, authenticated;
