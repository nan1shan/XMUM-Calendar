import { useState } from "react";

const copy = {
  zh: {
    label: "课程 / 自定义项", empty: "还没有课程，直接点“新建”加一个",
    create: "新建", namePh: "名称，如 OS、Math V、实习", course: "课程", custom: "自定义",
    add: "添加并选中", cancel: "取消", exists: "已经有同名的了，已帮你选中",
  },
  en: {
    label: "Course / custom item", empty: "No courses yet. Tap “New” to add one",
    create: "New", namePh: "Name, e.g. OS, Math V, Internship", course: "Course", custom: "Custom",
    add: "Add & select", cancel: "Cancel", exists: "Already exists — selected it",
  },
};

// Chip picker for the event form: existing items as colored chips, plus a dashed "New" chip
// that creates a course / custom item inline and selects it.
export default function SubjectPicker({ subjects, value, lang, onSelect, onCreate }) {
  const t = copy[lang];
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState("course");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function submit() {
    const label = name.trim();
    if (!label || busy) return;
    const existing = subjects.find(item => item.label.toLowerCase() === label.toLowerCase());
    if (existing) {
      onSelect(existing.label);
      setNote(t.exists);
      setCreating(false);
      setName("");
      return;
    }
    setBusy(true);
    try {
      const created = await onCreate(label, kind);
      if (created) {
        onSelect(created.label);
        setCreating(false);
        setName("");
        setNote("");
      }
    } finally {
      setBusy(false);
    }
  }

  const groups = [
    subjects.filter(item => item.kind === "course"),
    subjects.filter(item => item.kind === "custom"),
  ];

  return (
    <div className="subject-picker">
      <span className="field-label">{t.label}</span>
      <div className="subject-chips">
        {subjects.length === 0 && !creating && <span className="muted">{t.empty}</span>}
        {groups.map(list => list.map(item => (
          <button key={item.id} type="button"
            className={`subject-chip ${item.kind === "custom" ? "is-custom" : ""} ${value === item.label ? "is-selected" : ""}`}
            style={{ "--chip-color": item.color }}
            onClick={() => onSelect(item.label)}>
            {item.label}
          </button>
        )))}
        {!creating && (
          <button type="button" className="subject-chip subject-chip-new" onClick={() => { setCreating(true); setNote(""); }}>
            + {t.create}
          </button>
        )}
      </div>
      {creating && (
        <div className="subject-create">
          <input autoFocus value={name} maxLength={40} placeholder={t.namePh}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); submit(); } if (e.key === "Escape") setCreating(false); }} />
          <div className="segmented segmented-small">
            <button type="button" className={kind === "course" ? "is-active" : ""} onClick={() => setKind("course")}>{t.course}</button>
            <button type="button" className={kind === "custom" ? "is-active" : ""} onClick={() => setKind("custom")}>{t.custom}</button>
          </div>
          <div className="subject-create-actions">
            <button type="button" className="btn btn-primary btn-small" disabled={!name.trim() || busy} onClick={submit}>{t.add}</button>
            <button type="button" className="btn btn-small" onClick={() => setCreating(false)}>{t.cancel}</button>
          </div>
        </div>
      )}
      {note && <span className="muted">{note}</span>}
    </div>
  );
}
