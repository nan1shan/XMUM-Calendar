import { test } from "node:test";
import assert from "node:assert/strict";
import { quickParse } from "./quickParse.js";
import { parseImport } from "./importParser.js";

const subjects = [{ label: "Advanced Analog (EEE315)" }, { label: "PCB (EEE222)" }, { label: "Control System (EEE319)" }];
const today = "2026-12-06"; // Sunday

test("new deadline with course code, type, date, time, location", () => {
  const r = quickParse("EEE315 quiz 12/21 17:00 A3_620", { today, subjects });
  assert.deepEqual(r.events[0], { date: "2026-12-21", time: "17:00", type: "quiz", course: "Advanced Analog (EEE315)", title: "quiz", location: "A3_620" });
});

test("relative dates, chinese time, year rollover, week items", () => {
  const r = quickParse("PCB 小组作业 1/3 23:59\nEEE319 作业 明天 晚上8点\nHV presentation W13\nEEE222 报告 下周一", { today, subjects });
  assert.equal(r.events[0].date, "2027-01-03");
  assert.equal(r.events[0].course, "PCB (EEE222)");
  assert.equal(r.events[1].date, "2026-12-07");
  assert.equal(r.events[1].time, "20:00");
  assert.deepEqual(r.weekEvents[0], { week: "Week 13", type: "pre", course: "HV", title: "presentation" });
  assert.equal(r.events[2].date, "2026-12-07");
});

test("move and delete resolve against existing events", () => {
  const existing = [
    { id: 1, date: "2026-12-18", time: "14:00", type: "quiz", course: "Advanced Analog (EEE315)", title: "Quiz（14:00–16:00）", done: false },
    { id: 2, date: "2026-12-18", time: "23:59", type: "asm", course: "Advanced Analog (EEE315)", title: "Group Assignment", done: false },
  ];
  const q = quickParse("改 EEE315 quiz 到 12/21 17:00\n删 EEE315 Group Assignment", { today, subjects });
  assert.equal(q.errors.length, 0);
  const r = parseImport(q, { existingEvents: existing });
  assert.equal(r.errors.length, 0, r.errors.join());
  assert.deepEqual(r.updates[0].set, { date: "2026-12-21", time: "17:00" });
  assert.equal(r.updates[0].id, 1);
  assert.equal(r.deletes[0].id, 2);
});

test("ambiguous match is reported, not guessed", () => {
  const existing = [
    { id: 1, date: "2026-12-18", type: "asm", course: "PCB (EEE222)", title: "Group Assignment" },
    { id: 2, date: "2027-01-03", type: "asm", course: "PCB (EEE222)", title: "Individual Final Project" },
  ];
  const r = parseImport({ deletes: [{ match: { course: "PCB" } }] }, { existingEvents: existing });
  assert.equal(r.deletes.length, 0);
  assert.match(r.errors[0], /匹配到 2 条/);
});

test("tasks line and missing date error", () => {
  const r = quickParse("待办 明天 晚上 复习样题\n随便写写", { today, subjects });
  assert.deepEqual(r.tasks[0], { date: "2026-12-07", period: "evening", time: "", title: "复习样题" });
  assert.equal(r.errors.length, 1);
});
