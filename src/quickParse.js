// Keyword quick input: one item per line, free order. Turns lines into the import format.
//   EEE315 quiz 12/21 17:00 A3_620        → new deadline
//   PCB 小组作业 W13                        → week-only deadline
//   改 EEE315 quiz 到 12/21 17:00           → move an existing one
//   删 EEE315 quiz 12/18                    → delete an existing one
//   待办 明天 晚上 复习样题 / 任务 ...         → daily task

const TYPE_WORDS = [
  ["midterm", /^(midterm|mid-term|期中(考试)?)$/i],
  ["exam", /^(exam|final|finals|期末(考试)?|考试)$/i],
  ["quiz", /^(quiz|test|测验|小测|随堂测)$/i],
  ["pre", /^(pre|presentation|展示|汇报|答辩|pre展示)$/i],
  ["project", /^(project|proj|项目|大作业|final\s?project)$/i],
  ["asm", /^(asm|assignment|hw|homework|作业|报告|report|lab|实验报告|lab\s?report)$/i],
  ["replace", /^(补课|replacement)$/i],
];
const PERIOD_WORDS = { "上午": "morning", "早上": "morning", "下午": "afternoon", "中午": "afternoon", "晚上": "evening", "晚": "evening", "今晚": "evening" };
const WEEKDAYS = { "日": 0, "天": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6 };

const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function addDays(date, n) {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + n);
  return iso(d);
}

// Month/day without a year: pick the year that puts it nearest after "a month ago".
function withYear(m, d, today) {
  const y = Number(today.slice(0, 4));
  const cand = `${y}-${pad(m)}-${pad(d)}`;
  return cand < addDays(today, -60) ? `${y + 1}-${pad(m)}-${pad(d)}` : cand;
}

