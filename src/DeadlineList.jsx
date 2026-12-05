import { useEffect, useState } from "react";
import { addLocalDays, getDaysUntil } from "./dailyPlannerUtils";

const copy = {
  zh: {
    overdue: "已过期未完成", today: "今天", tomorrow: "明天", empty: "没有事项",
    more: "再显示 2 周", pending: "日期待定", noCourse: "未分类",
    dueIn: n => n === 0 ? "今天" : n === 1 ? "明天" : n > 0 ? `${n} 天` : `过期 ${-n} 天`,
    weekday: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    range: n => `今天起 ${n} 天`, done: "完成", undo: "撤销", holiday: "假期", allClear: "这段时间没有截止事项",
    midnight: "凌晨截止，前一晚做完",
  },
  en: {
    overdue: "Overdue", today: "Today", tomorrow: "Tomorrow", empty: "Nothing due",
    more: "Show 2 more weeks", pending: "Date TBD", noCourse: "Uncategorized",
    dueIn: n => n === 0 ? "Today" : n === 1 ? "Tomorrow" : n > 0 ? `${n} days` : `${-n}d overdue`,
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    range: n => `Next ${n} days`, done: "Done", undo: "Undo", holiday: "Holiday", allClear: "Nothing due in this range",
    midnight: "Due after midnight — finish the night before",
  },
};


const heroCopy = {
  zh: {
    greet: h => h < 5 ? "夜深了" : h < 11 ? "早上好" : h < 13 ? "中午好" : h < 18 ? "下午好" : "晚上好",
    weekday: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    next: "下一个截止", none: "接下来没有截止事项，放松一下",
    left: (d, h, m) => d > 0 ? `还有 ${d} 天 ${h} 小时` : h > 0 ? `还剩 ${h} 小时 ${m} 分` : `还剩 ${m} 分钟`,
    today: "今日任务", week: "7 天内 DDL", done: "本周已完成",
    plan: "安排今天", add: "+ 添加 DDL",
    startTitle: "从这里开始", startText: "三步就能让日历替你记事、到点提醒你。",
    s1: "添加第一个 DDL", imp: "已经有整理好的清单？批量导入 →", s2: "安排今天要做的事", s3: "同步到手机日历",
  },
  en: {
    greet: h => h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening",
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    next: "Next deadline", none: "Nothing due next. Enjoy the breather",
    left: (d, h, m) => d > 0 ? `${d}d ${h}h left` : h > 0 ? `${h}h ${m}m left` : `${m}m left`,
    today: "Today's tasks", week: "Due in 7 days", done: "Done this week",
    plan: "Plan today", add: "+ Add deadline",
    startTitle: "Start here", startText: "Three steps and the calendar keeps track and reminds you on time.",
    s1: "Add your first deadline", imp: "Already have a list? Import it →", s2: "Plan what to do today", s3: "Sync to your phone calendar",
  },
};

// Deadline moment in Malaysia time (UTC+8), as a timestamp.
function dueAt(ev) {
  const [y, m, d] = ev.date.split("-").map(Number);
  const [hh, mm] = (ev.time || "23:59").split(":").map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) - 8 * 3600000;
}

function Ring({ value, total }) {
  const pct = total ? value / total : 0;
  const r = 16, c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r={r} className="ring-track" />
      <circle cx="20" cy="20" r={r} className="ring-value" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
    </svg>
  );
}

export function TodayHero({ today, events, taskCounts, weekLabel, lang, getVisualColor, onAdd, onGoTasks, onOpenSync, onImport, isEmpty }) {
  const t = heroCopy[lang];
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  if (isEmpty) {
    return (
      <section className="hero hero-start">
        <h2>{t.startTitle}</h2>
        <p>{t.startText}</p>
        <div className="start-steps">
          <button type="button" onClick={onAdd}><b>1</b>{t.s1}</button>
          <button type="button" onClick={onGoTasks}><b>2</b>{t.s2}</button>
          <button type="button" onClick={onOpenSync}><b>3</b>{t.s3}</button>
        </div>
        <button type="button" className="hero-import" onClick={onImport}>{t.imp}</button>
      </section>
    );
  }

  const d = new Date(`${today}T00:00:00`);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kuala_Lumpur" }).format(now));
  const dated = events.filter(ev => ev.date && !ev.date.startsWith("WEEK:"));
  const upcoming = dated.filter(ev => !ev.done && dueAt(ev) >= now).sort((a, b) => dueAt(a) - dueAt(b));
  const next = upcoming[0];
  const weekEnd = addLocalDays(today, 6);
  const weekStart = addLocalDays(today, -6);
  const dueWeek = dated.filter(ev => !ev.done && ev.date >= today && ev.date <= weekEnd).length;
  const doneWeek = dated.filter(ev => ev.done && ev.date >= weekStart && ev.date <= weekEnd).length;
  let left = "";
  if (next) {
    const mins = Math.max(0, Math.floor((dueAt(next) - now) / 60000));
    left = t.left(Math.floor(mins / 1440), Math.floor((mins % 1440) / 60), mins % 60);
  }
  const urgent = next && dueAt(next) - now < 24 * 3600000;

  return (
    <section className="hero">
      <div className="hero-top">
        <div>
          <p className="hero-date">{d.getMonth() + 1}/{d.getDate()} {t.weekday[d.getDay()]}{weekLabel ? ` · ${weekLabel}` : ""}</p>
          <h2>{t.greet(hour)}</h2>
        </div>
        <button type="button" className="hero-plan" onClick={onGoTasks}>{t.plan} →</button>
      </div>
      <div className={`hero-next ${urgent ? "is-urgent" : ""}`} style={next ? { "--event-color": getVisualColor(next) } : undefined}>
        <span className="hero-label">{t.next}</span>
        {next ? (
          <>
            <strong>{next.course ? `${next.course} · ` : ""}{next.title}</strong>
            <span className="hero-left">{left}</span>
          </>
        ) : <strong className="hero-none">{t.none}</strong>}
      </div>
      <div className="hero-stats">
        <div className="hero-stat">
          <Ring value={taskCounts.completed} total={taskCounts.total} />
          <div><strong>{taskCounts.completed}/{taskCounts.total}</strong><span>{t.today}</span></div>
        </div>
        <div className="hero-stat"><div><strong>{dueWeek}</strong><span>{t.week}</span></div></div>
        <div className="hero-stat"><div><strong>{doneWeek}</strong><span>{t.done}</span></div></div>
      </div>
    </section>
  );
}

