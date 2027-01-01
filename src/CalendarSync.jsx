import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { buildCalendar, itemFingerprint } from "./ics";
import { addLocalDays } from "./dailyPlannerUtils";

const EXPORTED_KEY = "xmum_ics_exported";
const ICSX5_URL = "https://f-droid.org/zh_Hans/packages/at.bitfire.icsdroid";

const copy = {
  zh: {
    title: "同步到手机日历",
    intro: "提醒由手机系统日历发出：每日任务到点提醒；DDL 前一晚 21:00 提醒；凌晨截止的，要交那天 12:00 和 20:00 再各提醒一次；Quiz、Presentation、期中、期末开始前 30 分钟再提醒一次（要填时间）。",
    subscribe: "订阅链接（自动更新）",
    create: "生成订阅链接",
    reset: "重置链接",
    resetConfirm: "重置后旧链接立即失效，手机上需要重新订阅。",
    copy: "复制", copied: "已复制",
    openIos: "在 iPhone 上一键订阅",
    iosHow: "iPhone：点上面的按钮，或 设置 → 日历 → 账户 → 添加账户 → 其他 → 添加已订阅的日历，粘贴链接。订阅后在该日历的设置里关掉“移除提醒”。",
    androidHow: [
      "在手机上打开 ICSx⁵ 的下载页（免费），往下找到最新版本，点“下载 APK”。",
      "点开下载好的文件安装；手机提示“未知来源应用”时选允许。",
      "打开 ICSx⁵，允许日历和通知权限。",
      "点 +，粘贴上面的链接；同步间隔选 15 分钟或 1 小时。",
    ],
    androidTitle: "安卓：", androidGet: "打开 ICSx⁵ 下载页",
    androidAvoid: "不要用 Google 日历网页版订阅，它刷新慢且一般不带提醒。",
    private: "链接里带有私密令牌，别发给别人。",
    file: "下载日历文件（不需要订阅）",
    download: "下载 .ics",
    newOnly: "只导出新增或改过的（iPhone 导入用；安卓用 ICSx⁵ 订阅文件时请取消勾选）",
    nothing: "没有新的内容需要导出",
    exported: n => `已导出 ${n} 项`,
    needsSql: "订阅功能需要先在 Supabase 执行 20261205_calendar_feed.sql。",
  },
  en: {
    title: "Sync to phone calendar",
    intro: "Your phone's calendar sends the alerts: daily tasks at their time; deadlines at 21:00 the evening before; ones due after midnight again at 12:00 and 20:00 on the day you need to finish; quizzes, presentations, midterms and exams again 30 minutes before the start (if a time is set).",
    subscribe: "Subscription link (updates automatically)",
    create: "Create subscription link",
    reset: "Reset link",
    resetConfirm: "The old link stops working right away; re-subscribe on your phone.",
    copy: "Copy", copied: "Copied",
    openIos: "Subscribe on iPhone",
    iosHow: "iPhone: tap the button above, or Settings → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar and paste the link. Then turn off “Remove Alerts” for that calendar.",
    androidHow: [
      "On your phone, open the ICSx⁵ download page (free), scroll to the latest version and tap “Download APK”.",
      "Open the downloaded file to install it; allow installs from unknown sources when asked.",
      "Open ICSx⁵ and allow calendar and notification access.",
      "Tap +, paste the link above, and set sync to 15 min or 1 hour.",
    ],
    androidTitle: "Android:", androidGet: "Open the ICSx⁵ download page",
    androidAvoid: "Avoid subscribing through Google Calendar on the web: it refreshes slowly and usually drops alerts.",
    private: "The link contains a private token. Don't share it.",
    file: "Download a calendar file (no subscription)",
    download: "Download .ics",
    newOnly: "Only new or changed items (for iPhone import; untick when ICSx⁵ subscribes to the file on Android)",
    nothing: "Nothing new to export",
    exported: n => `Exported ${n} items`,
    needsSql: "Run 20261205_calendar_feed.sql in Supabase first to enable subscriptions.",
  },
};

function newToken() {
  return (crypto.randomUUID() + crypto.randomUUID()).replaceAll("-", "");
}

