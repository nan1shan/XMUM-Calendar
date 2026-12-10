import { useEffect, useLayoutEffect, useRef } from "react";

// Inline looping wheel time picker, scrolled in place. The wheel repeats forever, but a
// blank gap row sits between the last and first value (59 ▸ gap ▸ 00) so the wrap is visible.
const ITEM = 34;
const COPIES = 5;
const MID = Math.floor(COPIES / 2);
const pad = n => String(n).padStart(2, "0");

function Wheel({ count, value, onChange, label }) {
  const ref = useRef(null);
  const timer = useRef(null);
  const shown = useRef(value);
  const rowsPerCopy = count + 1; // values + one gap row
  const topOf = (c, v) => (c * rowsPerCopy + v) * ITEM;

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = topOf(MID, value);
    // only on mount; outside changes are handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // value changed from outside (form reset, quick pick): move the wheel to it
  useEffect(() => {
    if (value !== shown.current && ref.current) {
      shown.current = value;
      ref.current.scrollTop = topOf(MID, value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function settle() {
    const el = ref.current;
    if (!el) return;
    let r = Math.round(el.scrollTop / ITEM);
    if (r % rowsPerCopy === count) r += 1; // landed on the gap: go on to 00
    const v = r % rowsPerCopy;
    const c = Math.floor(r / rowsPerCopy);
    const target = topOf(MID, v);
    if (c !== MID) el.scrollTop = target; // same value in the middle copy: no visible jump
    else if (Math.abs(el.scrollTop - target) > 1) el.scrollTo({ top: target, behavior: "smooth" });
    if (v !== shown.current) { shown.current = v; onChange(v); }
  }

  function onScroll() {
    clearTimeout(timer.current);
    timer.current = setTimeout(settle, 110);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function step(dir) {
    ref.current?.scrollBy({ top: dir * ITEM, behavior: "smooth" });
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
    <div className="wheel" role="spinbutton" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={count - 1} tabIndex={0}
      onKeyDown={e => {
        if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
        if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
      }}>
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
  if (!value) {
    return (
      <div className={`time-select ${className}`}>
        <button type="button" className="time-button is-empty" aria-label={label}
          onClick={() => onChange(`${pad(new Date().getHours())}:00`)}>
          + {label}
        </button>
      </div>
    );
  }
  const [h, m] = value.split(":").map(Number);
  return (
    <div className={`time-select time-inline ${className}`} role="group" aria-label={label}>
      <Wheel count={24} value={h} label={`${label} 小时`} onChange={nh => onChange(`${pad(nh)}:${pad(m)}`)} />
      <span className="time-colon">:</span>
      <Wheel count={60} value={m} label={`${label} 分钟`} onChange={nm => onChange(`${pad(h)}:${pad(nm)}`)} />
      {allowEmpty && (
        <button type="button" className="time-clear" aria-label="清除时间" onClick={() => onChange("")}>×</button>
      )}
    </div>
  );
}
