export function getSubjectKey(label) {
  return (label || "").trim().replace(/\s+/g, " ").toLowerCase();
}

// Per-course progress for the "course cleared" badges. `clearedAt` only ever comes from the user's
// own confirmation: finishing everything on the calendar never sets it, because more work may still be announced.
export function getCourseProgress(subjects, events) {
  return subjects
    .filter(subject => subject.kind === "course")
    .map(subject => {
      const own = events.filter(event => getSubjectKey(event.course) === getSubjectKey(subject.label));
      const done = own.filter(event => event.done).length;
      return { ...subject, total: own.length, done, open: own.length - done, clearedAt: subject.cleared_at || null };
    });
}
