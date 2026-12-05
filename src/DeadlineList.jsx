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
  onToggleDone, onOpenDate, onOpenWeek, onMore,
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
