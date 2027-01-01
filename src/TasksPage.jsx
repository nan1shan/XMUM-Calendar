import { useState } from "react";
import {
  addLocalDays,
  formatTaskTime,
  getCarryOverTasks,
  getCompletionCounts,
  getDisplayDate,
  getDisplayDays,
  getNightText,
  getPeriodForTime,
  isDatedEvent,
  sortByDue,
  sortDayTasks,
  TASK_PERIODS,
} from "./dailyPlannerUtils";
import Icon from "./Icons";
import TimeSelect from "./TimeSelect";

const PERIOD_ICON = { morning: "sun", afternoon: "sunset", evening: "moon", anytime: "infinity" };

const copy = {
  zh: {
    morning: "上午", afternoon: "下午", evening: "晚上", anytime: "不限时",
    addPlaceholder: "今天要做什么？", add: "添加", time: "时间", period: "时段",
    unscheduled: "未安排", unscheduledHint: "还没定哪天做的任务放这里，不会自动删除",
    addUnscheduled: "添加到未安排", toDay: "排到这天", today: "今天", tomorrow: "明天",
    dueSoon: "这几天截止", split: "拆任务", noDue: "这几天没有截止事项",
    carryOver: "之前没完成", moveHere: "移到今天", moveAll: "全部移到今天",
    empty: "这一天还没有任务", emptySub: "在上面写下第一件事，或者从右边的截止事项里拆一个。", edit: "编辑", save: "保存", cancel: "取消", remove: "删除",
    up: "上移", down: "下移", date: "日期", noDate: "未安排", pickDate: "选日期",
    done: "完成", loading: "正在加载任务…",
    error: "任务数据暂时无法使用。如果刚升级，请先在 Supabase 执行 20261205_unified_daily_tasks.sql。",
    weekday: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    dueIn: n => n === 0 ? "今天截止" : n === 1 ? "明天截止" : `${n} 天后截止`,
    dueNight: text => `${text} 截止`,
    linked: "关联",
  },
  en: {
    morning: "Morning", afternoon: "Afternoon", evening: "Evening", anytime: "Any time",
    addPlaceholder: "What needs doing?", add: "Add", time: "Time", period: "Period",
    unscheduled: "Unscheduled", unscheduledHint: "Tasks without a day yet. Never auto-deleted.",
    addUnscheduled: "Add to unscheduled", toDay: "Plan for this day", today: "Today", tomorrow: "Tomorrow",
    dueSoon: "Due soon", split: "Plan it", noDue: "Nothing due in the next few days",
    carryOver: "Left over", moveHere: "Move to today", moveAll: "Move all to today",
    empty: "No tasks for this day yet", emptySub: "Write the first one above, or split one from a deadline.", edit: "Edit", save: "Save", cancel: "Cancel", remove: "Delete",
    up: "Move up", down: "Move down", date: "Date", noDate: "Unscheduled", pickDate: "Pick date",
    done: "done", loading: "Loading tasks…",
    error: "Tasks are unavailable. After upgrading, run 20261205_unified_daily_tasks.sql in Supabase first.",
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    dueIn: n => n === 0 ? "Due today" : n === 1 ? "Due tomorrow" : `Due in ${n} days`,
    dueNight: text => `Due ${text}`,
    linked: "For",
  },
};

const STRIP_DAYS = 14;

function dayParts(date, lang) {
  const d = new Date(`${date}T00:00:00`);
  return { weekday: copy[lang].weekday[d.getDay()], day: d.getDate(), month: d.getMonth() + 1 };
}

