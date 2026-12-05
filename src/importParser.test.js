import { test } from "node:test";
import assert from "node:assert/strict";
import { parseImport, extractJson } from "./importParser.js";

test("extractJson strips fences and chatter", () => {
  assert.deepEqual(extractJson('好的：\n```json\n{"events":[]}\n```'), { events: [] });
});

test("parses events, week events, tasks and subjects", () => {
  const r = parseImport({
    events: [{ date: "2026-12-21", time: "00:00", type: "Assignment", course: "Control", title: "A1" },
             { date: "2026-12-24", time: "", type: "project", course: "PCB", title: "Fab" }],
    weekEvents: [{ week: "W13", type: "pre", course: "HV", title: "Sim" }],
    tasks: [{ date: null, period: "anytime", title: "确认" }, { date: "2026-12-20", time: "20:00", title: "交 A1" }],
  }, { semId: "2026-Sep", existingSubjects: [{ label: "pcb" }] });
  assert.equal(r.errors.length, 0);
  assert.equal(r.events[0].type, "asm");
  assert.equal(r.events[0].time, "00:00");
  assert.equal(r.events[1].time, "");
  assert.equal(r.events[2].date, "WEEK:2026-Sep:Week 13");
  assert.equal(r.tasks[1].period, "evening");
  assert.deepEqual(r.subjects.map(s => s.label), ["Control", "HV"]);
});

test("skips duplicates and reports bad rows", () => {
  const r = parseImport({ events: [{ date: "2026-12-21", course: "C", title: "A1" }, { date: "2026-13-01", title: "x" }] },
    { existingEvents: [{ date: "2026-12-21", course: "c", title: "a1" }] });
  assert.equal(r.events.length, 0);
  assert.equal(r.duplicates, 1);
  assert.equal(r.errors.length, 1);
});
