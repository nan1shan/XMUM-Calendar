// Builds an iCalendar (.ics) file from deadlines and daily tasks.
// Shared by the Vercel subscription endpoint (api/feed.js) and the in-app "download .ics" button.
//
// Reminder rules:
// - Daily task with a start time → event at that time, alert at start.
// - Daily task with only a period → event at the period's start (09:00 / 14:00 / 19:00), alert at start.
// - Daily task "any time" → all-day event, alert at 08:30 that day.
// - Deadline → event at its due time, ONE alert at 21:00 the evening before.
// - Deadline due 00:00–05:59 → counts as due the night before: 21:00 the evening before that,
//   plus 12:00 and 20:00 on the effective day itself.
// - Exam, midterm, quiz, presentation → 21:00 the evening before, plus 30 minutes before the start (time to walk there).
//   Without a time there is no start, so no 30-minute alert; between 00:00 and 05:59 only the 30-minute alert.
// Completed items and undated items are left out, so they disappear from a subscribed calendar.

import { addLocalDays, formatTaskTime, getDueAt, getEffectiveDate, isMidnight } from "./dailyPlannerUtils.js";

const UTC_OFFSET_MINUTES = 8 * 60; // Malaysia time, no daylight saving
const PERIOD_START = { morning: "09:00", afternoon: "14:00", evening: "19:00" };
const TASK_MINUTES = 30;
const ANYTIME_ALERT = "PT8H30M";
const DDL_ALERT_TIME = "21:00";
const MIDNIGHT_ALERT_TIMES = ["12:00", "20:00"];
const START_ALERT_TYPES = ["exam", "midterm", "quiz", "pre"];
const START_ALERT_MINUTES = 30;

function pad(n) { return String(n).padStart(2, "0"); }

// "2026-12-05" + "14:30" (local) → Date in UTC
function localToDate(date, time) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = (time || "00:00").split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - UTC_OFFSET_MINUTES * 60000);
}

function utcStamp(date) {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`;
}

function dateValue(date) { return date.replaceAll("-", ""); }

export function escapeText(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

// RFC 5545: lines longer than 75 octets are folded with CRLF + space.
export function foldLine(line) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    if (size + len > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += ch;
    size += len;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

function minutesBetween(from, to) { return Math.round((to - from) / 60000); }

function alarm(trigger, description) {
  return ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeText(description)}`, `TRIGGER:${trigger}`, "END:VALARM"];
}

export function taskToVevent(task, stamp) {
  if (!task.task_date || task.is_completed) return null;
  const lines = ["BEGIN:VEVENT", `UID:task-${task.id}@xmum-calendar`, `DTSTAMP:${stamp}`];
  const time = task.start_time ? String(task.start_time).slice(0, 5) : PERIOD_START[task.period];
  if (time) {
    const start = localToDate(task.task_date, time);
    const end = new Date(start.getTime() + TASK_MINUTES * 60000);
    lines.push(`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`);
    lines.push(`SUMMARY:${escapeText(task.title)}`);
    lines.push(...alarm("PT0M", task.title));
  } else {
    lines.push(`DTSTART;VALUE=DATE:${dateValue(task.task_date)}`, `DTEND;VALUE=DATE:${dateValue(addLocalDays(task.task_date, 1))}`);
    lines.push(`SUMMARY:${escapeText(task.title)}`);
    lines.push(...alarm(ANYTIME_ALERT, task.title));
  }
  if (task.updated_at) lines.push(`LAST-MODIFIED:${utcStamp(new Date(task.updated_at))}`);
  lines.push("END:VEVENT");
  return lines;
}

const TYPE_LABEL = {
  exam: "Exam", midterm: "Midterm", project: "Project", asm: "Assignment",
  quiz: "Quiz", pre: "Presentation", replace: "Replacement Class", other: "Other",
};

// Minutes before the deadline for each alert. `eve` is the 21:00 alert every normal deadline gets.
function eventAlerts(ev) {
  const due = getDueAt(ev);
  const day = getEffectiveDate(ev);
  const before = (date, time) => minutesBetween(localToDate(date, time), due);
  const eve = before(addLocalDays(day, -1), DDL_ALERT_TIME);
  const midnight = isMidnight(ev.time);
  if (START_ALERT_TYPES.includes(ev.type)) {
    if (!ev.time) return { eve, all: [eve] };
    return { eve, all: midnight ? [START_ALERT_MINUTES] : [eve, START_ALERT_MINUTES] };
  }
  return { eve, all: midnight ? [eve, ...MIDNIGHT_ALERT_TIMES.map(time => before(day, time))] : [eve] };
}

export function eventToVevent(ev, stamp) {
  if (!ev.date || ev.date.startsWith("WEEK:") || ev.done) return null;
  const due = new Date(getDueAt(ev));
  const summary = `DDL · ${ev.course ? ev.course + " " : ""}${ev.title}`;
  const type = TYPE_LABEL[ev.type] || "";
  const lines = [
    "BEGIN:VEVENT",
    `UID:ddl-${ev.id}@xmum-calendar`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utcStamp(due)}`,
    `DTEND:${utcStamp(due)}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText([type, ev.location].filter(Boolean).join(" · "))}`,
  ];
  if (ev.location) lines.push(`LOCATION:${escapeText(ev.location)}`);
  for (const minutes of eventAlerts(ev).all) {
    const isStart = minutes === START_ALERT_MINUTES;
    const text = isStart
      ? [`${formatTaskTime(ev.time)} 开始`, type, `${ev.course ? ev.course + " " : ""}${ev.title}`, ev.location && `地点 ${ev.location}`].filter(Boolean).join(" · ")
      : summary;
    lines.push(...alarm(`-PT${minutes}M`, text));
  }
  lines.push("END:VEVENT");
  return lines;
}

export function buildCalendar({ events = [], tasks = [], name = "XMUM 日历", now = new Date() } = {}) {
  const stamp = utcStamp(now);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//XMUM Calendar//CN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(name)}`,
    "X-WR-TIMEZONE:Asia/Kuala_Lumpur",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const ev of events) {
    const v = eventToVevent(ev, stamp);
    if (v) lines.push(...v);
  }
  for (const task of tasks) {
    const v = taskToVevent(task, stamp);
    if (v) lines.push(...v);
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

// A fingerprint per item, used by the file export to skip items already exported unchanged.
// Deadlines whose alerts differ from the plain 21:00 one also carry their alert times, so they are exported
// again when the rules (or their type) change; everything else keeps its old fingerprint.
export function itemFingerprint(kind, item) {
  if (kind === "ddl") {
    const { eve, all } = eventAlerts(item);
    const alerts = all.length === 1 && all[0] === eve ? "" : `|alerts:${all.join(",")}`;
    return `ddl-${item.id}|${item.date}|${item.time}|${item.title}|${item.course}|${item.location}${alerts}`;
  }
  return `task-${item.id}|${item.task_date}|${item.start_time}|${item.period}|${item.title}`;
}
