import { useState } from "react";
import { getDateInTimeZone } from "./dailyPlannerUtils";
import Icon from "./Icons";

const copy = {
  zh: {
    title: "学期通关", close: "关闭",
    hint: "一门课这学期真的没事了，就来点亮它。日历上的事项全勾完不会自动通关，因为后面可能还有没公布的任务。",
    count: (n, total) => n === total ? `${total} 门课全部通关` : `已通关 ${n} / ${total} 门`,
    empty: "日历上还没有事项", allDone: n => `日历上 ${n} 项都完成了`, progress: (done, total) => `日历上完成 ${done} / ${total} 项`,
    clear: "通关", undo: "取消通关", clearedOn: date => `${date} 通关`,
    stillOpen: n => `日历上还有 ${n} 项没完成`,
    ask: name => `${name} 这学期不会再有新任务了吗？`,
    confirm: "确认通关", notYet: "还没",
    failed: "没有保存成功，请检查网络后再试", needsMigration: "数据库还缺一列，先在 Supabase 执行 20261227_course_cleared.sql",
  },
  en: {
    title: "Courses cleared", close: "Close",
    hint: "Light up a course once it is truly over for the semester. Ticking everything on the calendar never clears it for you, since more work may still be announced.",
    count: (n, total) => n === total ? `All ${total} courses cleared` : `${n} of ${total} cleared`,
    empty: "Nothing on the calendar yet", allDone: n => `All ${n} on the calendar done`, progress: (done, total) => `${done} of ${total} on the calendar done`,
    clear: "Clear", undo: "Undo", clearedOn: date => `Cleared ${date}`,
    stillOpen: n => `${n} on the calendar not done`,
    ask: name => `No more work coming for ${name} this semester?`,
    confirm: "Yes, cleared", notYet: "Not yet",
    failed: "Not saved. Check your connection and try again", needsMigration: "The database is missing a column. Run 20261227_course_cleared.sql in Supabase first",
  },
};

function shortDate(timestamp) {
  const [, month, day] = getDateInTimeZone(new Date(timestamp)).split("-").map(Number);
  return `${month}/${day}`;
}

export default function CourseClearModal({ courses, semesterLabel, lang, onSetCleared, onClose }) {
  const t = copy[lang];
  const [askingId, setAskingId] = useState(null);
  const [justClearedId, setJustClearedId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const clearedCount = courses.filter(course => course.clearedAt).length;

  async function save(course, cleared) {
    setBusy(true);
    setError("");
    const result = await onSetCleared(course.id, cleared);
    setBusy(false);
    if (result !== "ok") {
      setError(result === "missing-column" ? t.needsMigration : t.failed);
      return;
    }
    setAskingId(null);
    setJustClearedId(cleared ? course.id : null);
  }

  return (
    <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="share-modal clear-modal" role="dialog" aria-modal="true" aria-label={t.title}>
        <div className="settings-head">
          <strong>{t.title} · {semesterLabel}</strong>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label={t.close}><Icon name="x" size={18} /></button>
        </div>
        <p className="clear-hint">{t.hint}</p>
        <div className="clear-count">{t.count(clearedCount, courses.length)}</div>
        {error && <p className="clear-error" role="alert">{error}</p>}
        <ul className="clear-list">
          {courses.map(course => {
            const cleared = Boolean(course.clearedAt);
            const status = course.total === 0 ? t.empty
              : course.open === 0 ? t.allDone(course.total)
              : cleared ? t.stillOpen(course.open)
              : t.progress(course.done, course.total);
            return (
              <li key={course.id} style={{ "--course-color": course.color }}
                className={`clear-row ${cleared ? "is-cleared" : ""} ${justClearedId === course.id ? "is-new" : ""}`}>
                <span className="clear-medal"><Icon name="trophy" size={20} /></span>
                <div className="clear-main">
                  <strong>{course.label}</strong>
                  {cleared && <span className="clear-date">{t.clearedOn(shortDate(course.clearedAt))}</span>}
                  <span className={cleared && course.open > 0 ? "clear-warn" : ""}>{status}</span>
                </div>
                {cleared ? (
                  <button type="button" className="clear-undo" disabled={busy} onClick={() => save(course, false)}>{t.undo}</button>
                ) : askingId !== course.id && (
                  <button type="button" className="btn btn-small" disabled={busy} onClick={() => { setAskingId(course.id); setError(""); }}>{t.clear}</button>
                )}
                {!cleared && askingId === course.id && (
                  <div className="clear-ask">
                    <span>{t.ask(course.label)}{course.open > 0 && <em>{t.stillOpen(course.open)}</em>}</span>
                    <div>
                      <button type="button" className="btn btn-primary btn-small" disabled={busy} onClick={() => save(course, true)}>{t.confirm}</button>
                      <button type="button" className="btn btn-small" disabled={busy} onClick={() => setAskingId(null)}>{t.notYet}</button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
