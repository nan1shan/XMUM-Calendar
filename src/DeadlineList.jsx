import { useEffect, useState } from "react";
import {
  addLocalDays, formatNight, getDaysUntil, getDisplayDate, getDisplayDays, getDueAt, getDueTonight,
  getEffectiveDate, getNightText, isDatedEvent, isMidnight, sortByDue,
} from "./dailyPlannerUtils";
import Icon from "./Icons";

const copy = {
  zh: {
    overdue: "已过期", today: "今天", tomorrow: "明天",
    more: "再看 2 周", pending: "日期待定", noCourse: "未分类",
    weekday: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    done: "完成", undo: "撤销", holiday: "假期", allClear: "这两周没有截止事项",
    allClearSub: "可以喘口气，或者提前安排点什么。",
    midnight: "凌晨截止", ago: n => `${n} 天前`,
    unitDay: "天", unitToday: "今天", unitTomorrow: "明天", left: "剩",
    unitTonight: "今晚", unitTomorrowNight: "明晚", late: time => `过后 ${time}`,
    upcoming: n => `接下来 ${n} 天`, items: n => `${n} 项`,
  },
  en: {
    overdue: "Overdue", today: "Today", tomorrow: "Tomorrow",
    more: "Show 2 more weeks", pending: "Date TBD", noCourse: "Uncategorized",
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    done: "Done", undo: "Undo", holiday: "Holiday", allClear: "Nothing due in these two weeks",
    allClearSub: "Take a breath, or plan something ahead.",
    midnight: "Due after midnight", ago: n => `${n}d ago`,
    unitDay: "days", unitToday: "Today", unitTomorrow: "Tmrw", left: "",
    unitTonight: "Tonight", unitTomorrowNight: "Tmrw", late: time => `late ${time}`,
    upcoming: n => `Next ${n} days`, items: n => `${n} items`,
  },
};

const heroCopy = {
  zh: {
    greet: h => h < 5 ? "夜深了，早点休息" : h < 11 ? "早上好" : h < 13 ? "中午好" : h < 18 ? "下午好" : "晚上好",
    next: "下一个截止", none: "接下来没有截止事项", noneSub: "享受这段空档吧",
    d: "天", h: "小时", m: "分",
    due: (w, time) => `${w} ${time || ""} 截止`,
    dueNight: text => `${text} 截止`, nightOf: w => `${w}晚`, sameDay: "今天",
    many: (n, evening) => `${evening ? "今晚" : "今天"}还有 ${n} 项要交`,
    today: "今日任务", week: "7 天内", done: "本周完成",
    plan: "安排今天", density: "未来 14 天",
    startTitle: "把学期交给它", startText: "记下 DDL，安排每天要做的事，到点自动提醒。",
    s1: "添加第一个 DDL", s2: "安排今天要做的事", s3: "同步到手机日历", imp: "已有清单？批量导入",
  },
  en: {
    greet: h => h < 5 ? "Up late — get some rest" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening",
    next: "Next deadline", none: "Nothing due next", noneSub: "Enjoy the breather",
    d: "d", h: "h", m: "m",
    due: (w, time) => `Due ${w} ${time || ""}`,
    dueNight: text => `Due ${text}`, nightOf: w => `${w} night`, sameDay: "Today",
    many: (n, evening) => `${n} items due ${evening ? "tonight" : "today"}`,
    today: "Today", week: "Next 7 days", done: "Done this week",
    plan: "Plan today", density: "Next 14 days",
    startTitle: "Hand your semester over", startText: "Track deadlines, plan each day, get reminded on time.",
    s1: "Add your first deadline", s2: "Plan what to do today", s3: "Sync to your phone calendar", imp: "Have a list? Import it",
  },
};

