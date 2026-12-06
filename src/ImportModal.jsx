import { useMemo, useState } from "react";
import { parseImport, buildPrompt } from "./importParser";
import { quickParse } from "./quickParse";
import Icon from "./Icons";

const typeNames = { exam: "Exam", midterm: "Midterm", project: "Project", asm: "Assignment", quiz: "Quiz", pre: "Presentation", replace: "Replacement", other: "Other" };
const periodNames = { morning: "上午", afternoon: "下午", evening: "晚上", anytime: "不定时" };

const QUICK_HELP = [
  ["新建", "EEE315 quiz 12/21 17:00 A3_620"],
  ["只知道周次", "HV presentation W13"],
  ["改期", "改 EEE315 quiz 到 12/21 17:00"],
  ["删除", "删 EEE315 quiz 12/18"],
  ["每日任务", "待办 明天 晚上 复习样题"],
];

function download(name, content) {
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ExportPane({ events, subjects, semId, today }) {
  const courses = [...new Set(events.map(ev => ev.course).filter(Boolean))].sort();
  const [picked, setPicked] = useState(() => new Set(courses));
  const [futureOnly, setFutureOnly] = useState(true);
  const [copied, setCopied] = useState(false);

  const json = useMemo(() => {
    const list = events.filter(ev => picked.has(ev.course) && (!futureOnly || ev.date.startsWith("WEEK:") || ev.date >= today));
    const data = {
      subjects: subjects.filter(s => picked.has(s.label)).map(s => ({ label: s.label, kind: s.kind })),
      events: list.filter(ev => !ev.date.startsWith("WEEK:")).sort((a, b) => a.date.localeCompare(b.date))
        .map(ev => ({ date: ev.date, time: ev.time || "", type: ev.type, course: ev.course, title: ev.title, location: ev.location || "" })),
      weekEvents: list.filter(ev => ev.date.startsWith(`WEEK:${semId}:`))
        .map(ev => ({ week: ev.date.split(":")[2], type: ev.type, course: ev.course, title: ev.title })),
    };
    return { text: JSON.stringify(data, null, 2), count: data.events.length + data.weekEvents.length };
  }, [events, subjects, picked, futureOnly, semId, today]);

  function toggle(course) {
    setPicked(cur => { const next = new Set(cur); if (next.has(course)) next.delete(course); else next.add(course); return next; });
  }

  async function copy() {
    try { await navigator.clipboard.writeText(json.text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  }

  return (
    <>
      <p className="import-hint">选好要分享的课程，复制或下载后发给朋友。朋友在这里的「JSON」里粘贴就能导入，不用账号互加。</p>
      <div className="subject-chips">
        {courses.map(course => (
          <button key={course} type="button" className={`subject-chip ${picked.has(course) ? "is-selected" : ""}`}
            style={{ "--chip-color": (subjects.find(s => s.label === course) || {}).color || "#5b5bf7" }}
            onClick={() => toggle(course)}>{course}</button>
        ))}
        {courses.length === 0 && <span className="muted">还没有可以导出的 DDL</span>}
      </div>
      <label className="sync-check"><input type="checkbox" checked={futureOnly} onChange={e => setFutureOnly(e.target.checked)} />只导出今天及以后的</label>
      <div className="import-actions">
        <button className="btn btn-primary" disabled={!json.count} onClick={copy}>{copied ? "已复制 ✓" : `复制 ${json.count} 项`}</button>
        <button className="btn" disabled={!json.count} onClick={() => download(`DDL_${today}.json`, json.text)}>下载 .json</button>
      </div>
    </>
  );
}

export default function ImportModal({ semId, today, events, tasks, subjects, onImport, onClose }) {
  const [tab, setTab] = useState("quick");
  const [quick, setQuick] = useState("");
  const [raw, setRaw] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const ctx = { semId, existingEvents: events, existingTasks: tasks, existingSubjects: subjects };
    try {
      if (tab === "quick") {
        if (!quick.trim()) return null;
        const q = quickParse(quick, { today, subjects });
        const r = parseImport(q, ctx);
        return { ...r, errors: [...q.errors, ...r.errors] };
      }
      if (tab === "json") return raw.trim() ? parseImport(raw, ctx) : null;
    } catch (error) {
      return { fatal: error.message };
    }
    return null;
  }, [tab, quick, raw, semId, today, events, tasks, subjects]);

  const ok = result && !result.fatal;
  const total = ok ? result.events.length + result.tasks.length + result.updates.length + result.deletes.length : 0;

  async function copyPrompt() {
    try { await navigator.clipboard.writeText(buildPrompt(events)); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  }

  async function submit() {
    if (!total || busy) return;
    setBusy(true);
    try {
      const counts = await onImport(result);
      setDone(counts);
      setRaw(""); setQuick("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="share-modal import-modal">
        <div className="settings-head">
          <strong>导入 / 导出</strong>
          <button className="btn btn-icon" onClick={onClose} aria-label="关闭"><Icon name="x" size={18} /></button>
        </div>

        {done ? (
          <div className="import-done">
            <div className="import-done-mark"><Icon name="check" size={28} stroke={3} /></div>
            <strong>
              {[done.events && `新增 ${done.events} 个 DDL`, done.tasks && `${done.tasks} 个任务`, done.updated && `修改 ${done.updated} 项`, done.deleted && `删除 ${done.deleted} 项`].filter(Boolean).join("，") || "没有变化"}
            </strong>
            {done.failed > 0 && <span className="import-error">有 {done.failed} 项没成功，请再试一次</span>}
            <div className="import-actions">
              <button className="btn" onClick={() => setDone(null)}>继续输入</button>
              <button className="btn btn-primary" onClick={onClose}>去看看</button>
            </div>
          </div>
        ) : (
          <>
            <div className="segmented import-tabs" role="tablist">
              {[["quick", "快速输入"], ["json", "JSON / AI"], ["export", "导出分享"]].map(([id, label]) => (
                <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "is-active" : ""} onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>

            {tab === "export" && <ExportPane events={events} subjects={subjects} semId={semId} today={today} />}

            {tab === "quick" && (
              <>
                <textarea className="import-input import-quick" value={quick} onChange={e => setQuick(e.target.value)}
                  placeholder={"一行一条，顺序随意，例如：\nEEE315 quiz 12/21 17:00 A3_620\n改 EEE315 quiz 到 12/21 17:00"} />
                <div className="quick-help">
                  {QUICK_HELP.map(([label, example]) => (
                    <button key={label} type="button" onClick={() => setQuick(q => (q.trim() ? q.trimEnd() + "\n" : "") + example)}>
                      <span>{label}</span><code>{example}</code>
                    </button>
                  ))}
                </div>
              </>
            )}

            {tab === "json" && (
              <>
                <ol className="import-steps">
                  <li>
                    <span>复制提示词（已附上你现有的 DDL），连同通知文字或截图发给任意 AI。改期、取消它会写成修改和删除。</span>
                    <button className="btn btn-small" onClick={copyPrompt}>{copied ? "已复制 ✓" : "复制提示词"}</button>
                  </li>
                  <li><span>把 AI 回的内容整段粘到下面，或者选 .json 文件。</span></li>
                </ol>
                <textarea className="import-input" value={raw} onChange={e => setRaw(e.target.value)}
                  placeholder='{"events":[...], "updates":[...], "deletes":[...]}' />
                <label className="btn btn-small import-file">
                  选择 .json 文件
                  <input type="file" accept=".json,application/json,text/plain" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) setRaw(await f.text()); }} />
                </label>
              </>
            )}

            {tab !== "export" && result?.fatal && <p className="import-error">看不懂这段内容：{result.fatal}</p>}
            {tab !== "export" && ok && (
              <div className="import-preview">
                <p className="import-summary">
                  {[
                    result.events.length && <>新增 <b>{result.events.length}</b> 个 DDL</>,
                    result.tasks.length && <><b>{result.tasks.length}</b> 个任务</>,
                    result.updates.length && <>修改 <b>{result.updates.length}</b></>,
                    result.deletes.length && <>删除 <b className="is-danger">{result.deletes.length}</b></>,
                  ].filter(Boolean).map((node, i) => <span key={i}>{i > 0 && "、"}{node}</span>)}
                  {!total && "还没有可导入的内容"}
                  {result.duplicates > 0 && <span className="muted">（跳过 {result.duplicates} 个重复）</span>}
                </p>
                {result.errors.length > 0 && (
                  <ul className="import-error">{result.errors.map(err => <li key={err}>{err}</li>)}</ul>
                )}
                <ul className="import-list">
                  {result.updates.map(u => (
                    <li key={`u${u.id}`} className="is-update">
                      <span className="import-when">修改</span>
                      <span><s>{u.before}</s><br />→ <b>{u.after}</b></span>
                    </li>
                  ))}
                  {result.deletes.map(d => (
                    <li key={`d${d.id}`} className="is-delete">
                      <span className="import-when">删除</span>
                      <span><s>{d.before}</s></span>
                    </li>
                  ))}
                  {result.events.map(ev => (
                    <li key={`${ev.date}${ev.title}`}>
                      <span className="import-when">{ev.date.startsWith("WEEK:") ? ev.date.split(":")[2] : `${ev.date.slice(5)} ${ev.time || "时刻待定"}`}</span>
                      <span><b>{ev.course}</b> {ev.title} <i>{typeNames[ev.type]}</i>{ev.location && <i> · {ev.location}</i>}</span>
                    </li>
                  ))}
                  {result.tasks.map(task => (
                    <li key={`${task.task_date}${task.title}`} className="is-task">
                      <span className="import-when">{task.task_date ? `${task.task_date.slice(5)} ${task.start_time || periodNames[task.period]}` : "未安排"}</span>
                      <span>☐ {task.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab !== "export" && (
              <button className="btn btn-primary btn-block" disabled={!total || busy} onClick={submit}>
                {busy ? "处理中…" : total ? `确认 ${total} 项` : "确认"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