function isMidnight(time) { return !!time && time >= "00:00" && time <= "05:59"; }

function urgencyClass(ev, today) {
  if (ev.done) return "";
  let n = getDaysUntil(ev.date, today);
  if (isMidnight(ev.time)) n -= 1;
  if (n <= 1) return "is-urgent";
  if (n <= 3) return "is-soon";
  return "";
}

function EventRow({ ev, today, t, getTypeInfo, getVisualColor, onToggleDone, onOpen }) {
  const type = getTypeInfo(ev.type);
  const n = getDaysUntil(ev.date, today);
  return (
    <li className={`ddl-row ${ev.done ? "is-done" : ""} ${urgencyClass(ev, today)}`} style={{ "--event-color": getVisualColor(ev) }}>
      <button type="button" className="task-check" aria-label={ev.done ? t.undo : t.done} onClick={() => onToggleDone(ev)}>
        {ev.done ? "✓" : ""}
      </button>
      <button type="button" className="ddl-body" onClick={() => onOpen(ev.date)}>
        <span className="ddl-line1">
          <span className="ddl-course">{ev.course || t.noCourse}</span>
          <span className="type-tag">{type.label}</span>
        </span>
        <span className="ddl-title">{ev.title}</span>
        <span className="ddl-meta">
          {ev.time && <span>{ev.time}</span>}
          {ev.location && <span>{ev.location}</span>}
          {isMidnight(ev.time) && !ev.done && <span className="ddl-warn">{t.midnight}</span>}
        </span>
      </button>
      {!ev.done && <span className="ddl-countdown">{t.dueIn(n)}</span>}
    </li>
  );
}

export default function DeadlineList({
  today, days, events, weekPending, holidays, lang, getTypeInfo, getVisualColor,
  onToggleDone, onOpenDate, onOpenWeek, onMore, hero,
}) {
  const t = copy[lang];
  const end = addLocalDays(today, days - 1);
  const dated = events.filter(ev => ev.date && !ev.date.startsWith("WEEK:"));
  const overdue = dated
    .filter(ev => !ev.done && ev.date < today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const inRange = dated
    .filter(ev => ev.date >= today && ev.date <= end)
    .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  const byDate = new Map();
  for (const ev of inRange) {
    if (!byDate.has(ev.date)) byDate.set(ev.date, []);
    byDate.get(ev.date).push(ev);
  }
  const rowProps = { today, t, getTypeInfo, getVisualColor, onToggleDone, onOpen: onOpenDate };

  return (
    <div className="ddl-list">
      {hero}
      <div className="ddl-summary">
        <span>{t.range(days)}</span>
        <strong>{inRange.filter(ev => !ev.done).length}</strong>
      </div>

      {overdue.length > 0 && (
        <section className="ddl-day card card-warn">
          <h3 className="ddl-day-title">{t.overdue} · {overdue.length}</h3>
          <ul>{overdue.map(ev => <EventRow key={ev.id} ev={ev} {...rowProps} />)}</ul>
        </section>
      )}

      {weekPending.length > 0 && (
        <section className="ddl-day card">
          <h3 className="ddl-day-title">{t.pending}</h3>
          <ul>
            {weekPending.map(({ label, events: list }) => list.map(ev => (
              <li key={ev.id} className="ddl-row" style={{ "--event-color": getVisualColor(ev) }}>
                <span className="week-tag">{label}</span>
                <button type="button" className="ddl-body" onClick={() => onOpenWeek(label)}>
                  <span className="ddl-line1">
                    <span className="ddl-course">{ev.course || t.noCourse}</span>
                    <span className="type-tag">{getTypeInfo(ev.type).label}</span>
                  </span>
                  <span className="ddl-title">{ev.title}</span>
                </button>
              </li>
            )))}
          </ul>
        </section>
      )}

      {inRange.length === 0 && <div className="empty">{t.allClear}</div>}

      {[...byDate.entries()].map(([date, list]) => {
        const d = new Date(`${date}T00:00:00`);
        const n = getDaysUntil(date, today);
        const label = n === 0 ? t.today : n === 1 ? t.tomorrow : t.weekday[d.getDay()];
        return (
          <section key={date} className={`ddl-day ${n === 0 ? "is-today" : ""}`}>
            <h3 className="ddl-day-title">
              <button type="button" onClick={() => onOpenDate(date)}>
                <strong>{label}</strong>
                <span>{d.getMonth() + 1}/{d.getDate()}</span>
                {holidays.includes(date) && <em>{t.holiday}</em>}
              </button>
            </h3>
            <ul className="card">{list.map(ev => <EventRow key={ev.id} ev={ev} {...rowProps} />)}</ul>
          </section>
        );
      })}

      <button type="button" className="btn btn-block" onClick={onMore}>{t.more}</button>
    </div>
  );
}
