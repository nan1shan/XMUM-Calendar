import test from "node:test";
import assert from "node:assert/strict";
import {
  addLocalDays,
  getAlignedWeekDates,
  getAlignedWeekRowCount,
  getDateInTimeZone,
  getCompletionCounts,
  getRollingDates,
  sortPlannerTasks,
  shouldShowPlannerReminder,
  getWeekdayIndex,
} from "./dailyPlannerUtils.js";

test("rolling dates cover seven consecutive local calendar days", () => {
  assert.deepEqual(getRollingDates("2026-10-16"), [
    "2026-10-16", "2026-10-17", "2026-10-18", "2026-10-19",
    "2026-10-20", "2026-10-21", "2026-10-22",
  ]);
});

test("date arithmetic handles month, year, and leap-day boundaries", () => {
  assert.equal(addLocalDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addLocalDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addLocalDays("2028-02-29", 1), "2028-03-01");
});

test("19 October 2026 is Monday and Kuala Lumpur's local date is independent of host timezone", () => {
  assert.equal(getWeekdayIndex("2026-10-19"), 1);
  assert.equal(getDateInTimeZone(new Date("2026-10-18T16:30:00.000Z")), "2026-10-19");
});

test("semester rows align dates with Monday or Sunday headings and retain the trailing partial row", () => {
  assert.deepEqual(getAlignedWeekDates("2026-09-29", "Mon", 3), [
    "2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25",
  ]);
  assert.deepEqual(getAlignedWeekDates("2026-09-29", "Sun", 3), [
    "2026-10-18", "2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24",
  ]);
  assert.equal(getAlignedWeekRowCount("2026-09-29", 17, "Mon"), 18);
  assert.equal(getAlignedWeekRowCount("2026-09-29", 17, "Sun"), 18);
});

test("completion counts include only planner tasks", () => {
  assert.deepEqual(getCompletionCounts([
    { is_completed: true }, { is_completed: false }, { is_completed: true },
  ]), { completed: 2, total: 3 });
  assert.deepEqual(getCompletionCounts([]), { completed: 0, total: 0 });
});

test("planner ordering is stable within each period", () => {
  const tasks = [
    { id: "b", period: "morning", sort_order: 2 },
    { id: "c", period: "afternoon", sort_order: 0 },
    { id: "a", period: "morning", sort_order: 0 },
  ];
  assert.deepEqual(sortPlannerTasks(tasks).map(task => task.id), ["a", "b", "c"]);
});

test("monthly planner reminders disappear after three elapsed calendar days without deleting tasks", () => {
  assert.equal(shouldShowPlannerReminder("2026-10-19", "2026-10-19"), true);
  assert.equal(shouldShowPlannerReminder("2026-10-18", "2026-10-19"), true);
  assert.equal(shouldShowPlannerReminder("2026-10-17", "2026-10-19"), true);
  assert.equal(shouldShowPlannerReminder("2026-10-16", "2026-10-19"), false);
  assert.equal(shouldShowPlannerReminder("2026-10-16", "2026-10-19", 4), true);
});

import { formatTaskTime, getPeriodForTime, sortDayTasks, getCarryOverTasks, getDaysUntil } from "./dailyPlannerUtils.js";

test("task times are trimmed to HH:MM and mapped to a period", () => {
  assert.equal(formatTaskTime("09:30:00"), "09:30");
  assert.equal(formatTaskTime(null), "");
  assert.equal(getPeriodForTime("11:59"), "morning");
  assert.equal(getPeriodForTime("12:00:00"), "afternoon");
  assert.equal(getPeriodForTime("19:00"), "evening");
  assert.equal(getPeriodForTime(""), null);
});

test("day tasks sort by period, then start time, then manual order", () => {
  const tasks = [
    { id: "any", period: "anytime", sort_order: 0 },
    { id: "pm-late", period: "afternoon", start_time: "16:00:00", sort_order: 0 },
    { id: "pm-none", period: "afternoon", sort_order: 0 },
    { id: "pm-early", period: "afternoon", start_time: "13:00:00", sort_order: 5 },
    { id: "eve", period: "evening", sort_order: 0 },
    { id: "am", period: "morning", sort_order: 1 },
  ];
  assert.deepEqual(sortDayTasks(tasks).map(t => t.id), ["am", "pm-early", "pm-late", "pm-none", "eve", "any"]);
});

test("carry-over keeps only recent undone dated tasks before today", () => {
  const tasks = [
    { id: "old", task_date: "2026-11-01", is_completed: false },
    { id: "y", task_date: "2026-12-04", is_completed: false },
    { id: "done", task_date: "2026-12-03", is_completed: true },
    { id: "today", task_date: "2026-12-05", is_completed: false },
    { id: "pool", task_date: null, is_completed: false },
    { id: "w", task_date: "2026-11-28", is_completed: false },
  ];
  assert.deepEqual(getCarryOverTasks(tasks, "2026-12-05").map(t => t.id), ["w", "y"]);
});

test("days until counts calendar days", () => {
  assert.equal(getDaysUntil("2026-12-05", "2026-12-05"), 0);
  assert.equal(getDaysUntil("2027-01-01", "2026-12-31"), 1);
  assert.equal(getDaysUntil("2026-12-01", "2026-12-05"), -4);
});
