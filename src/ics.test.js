import test from "node:test";
import assert from "node:assert/strict";
import { buildCalendar, eventToVevent, taskToVevent, foldLine, escapeText, itemFingerprint } from "./ics.js";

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

// When each alert goes off, in Malaysia time.
function alertTimes(ev) {
  const lines = eventToVevent({ id: 1, title: "x", ...ev }, stamp);
  const [, y, mo, d, h, mi] = lines.find(l => l.startsWith("DTSTART:")).match(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/).map(Number);
  return lines.filter(l => l.startsWith("TRIGGER:")).map(l => {
    const minutes = Number(l.match(/^TRIGGER:-PT(\d+)M$/)[1]);
    return new Date(Date.UTC(y, mo - 1, d, h + 8, mi - minutes)).toISOString().slice(0, 16).replace("T", " ");
  });
}

test("after-midnight deadline alerts the evening before its effective day, then at 12:00 and 20:00 that day", () => {
  const expected = ["2026-12-30 21:00", "2026-12-31 12:00", "2026-12-31 20:00"];
  assert.deepEqual(alertTimes({ date: "2027-01-01", time: "00:00", type: "asm" }), expected);
  assert.deepEqual(alertTimes({ date: "2027-01-01", time: "05:59", type: "project" }), expected);
});

test("06:00 and no-time deadlines keep the single 21:00 alert", () => {
  assert.deepEqual(alertTimes({ date: "2027-01-01", time: "06:00", type: "asm" }), ["2026-12-31 21:00"]);
  assert.deepEqual(alertTimes({ date: "2027-01-01", time: "", type: "asm" }), ["2026-12-31 21:00"]);
});

test("exam, midterm, quiz and presentation also alert 30 minutes before the start", () => {
  for (const type of ["exam", "midterm", "quiz", "pre"]) {
    assert.deepEqual(alertTimes({ date: "2027-01-01", time: "10:00", type }), ["2026-12-31 21:00", "2027-01-01 09:30"]);
    assert.deepEqual(alertTimes({ date: "2027-01-01", time: "06:00", type }), ["2026-12-31 21:00", "2027-01-01 05:30"]);
    assert.deepEqual(alertTimes({ date: "2027-01-01", time: "", type }), ["2026-12-31 21:00"]);
    assert.deepEqual(alertTimes({ date: "2027-01-01", time: "00:00", type }), ["2026-12-31 23:30"]);
  }
});

test("the start alert names time, course, title and, when set, the room", () => {
  const ev = { id: 1, date: "2027-01-12", time: "09:00", type: "exam", course: "EEE315", title: "Final", location: "A3_620" };
  assert.ok(eventToVevent(ev, stamp).includes("DESCRIPTION:09:00 开始 · Exam · EEE315 Final · 地点 A3_620"));
  assert.ok(eventToVevent({ ...ev, location: "" }, stamp).includes("DESCRIPTION:09:00 开始 · Exam · EEE315 Final"));
});

test("fingerprints change only for deadlines whose alerts changed", () => {
  const ev = { id: 1, date: "2027-01-12", time: "09:00", type: "asm", course: "DB", title: "x", location: "" };
  const old = e => `ddl-${e.id}|${e.date}|${e.time}|${e.title}|${e.course}|${e.location}`;
  assert.equal(itemFingerprint("ddl", ev), old(ev));
  assert.equal(itemFingerprint("ddl", { ...ev, type: "quiz", time: "" }), old({ ...ev, time: "" }));
  assert.notEqual(itemFingerprint("ddl", { ...ev, type: "quiz" }), old(ev));
  assert.notEqual(itemFingerprint("ddl", { ...ev, time: "00:00" }), old({ ...ev, time: "00:00" }));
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