function TaskRow({ task, t, onToggle, onUpdate, onDelete, onMoveUp, onMoveDown, linkedEvent, showDate }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);

  function startEdit() {
    setDraft({
      title: task.title,
      start_time: formatTaskTime(task.start_time),
      period: task.period,
      task_date: task.task_date || "",
    });
    setEditing(true);
  }

  async function save() {
    const title = draft.title.trim();
    if (!title) return;
    const start_time = draft.start_time || null;
    const period = start_time ? getPeriodForTime(start_time) : draft.period;
    const ok = await onUpdate(task, { title, start_time, period, task_date: draft.task_date || null });
    if (ok) setEditing(false);
  }

  const time = formatTaskTime(task.start_time);

  return (
    <li className={`task-row ${task.is_completed ? "is-done" : ""}`}>
      <button type="button" className="task-check" aria-label={t.done} onClick={() => onToggle(task)}>
        <Icon name="check" size={15} stroke={3} />
      </button>
      {editing ? (
        <div className="task-editor">
          <input autoFocus value={draft.title} maxLength={300}
            onChange={e => setDraft(d => ({ ...d, title: e.target.value }))}
            onKeyDown={e => { if (e.key === "Enter") save(); if (e.key === "Escape") setEditing(false); }} />
          <div className="task-editor-row">
            <TimeSelect label={t.time} value={draft.start_time} onChange={v => setDraft(d => ({ ...d, start_time: v }))} />
            <select aria-label={t.period} value={draft.start_time ? getPeriodForTime(draft.start_time) : draft.period}
              disabled={!!draft.start_time}
              onChange={e => setDraft(d => ({ ...d, period: e.target.value }))}>
              {TASK_PERIODS.map(p => <option key={p} value={p}>{t[p]}</option>)}
            </select>
            <input type="date" aria-label={t.date} value={draft.task_date}
              onChange={e => setDraft(d => ({ ...d, task_date: e.target.value }))} />
          </div>
          <div className="task-editor-row">
            <button type="button" className="btn btn-primary" onClick={save}>{t.save}</button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>{t.cancel}</button>
            <button type="button" className="btn btn-danger" onClick={() => onDelete(task)}>{t.remove}</button>
          </div>
        </div>
      ) : (
        <>
          <button type="button" className="task-body" onClick={startEdit} title={t.edit}>
            {time && <span className="task-time">{time}</span>}
            {showDate && task.task_date && <span className="task-time">{task.task_date.slice(5).replace("-", "/")}</span>}
            <span className="task-title">{task.title}</span>
            {linkedEvent && (
              <span className="task-link" style={{ "--event-color": linkedEvent.color }}>
                {t.linked} {linkedEvent.course || linkedEvent.title}
              </span>
            )}
          </button>
          <div className="task-order">
            {onMoveUp && <button type="button" aria-label={t.up} onClick={onMoveUp}><Icon name="up" size={16} /></button>}
            {onMoveDown && <button type="button" aria-label={t.down} onClick={onMoveDown}><Icon name="down" size={16} /></button>}
          </div>
        </>
      )}
    </li>
  );
}