export default function CalendarSync({ user, events, tasks, today, lang }) {
  const t = copy[lang];
  const [token, setToken] = useState(undefined);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newOnly, setNewOnly] = useState(() => /iPhone|iPad|Macintosh/.test(navigator.userAgent));
  const [fileStatus, setFileStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    supabase.from("calendar_feeds").select("token").eq("user_id", user.id).maybeSingle()
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err) { setError(t.needsSql); setToken(null); return; }
        setToken(data?.token || null);
      });
    return () => { cancelled = true; };
  }, [user.id, t.needsSql]);

  async function saveToken() {
    setBusy(true);
    setError("");
    const next = newToken();
    const { error: err } = await supabase.from("calendar_feeds").upsert({ user_id: user.id, token: next });
    setBusy(false);
    setConfirmReset(false);
    if (err) { console.error(err); setError(t.needsSql); return; }
    setToken(next);
  }

  const url = token ? `${window.location.origin}/api/feed?token=${token}` : "";

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard may be blocked; the link is still selectable */ }
  }

  function downloadFile() {
    const from = addLocalDays(today, -7);
    let ddls = events.filter(ev => ev.date && !ev.date.startsWith("WEEK:") && !ev.done && ev.date >= from);
    let dayTasks = tasks.filter(task => task.task_date && !task.is_completed && task.task_date >= from);
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(EXPORTED_KEY) || "[]"); } catch { seen = []; }
    const seenSet = new Set(seen);
    if (newOnly) {
      ddls = ddls.filter(ev => !seenSet.has(itemFingerprint("ddl", ev)));
      dayTasks = dayTasks.filter(task => !seenSet.has(itemFingerprint("task", task)));
    }
    const count = ddls.length + dayTasks.length;
    if (!count) { setFileStatus(t.nothing); return; }
    const ics = buildCalendar({ events: ddls, tasks: dayTasks });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "xmum-calendar.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    const fingerprints = [...ddls.map(ev => itemFingerprint("ddl", ev)), ...dayTasks.map(task => itemFingerprint("task", task))];
    localStorage.setItem(EXPORTED_KEY, JSON.stringify([...seenSet, ...fingerprints].slice(-2000)));
    setFileStatus(t.exported(count));
  }

  return (
    <section className="sync-section">
      <strong>{t.title}</strong>
      <p className="muted">{t.intro}</p>

      <div className="sync-block">
        <span className="sync-label">{t.subscribe}</span>
        {error && <div className="notice notice-error">{error}</div>}
        {token === undefined ? null : token ? (
          <>
            <div className="sync-url">
              <input readOnly value={url} onFocus={e => e.target.select()} />
              <button type="button" className="btn btn-small" onClick={copyUrl}>{copied ? t.copied : t.copy}</button>
            </div>
            <a className="btn btn-primary btn-block" href={url.replace(/^https?:/, "webcal:")}>{t.openIos}</a>
            <p className="muted">{t.iosHow}</p>
            <div className="muted sync-steps">
              {t.androidTitle}
              <ol>{t.androidHow.map(step => <li key={step}>{step}</li>)}</ol>
              <a className="btn btn-small" href={ICSX5_URL} target="_blank" rel="noreferrer">{t.androidGet}</a>
              <p>{t.androidAvoid}</p>
            </div>
            <p className="muted">{t.private}</p>
            {confirmReset ? (
              <div className="sync-url">
                <span className="muted">{t.resetConfirm}</span>
                <button type="button" className="btn btn-small btn-danger" disabled={busy} onClick={saveToken}>{t.reset}</button>
              </div>
            ) : (
              <button type="button" className="btn btn-small" onClick={() => setConfirmReset(true)}>{t.reset}</button>
            )}
          </>
        ) : (
          <button type="button" className="btn btn-primary btn-block" disabled={busy} onClick={saveToken}>{t.create}</button>
        )}
      </div>

      <div className="sync-block">
        <span className="sync-label">{t.file}</span>
        <label className="sync-check">
          <input type="checkbox" checked={newOnly} onChange={e => setNewOnly(e.target.checked)} />
          <span>{t.newOnly}</span>
        </label>
        <button type="button" className="btn btn-block" onClick={downloadFile}>{t.download}</button>
        {fileStatus && <p className="muted">{fileStatus}</p>}
      </div>
    </section>
  );
}