function Ring({ value, total, size = 44 }) {
  const pct = total ? value / total : 0;
  const r = 18, c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7cf7c8" />
          <stop offset="100%" stopColor="#5eead4" />
        </linearGradient>
      </defs>
      <circle cx="22" cy="22" r={r} className="ring-track" />
      <circle cx="22" cy="22" r={r} className="ring-value" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
    </svg>
  );
}

export function TodayHero({ today, events, taskCounts, lang, getVisualColor, onAdd, onGoTasks, onOpenSync, onImport, isEmpty }) {
  const t = heroCopy[lang];
  const w = copy[lang].weekday;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  if (isEmpty) {
    return (
      <section className="hero hero-start">
        <div className="hero-glow" aria-hidden="true" />
        <span className="hero-eyebrow"><Icon name="sparkle" size={14} /> XMUM Calendar</span>
        <h2>{t.startTitle}</h2>
        <p>{t.startText}</p>
        <div className="start-steps">
          <button type="button" onClick={onAdd}><b>1</b>{t.s1}<Icon name="arrow" size={18} /></button>
          <button type="button" onClick={onGoTasks}><b>2</b>{t.s2}<Icon name="arrow" size={18} /></button>
          <button type="button" onClick={onOpenSync}><b>3</b>{t.s3}<Icon name="arrow" size={18} /></button>
        </div>
        <button type="button" className="hero-import" onClick={onImport}><Icon name="import" size={16} />{t.imp}</button>
      </section>
    );
  }

  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kuala_Lumpur" }).format(now));
  const dated = events.filter(isDatedEvent);
  const next = sortByDue(dated.filter(ev => !ev.done && getDueAt(ev) >= now))[0];
  const tonight = getDueTonight(dated, today, now);
  const shownOn = ev => getDisplayDate(ev, today);
  const weekEnd = addLocalDays(today, 6);
  const dueWeek = dated.filter(ev => !ev.done && shownOn(ev) >= today && shownOn(ev) <= weekEnd).length;
  const doneWeek = dated.filter(ev => ev.done && shownOn(ev) >= addLocalDays(today, -6) && shownOn(ev) <= weekEnd).length;
  const bars = Array.from({ length: 14 }, (_, i) => {
    const day = addLocalDays(today, i);
    return { day, n: dated.filter(ev => !ev.done && shownOn(ev) === day).length };
  });
  const maxBar = Math.max(1, ...bars.map(b => b.n));

  let parts = null;
  if (next) {
    const mins = Math.max(0, Math.floor((getDueAt(next) - now) / 60000));
    const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    parts = d > 0 ? [[d, t.d], [h, t.h]] : [[h, t.h], [m, t.m]];
  }
  const urgent = next && getDueAt(next) - now < 24 * 3600000;

  // "今晚 24:00" for the next two nights, "1/5 周二晚 24:00" further out, the plain date otherwise.
  function dueText(ev) {
    const night = getNightText(ev, today, lang);
    const day = new Date(`${night ? getEffectiveDate(ev) : ev.date}T00:00:00`);
    const label = `${day.getMonth() + 1}/${day.getDate()} ${w[day.getDay()]}`;
    if (!night) return t.due(label, ev.time);
    return t.dueNight(getDisplayDays(ev, today) <= 1 ? night : formatNight(t.nightOf(label), ev.time, lang));
  }

  return (
    <section className={`hero ${urgent ? "is-urgent" : ""}`} style={next ? { "--event-color": getVisualColor(next) } : undefined}>
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-top">
        <span className="hero-eyebrow">{t.greet(hour)}</span>
        <button type="button" className="hero-plan" onClick={onGoTasks}>{t.plan}<Icon name="arrow" size={15} /></button>
      </div>

      {next ? (
        <div className="hero-next">
          <span className="hero-label"><i />
            {tonight.length > 1
              ? t.many(tonight.length, tonight.every(ev => getNightText(ev, today, lang) || !ev.time || ev.time >= "18:00"))
              : `${t.next}${next.course ? ` · ${next.course}` : ""}`}
          </span>
          <div className="hero-count">
            {parts.map(([value, unit]) => (
              <span key={unit}><b>{value}</b><small>{unit}</small></span>
            ))}
          </div>
          {tonight.length > 1 ? (
            <ul className="hero-tonight">
              {tonight.map(ev => (
                <li key={ev.id} style={{ "--event-color": getVisualColor(ev) }}>
                  <i />
                  <span>{ev.course && <small>{ev.course}</small>}<strong>{ev.title}</strong></span>
                  <time>{getNightText(ev, today, lang) || ev.time || t.sameDay}</time>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <strong className="hero-title">{next.title}</strong>
              <span className="hero-due">{dueText(next)}</span>
            </>
          )}
        </div>
      ) : (
        <div className="hero-next">
          <span className="hero-label"><i />{t.next}</span>
          <strong className="hero-title hero-none">{t.none}</strong>
          <span className="hero-due">{t.noneSub}</span>
        </div>
      )}

      <div className="hero-bottom">
        <div className="hero-stats">
          <div className="hero-stat hero-stat-ring">
            <Ring value={taskCounts.completed} total={taskCounts.total} />
            <div><strong>{taskCounts.completed}<em>/{taskCounts.total}</em></strong><span>{t.today}</span></div>
          </div>
          <div className="hero-stat"><strong>{dueWeek}</strong><span>{t.week}</span></div>
          <div className="hero-stat"><strong>{doneWeek}</strong><span>{t.done}</span></div>
        </div>
        <div className="hero-bars" aria-label={t.density}>
          {bars.map(({ day, n }, i) => (
            <span key={day} className={`${i === 0 ? "is-today" : ""} ${n ? "has" : ""}`}
              style={{ "--h": `${n ? 28 + (n / maxBar) * 72 : 10}%` }} title={`${day.slice(5)} · ${n}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

function urgencyClass(ev, today) {
  if (ev.done) return "";
  const n = getDisplayDays(ev, today);
  if (n < 0) return "is-overdue";
  if (n <= 1) return "is-urgent";
  if (n <= 3) return "is-soon";
  return "";
}

function Countdown({ ev, today, t }) {
  const n = getDisplayDays(ev, today);
  const night = isMidnight(ev.time) && ev.date > today;
  if (ev.done) return <span className="ddl-count is-done"><Icon name="check" size={16} stroke={2.6} /></span>;
  if (n < 0) return <span className="ddl-count"><b>{-n}</b><small>{t.ago(-n).replace(/^\d+\s?/, "")}</small></span>;
  if (night && n <= 1) {
    return (
      <span className="ddl-count is-word">
        <b>{n === 0 ? t.unitTonight : t.unitTomorrowNight}</b>
        <small>{ev.time === "00:00" ? "24:00" : t.late(ev.time)}</small>
      </span>
    );
  }
  if (n === 0) return <span className="ddl-count is-word"><b>{t.unitToday}</b><small>{ev.time || ""}</small></span>;
  if (n === 1) return <span className="ddl-count is-word"><b>{t.unitTomorrow}</b><small>{ev.time || ""}</small></span>;
  return <span className="ddl-count"><b>{n}</b><small>{t.unitDay}</small></span>;
}

// "2027-01-01" → "1/1"
function shortDate(date) {
  return date.split("-").slice(1).map(Number).join("/");
}

function EventRow({ ev, today, t, getTypeInfo, getVisualColor, onToggleDone, onOpen }) {
  const type = getTypeInfo(ev.type);
  return (
    <li className={`ddl-row ${ev.done ? "is-done" : ""} ${urgencyClass(ev, today)}`} style={{ "--event-color": getVisualColor(ev) }}>
      <button type="button" className="task-check" aria-label={ev.done ? t.undo : t.done} onClick={() => onToggleDone(ev)}>
        <Icon name="check" size={15} stroke={3} />
      </button>
      <button type="button" className="ddl-body" onClick={() => onOpen(ev.date)}>
        <span className="ddl-line1">
          <span className="ddl-course">{ev.course || t.noCourse}</span>
          <span className="type-tag">{type.label}</span>
        </span>
        <span className="ddl-title">{ev.title}</span>
        {(ev.time || ev.location) && (
          <span className="ddl-meta">
            {ev.time && <span><Icon name="clock" size={13} />{isMidnight(ev.time) ? `${shortDate(ev.date)} ${ev.time}` : ev.time}</span>}
            {ev.location && <span><Icon name="pin" size={13} />{ev.location}</span>}
            {isMidnight(ev.time) && !ev.done && <span className="ddl-warn"><Icon name="moon" size={13} />{t.midnight}</span>}
          </span>
        )}
      </button>
      <Countdown ev={ev} today={today} t={t} />
    </li>
  );
}

export default function DeadlineList({
  today, days, events, weekPending, holidays, lang, getTypeInfo, getVisualColor,
  onToggleDone, onOpenDate, onOpenWeek, onMore, hero,
}) {
  const t = copy[lang];
  const end = addLocalDays(today, days - 1);
  const dated = events.filter(isDatedEvent);
  const overdue = sortByDue(dated.filter(ev => !ev.done && ev.date < today));
  const inRange = sortByDue(dated.filter(ev => {
    const day = getDisplayDate(ev, today);
    return day >= today && day <= end;
  }));
  const byDate = new Map();
  for (const ev of inRange) {
    const day = getDisplayDate(ev, today);
    if (!byDate.has(day)) byDate.set(day, []);
    byDate.get(day).push(ev);
  }
  const rowProps = { today, t, getTypeInfo, getVisualColor, onToggleDone, onOpen: onOpenDate };
  const open = inRange.filter(ev => !ev.done).length;

  return (
    <div className="ddl-list">
      {hero}

      {overdue.length > 0 && (
        <section className="ddl-section is-overdue">
          <h3 className="section-title"><span className="section-pill">{t.overdue}</span>{t.items(overdue.length)}</h3>
          <ul className="ddl-cards">{overdue.map(ev => <EventRow key={ev.id} ev={ev} {...rowProps} />)}</ul>
        </section>
      )}

      {weekPending.length > 0 && (
        <section className="ddl-section">
          <h3 className="section-title"><span className="section-pill is-muted">{t.pending}</span></h3>
          <ul className="ddl-cards">
            {weekPending.map(({ label, events: list }) => list.map(ev => (
              <li key={ev.id} className="ddl-row is-week" style={{ "--event-color": getVisualColor(ev) }}>
                <span className="week-tag">{label.replace("Week ", "W")}</span>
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

      <h3 className="section-title section-title-main">
        {t.upcoming(days)}<span className="section-count">{open}</span>
      </h3>

      {inRange.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="sparkle" size={26} /></span>
          <strong>{t.allClear}</strong>
          <span>{t.allClearSub}</span>
        </div>
      )}

      <div className="timeline">
        {[...byDate.entries()].map(([date, list]) => {
          const d = new Date(`${date}T00:00:00`);
          const n = getDaysUntil(date, today);
          const label = n === 0 ? t.today : n === 1 ? t.tomorrow : t.weekday[d.getDay()];
          return (
            <section key={date} className={`tl-day ${n === 0 ? "is-today" : ""}`}>
              <button type="button" className="tl-date" onClick={() => onOpenDate(date)}>
                <span className="tl-week">{label}</span>
                <strong>{d.getDate()}</strong>
                <span className="tl-month">{d.getMonth() + 1}月</span>
                {holidays.includes(date) && <em>{t.holiday}</em>}
              </button>
              <ul className="ddl-cards">{list.map(ev => <EventRow key={ev.id} ev={ev} {...rowProps} />)}</ul>
            </section>
          );
        })}
      </div>

      <button type="button" className="btn btn-ghost btn-block" onClick={onMore}>{t.more}</button>
    </div>
  );
}