export default function TasksPage({
  today, tasks, events, lang, loading, error, selectedDate, onSelectDate,
  getVisualColor, getTypeInfo, onCreate, onUpdate, onToggle, onDelete, onReorder,
}) {
  const t = copy[lang];
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [period, setPeriod] = useState("anytime");
  const [linkEvent, setLinkEvent] = useState(null);
  const [poolTitle, setPoolTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const date = selectedDate || today;
  const stripStart = date < today || date > addLocalDays(today, STRIP_DAYS - 1) ? date : today;
  const stripDays = Array.from({ length: STRIP_DAYS }, (_, i) => addLocalDays(stripStart, i));

  const eventsById = new Map(events.map(ev => [String(ev.id), ev]));
  const dayTasks = sortDayTasks(tasks.filter(task => task.task_date === date));
  const pool = sortDayTasks(tasks.filter(task => !task.task_date));
  const carryOver = date === today ? getCarryOverTasks(tasks, today) : [];
  const counts = getCompletionCounts(dayTasks);
  const openEvents = events.filter(ev => !ev.done && isDatedEvent(ev));
  const dueSoon = sortByDue(openEvents.filter(ev => {
    const day = getDisplayDate(ev, today);
    return day >= date && day <= addLocalDays(date, 3);
  }));

  function linkedInfo(task) {
    if (!task.event_id) return null;
    const ev = eventsById.get(String(task.event_id));
    return ev ? { course: ev.course, title: ev.title, color: getVisualColor(ev) } : null;
  }

  async function submit(e) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean || busy) return;
    setBusy(true);
    try {
      const ok = await onCreate({
        task_date: date,
        title: clean,
        start_time: time || null,
        period: time ? getPeriodForTime(time) : period,
        event_id: linkEvent ? String(linkEvent.id) : null,
      });
      if (ok) { setTitle(""); setTime(""); setLinkEvent(null); }
    } finally {
      setBusy(false);
    }
  }

  async function submitPool(e) {
    e.preventDefault();
    const clean = poolTitle.trim();
    if (!clean || busy) return;
    setBusy(true);
    try {
      if (await onCreate({ task_date: null, title: clean, start_time: null, period: "anytime", event_id: null })) setPoolTitle("");
    } finally {
      setBusy(false);
    }
  }

  function planFor(ev) {
    setLinkEvent(ev);
    setTitle(`${ev.course ? ev.course + " " : ""}${ev.title}`);
    document.getElementById("task-add-input")?.focus();
  }

  function renderList(list, { showDate = false, reorderable = true } = {}) {
    return (
      <ul className="task-list">
        {list.map((task, index) => {
          // Manual ordering only applies to tasks without a start time (timed tasks sort by time).
          const movable = reorderable && !task.start_time;
          const canUp = movable && index > 0 && !list[index - 1].start_time;
          const canDown = movable && index < list.length - 1 && !list[index + 1].start_time;
          return (
            <TaskRow key={task.id} task={task} t={t} showDate={showDate}
              linkedEvent={linkedInfo(task)}
              onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete}
              onMoveUp={canUp ? () => onReorder(list, index, -1) : null}
              onMoveDown={canDown ? () => onReorder(list, index, 1) : null} />
          );
        })}
      </ul>
    );
  }

  return (
    <div className="tasks-page">
      <div className="date-strip" role="tablist">
        {stripDays.map(day => {
          const parts = dayParts(day, lang);
          const dayList = tasks.filter(task => task.task_date === day);
          const c = getCompletionCounts(dayList);
          const hasDue = openEvents.some(ev => getDisplayDate(ev, today) === day);
          return (
            <button key={day} type="button" role="tab" aria-selected={day === date}
              className={`date-chip ${day === date ? "is-active" : ""} ${day === today ? "is-today" : ""}`}
              onClick={() => onSelectDate(day)}>
              <span className="date-chip-week">{day === today ? t.today : parts.weekday}</span>
              <strong>{parts.day}</strong>
              <span className="date-chip-meta">
                {c.total > 0 ? `${c.completed}/${c.total}` : " "}
                {hasDue && <i className="date-chip-dot" />}
              </span>
            </button>
          );
        })}
        <label className="date-chip date-chip-picker">
          <span className="date-chip-week">{t.pickDate}</span>
          <strong><Icon name="calendar" size={20} /></strong>
          <input type="date" value={date} onChange={e => e.target.value && onSelectDate(e.target.value)} />
        </label>
      </div>

      <div className="tasks-columns">
        <section className="tasks-main">
          <header className="tasks-day-header">
            <div>
              <h2>
                {date === today ? t.today : date === addLocalDays(today, 1) ? t.tomorrow : dayParts(date, lang).weekday}
                <span>{date.slice(5).replace("-", "/")}</span>
              </h2>
              {counts.total > 0 && <p>{counts.completed}/{counts.total} {t.done}</p>}
            </div>
            {counts.total > 0 && (
              <div className="progress"><span style={{ width: `${Math.round(counts.completed / counts.total * 100)}%` }} /></div>
            )}
          </header>

          <form className="task-add card" onSubmit={submit}>
            <input id="task-add-input" value={title} maxLength={300} placeholder={t.addPlaceholder}
              onChange={e => setTitle(e.target.value)} />
            <div className="task-add-row">
              <TimeSelect label={t.time} value={time} onChange={setTime} />
              <select aria-label={t.period} value={time ? getPeriodForTime(time) : period} disabled={!!time}
                onChange={e => setPeriod(e.target.value)}>
                {TASK_PERIODS.map(p => <option key={p} value={p}>{t[p]}</option>)}
              </select>
              <button type="submit" className="btn btn-primary" disabled={!title.trim() || busy}><Icon name="plus" size={16} stroke={2.6} />{t.add}</button>
            </div>
            {linkEvent && (
              <div className="task-add-link">
                {t.linked}: {linkEvent.course} {linkEvent.title}
                <button type="button" onClick={() => setLinkEvent(null)} aria-label={t.cancel}>×</button>
              </div>
            )}
          </form>

          {loading && <div className="notice">{t.loading}</div>}
          {error && <div className="notice notice-error" role="status">{t.error}</div>}

          {carryOver.length > 0 && (
            <section className="task-group card card-warn">
              <div className="task-group-head">
                <h3>{t.carryOver} · {carryOver.length}</h3>
                <button type="button" className="btn btn-small"
                  onClick={() => carryOver.forEach(task => onUpdate(task, { task_date: today }))}>{t.moveAll}</button>
              </div>
              {renderList(carryOver, { showDate: true, reorderable: false })}
            </section>
          )}

          {dayTasks.length === 0 && !loading && (
            <div className="empty-state"><span className="empty-icon"><Icon name="sun" size={24} /></span><strong>{t.empty}</strong><span>{t.emptySub}</span></div>
          )}
          {TASK_PERIODS.map(p => {
            const list = dayTasks.filter(task => task.period === p);
            if (!list.length) return null;
            return (
              <section key={p} className="task-group">
                <h3 className={`task-group-title period-${p}`}><span className="period-icon"><Icon name={PERIOD_ICON[p]} size={15} /></span>{t[p]}<em>{list.filter(x => !x.is_completed).length || ""}</em></h3>
                {renderList(list)}
              </section>
            );
          })}
        </section>

        <aside className="tasks-side">
          <section className="card">
            <h3 className="card-title">{t.dueSoon}</h3>
            {dueSoon.length === 0 ? <p className="muted">{t.noDue}</p> : (
              <ul className="due-mini">
                {dueSoon.map(ev => {
                  const night = getNightText(ev, today, lang);
                  const due = night ? t.dueNight(night) : `${t.dueIn(getDisplayDays(ev, today))}${ev.time ? ` ${ev.time}` : ""}`;
                  return (
                    <li key={ev.id} style={{ "--event-color": getVisualColor(ev) }}>
                      <div>
                        <span className="type-tag">{getTypeInfo(ev.type).label}</span>
                        <strong>{ev.title}</strong>
                        <small>{ev.course} · {due}</small>
                      </div>
                      <button type="button" className="btn btn-small" onClick={() => planFor(ev)}>{t.split}</button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card">
            <h3 className="card-title">{t.unscheduled} · {pool.filter(x => !x.is_completed).length}</h3>
            <p className="muted">{t.unscheduledHint}</p>
            <form className="pool-add" onSubmit={submitPool}>
              <input value={poolTitle} maxLength={300} placeholder={t.addUnscheduled} onChange={e => setPoolTitle(e.target.value)} />
              <button type="submit" className="btn btn-icon" disabled={!poolTitle.trim() || busy}><Icon name="plus" size={18} /></button>
            </form>
            <ul className="task-list">
              {pool.map(task => (
                <li key={task.id} className={`task-row ${task.is_completed ? "is-done" : ""}`}>
                  <button type="button" className="task-check" aria-label={t.done} onClick={() => onToggle(task)}>
                    <Icon name="check" size={15} stroke={3} />
                  </button>
                  <span className="task-body"><span className="task-title">{task.title}</span></span>
                  <div className="task-order">
                    <button type="button" title={t.toDay} onClick={() => onUpdate(task, { task_date: date })}><Icon name="arrow" size={16} /></button>
                    <button type="button" title={t.remove} onClick={() => onDelete(task)}><Icon name="x" size={16} /></button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
