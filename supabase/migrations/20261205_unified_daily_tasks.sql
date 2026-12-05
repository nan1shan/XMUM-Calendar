-- 每日任务合并：把旧的“近日计划 / 待办池”(todos) 和“每日计划”(daily_planner_tasks) 合成一张表。
-- 在 Supabase SQL Editor 里执行一次即可，可重复执行（不会重复导入）。
-- 旧的 todos 表不会被删除，确认新版本没问题后可以自己手动删。

-- 1. 允许“未安排日期”的任务
alter table public.daily_planner_tasks alter column task_date drop not null;

-- 2. 时段增加“晚上”和“不限时”
alter table public.daily_planner_tasks drop constraint if exists daily_planner_tasks_period_check;
alter table public.daily_planner_tasks
  add constraint daily_planner_tasks_period_check
  check (period in ('morning', 'afternoon', 'evening', 'anytime'));

-- 3. 开始时间（提醒按这个时间走），以及可选关联的 DDL
alter table public.daily_planner_tasks add column if not exists start_time time;
alter table public.daily_planner_tasks add column if not exists event_id text;
alter table public.daily_planner_tasks add column if not exists legacy_todo_id text;

-- 4. 把旧待办导入新表（近日计划保留日期，待办池变成“未安排”）
insert into public.daily_planner_tasks (user_id, task_date, period, title, is_completed, sort_order, created_at, legacy_todo_id)
select
  t.user_id,
  case when t.mode = 'planned' then t.todo_date else null end,
  'anytime',
  left(trim(t.text), 300),
  coalesce(t.done, false),
  0,
  coalesce(t.created_at, now()),
  t.id::text
from public.todos t
where length(trim(coalesce(t.text, ''))) > 0
  and not exists (
    select 1 from public.daily_planner_tasks d where d.legacy_todo_id = t.id::text
  );
