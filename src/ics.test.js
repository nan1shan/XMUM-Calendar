import test from "node:test";
import assert from "node:assert/strict";
import { buildCalendar, eventToVevent, taskToVevent, foldLine, escapeText } from "./ics.js";

const stamp = "20261205T000000Z";

test("timed task starts at its time (Malaysia → UTC) and alerts at start", () => {
  const v = taskToVevent({ id: "a", task_date: "2026-12-05", start_time: "15:30:00", period: "afternoon", title: "写初稿" }, stamp).join("\n");
  assert.match(v, /DTSTART:20261205T073000Z/);
  assert.match(v, /DTEND:20261205T080000Z/);
  assert.match(v, /TRIGGER:PT0M/);
});

test("period-only task uses the period start; any-time task is all-day with 08:30 alert", () => {
  const evening = taskToVevent({ id: "b", task_date: "2026-12-05", period: "evening", title: "健身" }, stamp).join("\n");
  assert.match(evening, /DTSTART:20261205T110000Z/);
  const any = taskToVevent({ id: "c", task_date: "2026-12-31", period: "anytime", title: "x" }, stamp).join("\n");
  assert.match(any, /DTSTART;VALUE=DATE:20261231/);
  assert.match(any, /DTEND;VALUE=DATE:20270101/);
  assert.match(any, /TRIGGER:PT8H30M/);
});

test("completed and unscheduled tasks are left out", () => {
  assert.equal(taskToVevent({ id: "d", task_date: "2026-12-05", period: "morning", title: "x", is_completed: true }, stamp), null);
  assert.equal(taskToVevent({ id: "e", task_date: null, period: "anytime", title: "x" }, stamp), null);
});

test("deadline alerts at 21:00 the evening before", () => {
  // due 12/10 23:59 → alert 12/9 21:00 = 26h59m earlier
  const v = eventToVevent({ id: 5, date: "2026-12-10", time: "23:59", course: "DB", title: "Milestone", type: "project" }, stamp).join("\n");
  assert.match(v, /DTSTART:20261210T155900Z/);
  assert.match(v, /TRIGGER:-PT1619M/);
  assert.match(v, /SUMMARY:DDL · DB Milestone/);
});

test("after-midnight deadline alerts two evenings before its calendar date", () => {
  // due 12/6 02:00 → effectively 12/5 → alert 12/4 21:00 = 29h earlier
  const v = eventToVevent({ id: 3, date: "2026-12-06", time: "02:00", title: "Slides" }, stamp).join("\n");
  assert.match(v, /TRIGGER:-PT1740M/);
});

test("done and week-level deadlines are left out", () => {
  assert.equal(eventToVevent({ id: 1, date: "2026-12-06", time: "10:00", title: "x", done: true }, stamp), null);
  assert.equal(eventToVevent({ id: 2, date: "WEEK:2026-Sep:Week 11", title: "x" }, stamp), null);
});

test("text is escaped and long lines are folded at 75 octets", () => {
  assert.equal(escapeText("a,b;c\nd\\"), "a\\,b\\;c\\nd\\\\");
  const folded = foldLine("SUMMARY:" + "中".repeat(40));
  for (const part of folded.split("\r\n")) assert.ok(new TextEncoder().encode(part).length <= 75);
  assert.equal(folded.replaceAll("\r\n ", ""), "SUMMARY:" + "中".repeat(40));
});

test("calendar wraps events with CRLF line endings", () => {
  const ics = buildCalendar({ events: [{ id: 1, date: "2026-12-10", time: "10:00", title: "Quiz" }], tasks: [], now: new Date("2026-12-05T00:00:00Z") });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
});
