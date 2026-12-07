import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// Looping wheel time picker. The wheel repeats forever, but a blank gap sits between
// the last and first value (59 ▸ gap ▸ 00) so the wrap point is easy to see.
const ITEM = 40;
const COPIES = 5;
const MID = Math.floor(COPIES / 2);
const pad = n => String(n).padStart(2, "0");

function Wheel({ count, value, onChange, label }) {
  const ref = useRef(null);
  const timer = useRef(null);
  const rowsPerCopy = count + 1; // values + one gap row
  const topOf = (c, v) => (c * rowsPerCopy + v) * ITEM;

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = topOf(MID, value);
    // only on mount: later changes come from scrolling
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function settle() {
    const el = ref.current;
    if (!el) return;
    let r = Math.round(el.scrollTop / ITEM);
    if (r % rowsPerCopy === count) r += 1; // landed on the gap: move to the next 00
    const v = r % rowsPerCopy;
    const c = Math.floor(r / rowsPerCopy);
    const target = topOf(MID, v);
    if (c !== MID || Math.abs(el.scrollTop - target) > 1) {
      if (c === MID) el.scrollTo({ top: target, behavior: "smooth" });
      else el.scrollTop = target; // jump to the same value in the middle copy: invisible
    }
    if (v !== value) onChange(v);
  }

  function onScroll() {
    clearTimeout(timer.current);
    timer.current = setTimeout(settle, 110);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function step(dir) {
    const el = ref.current;
    if (el) el.scrollBy({ top: dir * ITEM, behavior: "smooth" });
  }

  const rows = [];
  for (let c = 0; c < COPIES; c++) {
    for (let v = 0; v < count; v++) {
      rows.push(
        <div key={`${c}-${v}`} className={`wheel-item ${v === value ? "is-current" : ""}`}
          onClick={() => ref.current?.scrollTo({ top: topOf(c, v), behavior: "smooth" })}>{pad(v)}</div>
      );
    }
    rows.push(<div key={`${c}-gap`} className="wheel-gap" aria-hidden="true" />);
  }

  return (
    <div className="wheel" role="listbox" aria-label={label} tabIndex={0}
      onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); step(1); } if (e.key === "ArrowUp") { e.preventDefault(); step(-1); } }}>
      <div className="wheel-scroll" ref={ref} onScroll={onScroll}>
        <div className="wheel-pad" />
        {rows}
        <div className="wheel-pad" />
      </div>
      <div className="wheel-lens" aria-hidden="true" />
    </div>
  );
}

export default function TimeSelect({ value, onChange, allowEmpty = true, label = "时间", className = "" }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ h: 0, m: 0 });

  function openPicker() {
    if (value) {
      const [h, m] = value.split(":").map(Number);
      setDraft({ h, m });
    } else {
      setDraft({ h: new Date().getHours(), m: 0 });
    }
    setOpen(true);
  }

  function confirm() {
    onChange(`${pad(draft.h)}:${pad(draft.m)}`);
    setOpen(false);
  }

  return (
    <>
      <div className={`time-select ${className}`}>
        <button type="button" className={`time-button ${value ? "" : "is-empty"}`} aria-label={label} onClick={openPicker}>
          {value || "--:--"}
        </button>
        {allowEmpty && value && (
          <button type="button" className="time-clear" aria-label="清除时间" onClick={() => onChange("")}>×</button>
        )}
      </div>
      {open && createPortal(
        <div className="time-sheet-overlay" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="time-sheet" role="dialog" aria-label={label}>
            <div className="time-sheet-head">
              <button type="button" className="btn btn-small" onClick={() => setOpen(false)}>取消</button>
              <strong>{pad(draft.h)}:{pad(draft.m)}</strong>
              <button type="button" className="btn btn-small btn-primary" onClick={confirm}>完成</button>
            </div>
            <div className="time-wheels">
              <Wheel count={24} value={draft.h} label="小时" onChange={h => setDraft(d => ({ ...d, h }))} />
              <span className="time-colon">:</span>
              <Wheel count={60} value={draft.m} label="分钟" onChange={m => setDraft(d => ({ ...d, m }))} />
            </div>
            <div className="time-quick">
              {["09:00", "12:00", "14:00", "17:00", "23:59"].map(q => (
                <button key={q} type="button" onClick={() => { onChange(q); setOpen(false); }}>{q}</button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
