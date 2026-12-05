export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDateInTimeZone(date = new Date(), timeZone = "Asia/Kuala_Lumpur") {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function getWeekdayIndex(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function getAlignedWeekDates(semesterStart, weekStartsOn, rowIndex) {
  const firstWeekday = weekStartsOn === "Mon" ? 1 : 0;
  const leadingDays = (getWeekdayIndex(semesterStart) - firstWeekday + 7) % 7;
  return Array.from({ length: 7 }, (_, index) =>
    addLocalDays(semesterStart, rowIndex * 7 + index - leadingDays)
  );
}

export function getAlignedWeekRowCount(semesterStart, totalWeeks, weekStartsOn) {
  const firstWeekday = weekStartsOn === "Mon" ? 1 : 0;
  const leadingDays = (getWeekdayIndex(semesterStart) - firstWeekday + 7) % 7;
  return Math.ceil((leadingDays + totalWeeks * 7) / 7);
}

export function addLocalDays(dateString, amount) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return getLocalDate(date);
}

export function getRollingDates(startDate, count = 7) {
  return Array.from({ length: count }, (_, index) => addLocalDays(startDate, index));
}

export function shouldShowPlannerReminder(taskDate, today, graceDays = 3) {
  return taskDate > addLocalDays(today, -graceDays);
}

export function sortPlannerTasks(tasks) {
  const periodOrder = { morning: 0, afternoon: 1 };
  return [...tasks].sort((a, b) =>
    (periodOrder[a.period] ?? 2) - (periodOrder[b.period] ?? 2) ||
    (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
    (a.created_at || "").localeCompare(b.created_at || "")
  );
}

export function getCompletionCounts(tasks = []) {
  return tasks.reduce((counts, task) => {
    counts.total += 1;
    if (task.is_completed) counts.completed += 1;
    return counts;
  }, { completed: 0, total: 0 });
}

export const TASK_PERIODS = ["morning", "afternoon", "evening", "anytime"];

// "09:30:00" (Postgres time) or "09:30" → "09:30"; empty → ""
export function formatTaskTime(value) {
  return value ? String(value).slice(0, 5) : "";
}

export function getPeriodForTime(time) {
  const value = formatTaskTime(time);
  if (!value) return null;
  if (value < "12:00") return "morning";
  if (value < "18:00") return "afternoon";
  return "evening";
}

// Within one day: by period, then tasks with a start time in time order, then manual order.
export function sortDayTasks(tasks) {
  const periodOrder = { morning: 0, afternoon: 1, evening: 2, anytime: 3 };
  return [...tasks].sort((a, b) => {
    const period = (periodOrder[a.period] ?? 4) - (periodOrder[b.period] ?? 4);
    if (period) return period;
    const at = formatTaskTime(a.start_time), bt = formatTaskTime(b.start_time);
    if (at && bt && at !== bt) return at.localeCompare(bt);
    if (at && !bt) return -1;
    if (!at && bt) return 1;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      (a.created_at || "").localeCompare(b.created_at || "");
  });
}

// Undone tasks from the last `days` days before `today`, oldest first.
export function getCarryOverTasks(tasks, today, days = 14) {
  const earliest = addLocalDays(today, -days);
  return tasks
    .filter(task => task.task_date && !task.is_completed && task.task_date < today && task.task_date >= earliest)
    .sort((a, b) => a.task_date.localeCompare(b.task_date));
}

export function getDaysUntil(dateString, today) {
  const [y1, m1, d1] = dateString.split("-").map(Number);
  const [y2, m2, d2] = today.split("-").map(Number);
  return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000);
}
