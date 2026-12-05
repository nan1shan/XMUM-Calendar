// Parses the import JSON (hand-written or produced by an external AI) into rows for the app.
// Format (version 1):
// {
//   "subjects": [{ "label": "PCB (EEE222)", "kind": "course" | "custom" }],
//   "events":   [{ "date": "YYYY-MM-DD", "time": "HH:MM" | "", "type": "asm", "course": "...", "title": "...", "location": "" }],
//   "weekEvents": [{ "week": "Week 13" | "REV" | "EXAM", "type": "pre", "course": "...", "title": "..." }],
//   "tasks":    [{ "date": "YYYY-MM-DD" | null, "period": "morning|afternoon|evening|anytime", "time": "HH:MM" | "", "title": "..." }]
// }

export const EVENT_TYPE_IDS = ["exam", "midterm", "project", "asm", "quiz", "pre", "replace", "other"];
const PERIODS = ["morning", "afternoon", "evening", "anytime"];
const TYPE_ALIASES = {
  assignment: "asm", homework: "asm", report: "asm", lab: "asm", "作业": "asm", "报告": "asm", "实验报告": "asm",
  test: "quiz", "测验": "quiz", "小测": "quiz",
  presentation: "pre", "展示": "pre", "汇报": "pre", "答辩": "pre",
  "期中": "midterm", "期末": "exam", final: "exam", "考试": "exam",
  "项目": "project", "大作业": "project",
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)(:\d{2})?$/;

function isValidDate(value) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function normTime(value) {
  if (value === undefined || value === null || value === "") return "";
  const m = String(value).trim().match(TIME_RE);
  if (!m) return null;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

function normType(value) {
  const raw = String(value || "").trim();
  const lower = raw.toLowerCase();
  if (EVENT_TYPE_IDS.includes(lower)) return lower;
  return TYPE_ALIASES[lower] || TYPE_ALIASES[raw] || "other";
}

function text(value, max = 200) {
  return String(value ?? "").trim().replace(/\s+/g, " ").slice(0, max);
}

// Strips ```json fences and any chatter around the outermost JSON object.
export function extractJson(raw) {
  const s = String(raw || "").trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : s;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("没有找到 JSON 对象");
  return JSON.parse(body.slice(start, end + 1));
}

export function parseImport(raw, { semId, existingEvents = [], existingTasks = [], existingSubjects = [] } = {}) {
  const data = typeof raw === "string" ? extractJson(raw) : raw;
  if (!data || typeof data !== "object") throw new Error("格式不对：最外层要是一个对象");
  const errors = [];
  const seen = new Set(existingEvents.map(ev => `${ev.date}|${text(ev.course).toLowerCase()}|${text(ev.title).toLowerCase()}`));
  const seenTasks = new Set(existingTasks.map(task => `${task.task_date || ""}|${text(task.title).toLowerCase()}`));

  const events = [];
  let duplicates = 0;
  const pushEvent = (row) => {
    const key = `${row.date}|${row.course.toLowerCase()}|${row.title.toLowerCase()}`;
    if (seen.has(key)) { duplicates++; return; }
    seen.add(key);
    events.push(row);
  };

  (Array.isArray(data.events) ? data.events : []).forEach((item, i) => {
    const date = text(item?.date, 10);
    const time = normTime(item?.time);
    const title = text(item?.title);
    if (!title) return errors.push(`events[${i}] 缺少 title`);
    if (!isValidDate(date)) return errors.push(`events[${i}]「${title}」日期不对：${item?.date}`);
    if (time === null) return errors.push(`events[${i}]「${title}」时间不对：${item?.time}`);
    pushEvent({ date, time, type: normType(item.type), course: text(item.course, 60), title, location: text(item.location, 80), done: false });
  });

  (Array.isArray(data.weekEvents) ? data.weekEvents : []).forEach((item, i) => {
    const title = text(item?.title);
    const week = text(item?.week, 20).replace(/^w(?:eek)?\s*(\d+)$/i, "Week $1");
    if (!title) return errors.push(`weekEvents[${i}] 缺少 title`);
    if (!/^(Week \d{1,2}|REV|EXAM)$/.test(week)) return errors.push(`weekEvents[${i}]「${title}」周次不对：${item?.week}`);
    if (!semId) return errors.push(`weekEvents[${i}] 需要先选择学期`);
    pushEvent({ date: `WEEK:${semId}:${week}`, time: "", type: normType(item.type), course: text(item.course, 60), title, location: "", done: false });
  });

  const tasks = [];
  (Array.isArray(data.tasks) ? data.tasks : []).forEach((item, i) => {
    const title = text(item?.title);
    if (!title) return errors.push(`tasks[${i}] 缺少 title`);
    const date = item?.date ? text(item.date, 10) : null;
    if (date && !isValidDate(date)) return errors.push(`tasks[${i}]「${title}」日期不对：${item.date}`);
    const time = normTime(item?.time);
    if (time === null) return errors.push(`tasks[${i}]「${title}」时间不对：${item.time}`);
    let period = PERIODS.includes(item?.period) ? item.period : "anytime";
    if (time && !PERIODS.includes(item?.period)) period = time < "12:00" ? "morning" : time < "18:00" ? "afternoon" : "evening";
    const key = `${date || ""}|${title.toLowerCase()}`;
    if (seenTasks.has(key)) { duplicates++; return; }
    seenTasks.add(key);
    tasks.push({ task_date: date, period, title, start_time: time || null });
  });

  const known = new Set(existingSubjects.map(s => s.label.toLowerCase()));
  const subjects = [];
  const addSubject = (label, kind) => {
    const clean = text(label, 60);
    if (!clean || known.has(clean.toLowerCase())) return;
    known.add(clean.toLowerCase());
    subjects.push({ label: clean, kind: kind === "custom" ? "custom" : "course" });
  };
  (Array.isArray(data.subjects) ? data.subjects : []).forEach(item => addSubject(item?.label, item?.kind));
  events.forEach(ev => addSubject(ev.course, "course"));

  return { events, tasks, subjects, errors, duplicates };
}

export const AI_PROMPT = `把下面的内容整理成 JSON，只输出 JSON，不要解释。时区按马来西亚时间（UTC+8）。

格式：
{
  "subjects": [{ "label": "课程名", "kind": "course" }],
  "events": [{ "date": "YYYY-MM-DD", "time": "HH:MM", "type": "asm", "course": "课程名", "title": "事项", "location": "" }],
  "weekEvents": [{ "week": "Week 13", "type": "pre", "course": "课程名", "title": "只知道周次的事项" }],
  "tasks": [{ "date": "YYYY-MM-DD", "period": "morning", "time": "", "title": "自己安排的待办" }]
}

规则：
- events 是有具体日期的截止或考试。type 只能是 exam / midterm / project / asm / quiz / pre / replace / other。
- 时刻不确定就把 time 写成 ""，不要编 23:59。"00:00 截止"就照写 00:00，日期写零点那天。
- 只知道第几周的写进 weekEvents；连周次都不知道的，写成 tasks，date 为 null，title 里注明"待确认"。
- tasks 是自己的计划，period 只能是 morning / afternoon / evening / anytime；"X 号前"就放在 X 号的前一天。
- 不确定的信息写进 title 括号里，不要丢。

内容：
`;
