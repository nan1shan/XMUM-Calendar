import { useMemo, useState } from "react";
import { parseImport, AI_PROMPT } from "./importParser";

const typeNames = { exam: "Exam", midterm: "Midterm", project: "Project", asm: "Assignment", quiz: "Quiz", pre: "Presentation", replace: "Replacement", other: "Other" };
const periodNames = { morning: "上午", afternoon: "下午", evening: "晚上", anytime: "不定时" };

// Paste or open a JSON file, preview what will be added, then import in one go.
export default function ImportModal({ semId, events, tasks, subjects, onImport, onClose }) {
  const [raw, setRaw] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!raw.trim()) return null;
    try {
      return parseImport(raw, { semId, existingEvents: events, existingTasks: tasks, existingSubjects: subjects });
    } catch (error) {
      return { fatal: error.message };
    }
  }, [raw, semId, events, tasks, subjects]);

  const total = result && !result.fatal ? result.events.length + result.tasks.length : 0;

  async function readFile(file) {
    if (file) setRaw(await file.text());
  }

  async function copyPrompt() {
    try { await navigator.clipboard.writeText(AI_PROMPT); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  }

  async function submit() {
    if (!total || busy) return;
    setBusy(true);
    try {
      const counts = await onImport(result);
      setDone(counts);
      setRaw("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="share-modal import-modal">
        <div className="settings-head">
          <strong>批量导入</strong>
          <button className="btn btn-icon" onClick={onClose} aria-label="关闭">×</button>
        </div>

        {done ? (
          <div className="import-done">
            <div className="import-done-mark">✓</div>
            <strong>已导入 {done.events} 个 DDL、{done.tasks} 个任务</strong>
            {done.failed > 0 && <span className="import-error">有 {done.failed} 项没写进去，请再试一次</span>}
            <button className="btn btn-primary btn-block" onClick={onClose}>去看看</button>
          </div>
        ) : (
          <>
            <ol className="import-steps">
              <li>
                <span>不会写 JSON？把提示词连同你的 DDL 文字、截图一起发给任意 AI。</span>
                <button className="btn btn-small" onClick={copyPrompt}>{copied ? "已复制 ✓" : "复制提示词"}</button>
              </li>
              <li><span>把 AI 回的内容整段粘到下面，或者直接选 .json 文件。</span></li>
            </ol>

            <textarea className="import-input" value={raw} onChange={e => setRaw(e.target.value)}
              placeholder='{"events":[{"date":"2026-12-18","time":"23:59","type":"asm","course":"EEE315","title":"Group Assignment"}]}' />
            <label className="btn btn-small import-file">
              选择 .json 文件
              <input type="file" accept=".json,application/json,text/plain" hidden onChange={e => readFile(e.target.files?.[0])} />
            </label>

            {result?.fatal && <p className="import-error">看不懂这段内容：{result.fatal}</p>}
            {result && !result.fatal && (
              <div className="import-preview">
                <p className="import-summary">
                  将添加 <b>{result.events.length}</b> 个 DDL、<b>{result.tasks.length}</b> 个任务
                  {result.subjects.length > 0 && <>、<b>{result.subjects.length}</b> 门新课程</>}
                  {result.duplicates > 0 && <span className="muted">（已跳过 {result.duplicates} 个重复项）</span>}
                </p>
                {result.errors.length > 0 && (
                  <ul className="import-error">{result.errors.map(err => <li key={err}>{err}</li>)}</ul>
                )}
                <ul className="import-list">
                  {result.events.map(ev => (
                    <li key={`${ev.date}${ev.title}`}>
                      <span className="import-when">{ev.date.startsWith("WEEK:") ? ev.date.split(":")[2] : `${ev.date.slice(5)} ${ev.time || "时刻待定"}`}</span>
                      <span><b>{ev.course}</b> {ev.title} <i>{typeNames[ev.type]}</i></span>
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

            <button className="btn btn-primary btn-block" disabled={!total || busy} onClick={submit}>
              {busy ? "导入中…" : total ? `导入 ${total} 项` : "导入"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