function readDate(token, today) {
  let m;
  if ((m = token.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  if ((m = token.match(/^(\d{1,2})[-/.](\d{1,2})$/))) return withYear(+m[1], +m[2], today);
  if ((m = token.match(/^(\d{1,2})月(\d{1,2})[日号]?$/))) return withYear(+m[1], +m[2], today);
  if (token === "今天") return today;
  if (token === "明天") return addDays(today, 1);
  if (token === "后天") return addDays(today, 2);
  if ((m = token.match(/^(下)?(?:周|星期|礼拜)([一二三四五六日天])$/))) {
    const target = WEEKDAYS[m[2]];
    const cur = new Date(`${today}T00:00:00`).getDay();
    if (!m[1]) return addDays(today, (target - cur + 7) % 7);
    const toNextMonday = ((8 - cur) % 7) || 7;
    return addDays(today, toNextMonday + (target + 6) % 7);
  }
  return null;
}

function readTime(token) {
  let m;
  if ((m = token.match(/^(\d{1,2})[:：](\d{2})$/))) return +m[1] < 24 ? `${pad(m[1])}:${m[2]}` : null;
  if ((m = token.match(/^(\d{1,2})(?::(\d{2}))?(am|pm)$/i))) {
    let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12;
    return `${pad(h)}:${m[2] || "00"}`;
  }
  if ((m = token.match(/^(\d{1,2})[点時时](半|(\d{1,2})分?)?$/))) return `${pad(m[1])}:${m[2] === "半" ? "30" : pad(m[3] || 0)}`;
  if (token === "零点" || token === "午夜") return "00:00";
  return null;
}

function readWeek(token) {
  const m = token.match(/^(?:w|week|第)?(\d{1,2})(?:周)?$/i);
  if (m && /^(w|week|第)/i.test(token)) return `Week ${+m[1]}`;
  if (/^(rev|revision)$/i.test(token)) return "REV";
  return null;
}

function readType(token) {
  const hit = TYPE_WORDS.find(([, re]) => re.test(token));
  return hit ? hit[0] : null;
}

function findCourse(token, subjects) {
  const low = token.toLowerCase();
  if (low.length < 2) return null;
  const exact = subjects.find(s => s.label.toLowerCase() === low);
  if (exact) return exact.label;
  const hits = subjects.filter(s => s.label.toLowerCase().includes(low));
  return hits.length === 1 ? hits[0].label : null;
}

const isLocation = token => /^@/.test(token) || /^[A-Z]{1,3}\d?[_-]\d{2,4}$/i.test(token) || /^(online|线上|zoom|teams)$/i.test(token);

function splitTokens(line) {
  // keep "12月21日" and "17:00" whole; split Chinese verbs off the front
  return line.replace(/[，,；;]/g, " ").replace(/(改到|改成|改为|→|->)/g, " → ").trim().split(/\s+/).filter(Boolean).map(t => (t === "到" ? "→" : t));
}

function parseFields(tokens, { today, subjects }) {
  const out = { date: null, time: null, week: null, type: null, course: null, location: "", period: null, words: [] };
  for (const raw of tokens) {
    const token = raw.trim();
    let v;
    const pm = token.match(/^(上午|早上|中午|下午|晚上|今晚)(.+)$/);
    if (pm && !out.time && (v = readTime(pm[2]))) {
      const [h, mm] = v.split(":").map(Number);
      const later = /下午|晚上|今晚/.test(pm[1]) || (pm[1] === "中午" && h < 3);
      out.time = `${pad(later && h < 12 ? h + 12 : h)}:${pad(mm)}`;
      out.period = PERIOD_WORDS[pm[1]] || out.period;
      continue;
    }
    if (!out.date && (v = readDate(token, today))) { out.date = v; continue; }
    if (!out.time && (v = readTime(token))) { out.time = v; continue; }
    if (!out.week && (v = readWeek(token))) { out.week = v; continue; }
    if (!out.period && PERIOD_WORDS[token]) { out.period = PERIOD_WORDS[token]; continue; }
    if (!out.course && (v = findCourse(token, subjects))) { out.course = v; continue; }
    if (!out.location && isLocation(token)) { out.location = token.replace(/^@/, ""); continue; }
    if (!out.type && (v = readType(token))) { out.type = v; out.words.push(token); continue; }
    out.words.push(token);
  }
  return out;
}

const TYPE_LABEL = { quiz: "Quiz", asm: "Assignment", pre: "Presentation", project: "Project", midterm: "Midterm", exam: "Exam", replace: "Replacement class", other: "DDL" };

export function quickParse(text, { today, subjects = [] }) {
  const result = { events: [], weekEvents: [], tasks: [], updates: [], deletes: [], errors: [] };
  const lines = String(text || "").split(/\n+/).map(l => l.trim()).filter(Boolean);
  lines.forEach((line, i) => {
    const where = `第 ${i + 1} 行`;
    let m;
    if ((m = line.match(/^(删除?|取消|del(ete)?)\s*(.+)$/i))) {
      const f = parseFields(splitTokens(m[3]), { today, subjects });
      result.deletes.push({ match: { course: f.course || "", title: f.words.join(" "), date: f.date || "", type: f.type || "" }, source: line });
      return;
    }
    if ((m = line.match(/^(改期?|修改|move|edit)\s*(.+)$/i)) || /(改到|改成|改为|→|->|\s到\s)/.test(line)) {
      const body = m ? m[2] : line;
      const tokens = splitTokens(body);
      const arrow = tokens.indexOf("→");
      if (arrow === -1) {
        // "改 EEE315 quiz 12/21 17:00" with no 到: everything after the course/type is the new value
        const f = parseFields(tokens, { today, subjects });
        if (!f.date && !f.time) { result.errors.push(`${where}：没看出要改成什么，用"改 课程 事项 到 新日期 新时间"`); return; }
        result.updates.push({ match: { course: f.course || "", title: f.words.join(" "), type: f.type || "" }, set: { ...(f.date && { date: f.date }), ...(f.time && { time: f.time }), ...(f.location && { location: f.location }) }, source: line });
        return;
      }
      const from = parseFields(tokens.slice(0, arrow).filter(t => t !== "到"), { today, subjects });
      const to = parseFields(tokens.slice(arrow + 1), { today, subjects });
      const set = {};
      if (to.date) set.date = to.date;
      if (to.time) set.time = to.time;
      if (to.location) set.location = to.location;
      if (to.words.length && !to.date && !to.time) set.title = to.words.join(" ");
      if (!Object.keys(set).length) { result.errors.push(`${where}：没看出要改成什么`); return; }
      result.updates.push({ match: { course: from.course || "", title: from.words.join(" "), date: from.date || "", type: from.type || "" }, set, source: line });
      return;
    }
    if ((m = line.match(/^(待办|任务|todo|task)[:：\s]*(.+)$/i))) {
      const f = parseFields(splitTokens(m[2]), { today, subjects });
      const title = [f.course, ...f.words].filter(Boolean).join(" ");
      if (!title) { result.errors.push(`${where}：任务没有内容`); return; }
      result.tasks.push({ date: f.date || today, period: f.period || "anytime", time: f.time || "", title });
      return;
    }
    const f = parseFields(splitTokens(line), { today, subjects });
    const type = f.type || "other";
    let words = f.words;
    let course = f.course || "";
    // unknown course code like "EEE222" or "PCB" at the front becomes the course
    if (!course && words.length > 1 && /^[A-Za-z]{2,}\d*$|^[A-Z]{2,}\d{2,}$/.test(words[0]) && !readType(words[0])) {
      course = words[0];
      words = words.slice(1);
    }
    const title = words.length ? words.join(" ") : TYPE_LABEL[type];
    if (f.week && !f.date) { result.weekEvents.push({ week: f.week, type, course, title }); return; }
    if (!f.date) { result.errors.push(`${where}「${line}」：没找到日期（例：12/21、明天、下周一、W13）`); return; }
    result.events.push({ date: f.date, time: f.time || "", type, course, title, location: f.location });
  });
  return result;
}
