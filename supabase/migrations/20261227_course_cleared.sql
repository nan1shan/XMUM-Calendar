-- 单科通关：记录用户手动确认“这门课这学期全部结束”的时间，空值表示还没通关。
-- user_labels 每行就是某个用户某个学期的一门课，所以直接加一列。
-- 在 Supabase SQL Editor 执行一次即可，可重复执行，不影响已有数据。
alter table public.user_labels add column if not exists cleared_at timestamptz;
