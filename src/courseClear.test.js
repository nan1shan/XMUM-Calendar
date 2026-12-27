import test from "node:test";
import assert from "node:assert/strict";
import { getCourseProgress } from "./courseClear.js";

const analog = { id: "1", kind: "course", label: "Advanced Analog (EEE315)", color: "#000" };

test("finishing every deadline does not clear the course", () => {
  const [course] = getCourseProgress([analog], [
    { course: "Advanced Analog (EEE315)", done: true },
    { course: " advanced  analog (eee315)", done: true },
  ]);
  assert.deepEqual([course.total, course.done, course.open, course.clearedAt], [2, 2, 0, null]);
});

test("a cleared course stays cleared and reports newly added work", () => {
  const cleared = { ...analog, cleared_at: "2026-12-27T02:00:00Z" };
  const [course] = getCourseProgress([cleared], [
    { course: analog.label, done: true },
    { course: analog.label, done: false },
    { course: "PCB", done: false },
  ]);
  assert.equal(course.clearedAt, "2026-12-27T02:00:00Z");
  assert.equal(course.open, 1);
});

test("custom items have no badge", () => {
  assert.deepEqual(getCourseProgress([{ id: "2", kind: "custom", label: "Club" }], []), []);
});
