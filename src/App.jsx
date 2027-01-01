import { useState, useEffect, useRef } from "react";
import "./App.css";
import { supabase } from "./supabase";
import TimetableViewer from "./TimetableViewer";
import TasksPage from "./TasksPage";
import DeadlineList, { TodayHero } from "./DeadlineList";
import ImportModal from "./ImportModal";
import Icon from "./Icons";
import TimeSelect from "./TimeSelect";
import CalendarSync from "./CalendarSync";
import SubjectPicker from "./SubjectPicker";
import CourseClearModal from "./CourseClearModal";
import { getCourseProgress, getSubjectKey } from "./courseClear";
import "./shell.css";
import "./theme.css";
import { createDailyPlannerTask, deleteDailyPlannerTask, fetchDailyPlannerTasks, updateDailyPlannerTask, updateDailyPlannerTaskOrder } from "./dailyPlannerApi";
import { formatTaskTime, getAlignedWeekDates, getAlignedWeekRowCount, getDateInTimeZone, getDaysUntil, getDisplayDays, getEffectiveDate, getLocalDate, getNightEvents, getNightText, isMidnight, shouldShowPlannerReminder, sortDayTasks } from "./dailyPlannerUtils";

console.log("XMUM build: dual-synced-todo-20260515-v10");

const LANG = {
  zh: {
    title: "XMUM 截止日期追踪",
    signOut: "退出",
    startMon: "周一开始",
    startSun: "周日开始",
    selectDate: "← 点击日期或周标签查看事项",
    add: "+ 添加",
    save: "保存",
    update: "更新",
    cancel: "取消",
    location: "地点（如 A3_620、线上）",
    course: "课程 / 自定义项",
    title_: "标题 / 描述 *",
    noEvents: "暂无事项 — 点添加创建",
    holiday: "🎉 公共假期",
    midnight: "⚠️ 凌晨截止 — 请前一天完成！",
    midnightTag: " ⚠️ 请前一天完成",
    midnightTransfer: "⚠️ 前一天完成",
    dueToday: "· 今天截止",
    dueNight: (text) => `· ${text} 截止`,
    nightSection: (isToday) => isToday ? "今晚截止" : "当晚截止",
    daysLeft: (n) => `· 还有 ${n} 天`,
    daysAgo: (n) => `· 已过 ${n} 天`,
    weekPanel: (l) => `${l} · 周事项`,
    weekNoEvents: "暂无事项 — 点添加创建",
    weekPending: "📌 待定具体日期",
    transferTitle: "📌 转移到具体日期",
    transferDay: "选择周几",
    transferLocation: "地点",
    transferConfirm: "确认转移",
    login: "登录账号",
    register: "创建账号",
    noAccount: "没有账号？",
    hasAccount: "已有账号？",
    toRegister: "注册",
    toLogin: "登录",
    loading: "加载中...",
    email: "邮箱",
    password: "密码（至少6位）",
    signIn: "登录",
    createAccount: "创建账号",
    holidayLegend: "假期",
    countdown1d: "倒计时1天",
    countdown3d: "倒计时≤3天",
    upcoming: (n, title) => `📅 ${title} 还有 ${n} 天截止`,
    share: "分享",
    shareTitle: "分享事项给他人",
    shareEmail: "对方邮箱",
    shareRange: "选择范围",
    shareAll: "全部学期",
    shareSem: "当前学期",
    shareWeek: "指定日期段",
    shareFrom: "从",
    shareTo: "到",
    shareAddRange: "+ 添加时间段",
    shareRemoveRange: "删除",
    shareTypes: "筛选类型（不选则全部）",
    shareCourses: "筛选课程（不选则全部）",
    courseNameHint: (name) => `💡 已有相似课程名：${name}，建议保持一致`,
    shareConfirm: "确认分享",
    shareSuccess: "分享成功！",
    shareNotFound: "找不到该用户",
    shareError: "分享失败，请重试",
    shareSelf: "不能分享给自己",
    inbox: "收件箱",
    inboxEmpty: "暂无待处理的分享",
    inboxFrom: "来自",
    inboxCount: (n) => `${n} 项事项`,
    inboxAccept: "接受",
    inboxReject: "拒绝",
    inboxAccepted: "已接受",
    inboxRejected: "已拒绝",
    sharePending: "等待对方确认",
    shareNote: "留言（可选）",
    subjects: "课程 / 自定义",
    subjectsTitle: "管理本学期课程 / 自定义项",
    subjectLabel: "名称",
    subjectAdd: "添加",
    subjectDelete: "删除",
    subjectLimit: "每学期最多 8 门课程和 8 个自定义项",
    subjectCourseLimit: "课程上限：8 门",
    subjectCustomLimit: "自定义项上限：8 个",
    subjectCourseTitle: "本学期课程",
    subjectCustomTitle: "自定义项",
    subjectCourseHint: "课程使用蓝、绿、橙等常规色系。",
    subjectCustomHint: "自定义项使用紫、粉等独立色系，避免和课程颜色混淆。",
    subjectSelect: "选择课程 / 自定义项 *",
    subjectEmpty: "请先在顶部“课程 / 自定义”中添加项目",
    subjectCourse: "课程",
    subjectCustom: "自定义",
    subjectColorHint: "课程和自定义项同属第一栏选择对象，但分区管理、分别计算上限，并使用不同颜色池；事项类型只作为任务性质标签。",
    moreEvents: (n) => `及其他 ${n} 项事项`,
    eventNoCourse: "未分类",
    todo: "待办",
    todoTitle: "待办清单",
    todoPlannedTab: "近日计划",
    todoPoolTab: "待办池",
    todoPlannedHint: "可以规划每日任务，按日期安排三天内的任务；到期日次日凌晨 4:00 后，不管完成与否都会自动清理。数据会随账号同步。",
    todoPoolHint: "存放没有固定日期的任务，不会因日期变化删除；完成后会先划掉，12 小时内可撤销，超过 12 小时后自动清理。数据会随账号同步。",
    todoPlannedPlaceholder: "输入这一天要做的事",
    todoPoolPlaceholder: "输入要放进待办池的事",
    todoAdd: "添加",
    todoEmptyPlanned: "这一天还没有待办",
    todoEmptyPool: "待办池还没有事项",
    todoClearDone: "清空已完成",
    todoUndo: "撤销",
    todoPending: (n) => `${n} 项未完成`,
    todoBadgeCount: (n) => `${n} 项待处理`,
    todoToday: "今天",
    todoTomorrow: "明天",
    todoDayAfter: "后天",
    todoSelectedDate: "计划日期",
  },
  en: {
    title: "XMUM Deadline Tracker",
    signOut: "Sign Out",
    startMon: "Week starts Mon",
    startSun: "Week starts Sun",
    selectDate: "← Select a date or week to view events",
    add: "+ Add",
    save: "Save",
    update: "Update",
    cancel: "Cancel",
    location: "Location (e.g. A3_620, Online)",
    course: "Course / Custom Item",
    title_: "Title / Description *",
    noEvents: "No events — click + Add to create one",
    holiday: "🎉 Public Holiday",
    midnight: "⚠️ Midnight — finish the night before!",
    midnightTag: " ⚠️ finish night before",
    midnightTransfer: "⚠️ finish night before",
    dueToday: "· Due today",
    dueNight: (text) => `· Due ${text}`,
    nightSection: (isToday) => isToday ? "Due tonight" : "Due that night",
    daysLeft: (n) => `· ${n}d left`,
    daysAgo: (n) => `· ${n}d ago`,
    weekPanel: (l) => `${l} · Week Events`,
    weekNoEvents: "No events — click + Add to create one",
    weekPending: "📌 Date TBD",
    transferTitle: "📌 Transfer to Specific Date",
    transferDay: "Select day",
    transferLocation: "Location",
    transferConfirm: "Confirm",
    login: "Sign in to your account",
    register: "Create a new account",
    noAccount: "No account? ",
    hasAccount: "Have an account? ",
    toRegister: "Register",
    toLogin: "Sign In",
    loading: "Loading...",
    email: "Email",
    password: "Password (min 6 chars)",
    signIn: "Sign In",
    createAccount: "Create Account",
    holidayLegend: "Holiday",
    countdown1d: "Due in 1d",
    countdown3d: "Due in ≤3d",
    upcoming: (n, title) => `📅 ${title} due in ${n} day${n > 1 ? "s" : ""}`,
    share: "Share",
    shareTitle: "Share Events",
    shareEmail: "Recipient email",
    shareRange: "Select range",
    shareAll: "All semesters",
    shareSem: "Current semester",
    shareWeek: "Date ranges",
    shareFrom: "From",
    shareTo: "To",
    shareAddRange: "+ Add range",
    shareRemoveRange: "Remove",
    shareTypes: "Filter by type (leave empty = all)",
    shareCourses: "Filter by course (leave empty = all)",
    courseNameHint: (name) => `💡 Similar course exists: ${name} — keep naming consistent`,
    shareConfirm: "Share",
    shareSuccess: "Shared successfully!",
    shareNotFound: "User not found",
    shareError: "Failed to share, please try again",
    shareSelf: "Cannot share with yourself",
    inbox: "Inbox",
    inboxEmpty: "No pending shares",
    inboxFrom: "From",
    inboxCount: (n) => `${n} event${n > 1 ? "s" : ""}`,
    inboxAccept: "Accept",
    inboxReject: "Reject",
    inboxAccepted: "Accepted",
    inboxRejected: "Rejected",
    sharePending: "Waiting for recipient",
    shareNote: "Note (optional)",
    subjects: "Courses / Custom",
    subjectsTitle: "Manage Semester Courses / Custom Items",
    subjectLabel: "Name",
    subjectAdd: "Add",
    subjectDelete: "Delete",
    subjectLimit: "Max 8 courses and 8 custom items per semester",
    subjectCourseLimit: "Course limit: 8",
    subjectCustomLimit: "Custom item limit: 8",
    subjectCourseTitle: "Semester Courses",
    subjectCustomTitle: "Custom Items",
    subjectCourseHint: "Courses use regular blue/green/orange-style colors.",
    subjectCustomHint: "Custom items use a separate purple/pink-style palette to avoid confusion with course colors.",
    subjectSelect: "Select course / custom item *",
    subjectEmpty: "Add items from Courses / Custom in the top bar first",
    subjectCourse: "Course",
    subjectCustom: "Custom",
    subjectColorHint: "Courses and custom items share the first selector level, but are managed in separate sections, counted separately, and use separate color palettes; event types are task-nature labels only.",
    moreEvents: (n) => `and ${n} more event${n > 1 ? "s" : ""}`,
    eventNoCourse: "Uncategorized",
    todo: "To-do",
    todoTitle: "To-do List",
    todoPlannedTab: "Recent Plan",
    todoPoolTab: "Task Pool",
    todoPlannedHint: "Plan daily tasks by date within the next three days. After 4:00 AM on the day after their date, items are automatically cleared whether completed or not. Data syncs with your account.",
    todoPoolHint: "Store tasks without a fixed date. They are not removed by date changes; completed tasks are crossed out, can be undone within 12 hours, and are cleared automatically afterward. Data syncs with your account.",
    todoPlannedPlaceholder: "What needs to be done on this date?",
    todoPoolPlaceholder: "Add something to the task pool",
    todoAdd: "Add",
    todoEmptyPlanned: "No to-do items for this date",
    todoEmptyPool: "No items in the task pool",
    todoClearDone: "Clear done",
    todoUndo: "Undo",
    todoPending: (n) => `${n} pending`,
    todoBadgeCount: (n) => `${n} pending`,
    todoToday: "Today",
    todoTomorrow: "Tomorrow",
    todoDayAfter: "Day after",
    todoSelectedDate: "Plan date",
  }
};

const SEMESTERS = [
  {
    id: "2026-Apr",
    label: "2026/04",
    start: "2026-04-07",
    totalWeeks: 17,
    specialRanges: [
      { start: "2026-07-13", end: "2026-07-19", type: "revision" },
      { start: "2026-07-20", end: "2026-07-31", type: "exam" },
    ],
    holidays: ["2026-05-01", "2026-05-27", "2026-06-01", "2026-06-17"],
  },
  {
    id: "2026-Sep",
    label: "2026/09",
    start: "2026-09-29",
    totalWeeks: 17,
    specialRanges: [
      { start: "2027-01-04", end: "2027-01-10", type: "revision" },
      { start: "2027-01-11", end: "2027-01-21", type: "exam" },
    ],
    holidays: [
      "2026-09-16", "2026-11-08", "2026-11-09",
      "2026-12-11", "2026-12-25", "2027-01-01",
      "2027-01-22"
    ],
  },
  {
    id: "2027-Feb",
    label: "2027/02",
    start: "2027-02-15",
    totalWeeks: 6,
    specialRanges: [
      { start: "2027-03-22", end: "2027-03-26", type: "exam" },
    ],
    holidays: [
      "2027-02-06", "2027-02-07", "2027-02-08",
      "2027-02-24", "2027-03-10", "2027-03-11"
    ],
  },
  {
    id: "2027-Apr",
    label: "2027/04",
    start: "2027-03-29",
    totalWeeks: 17,
    specialRanges: [
      { start: "2027-07-05", end: "2027-07-11", type: "revision" },
      { start: "2027-07-12", end: "2027-07-23", type: "exam" },
    ],
    holidays: [
      "2027-05-01", "2027-05-17", "2027-05-20",
      "2027-06-06", "2027-06-07"
    ],
  },
  {
    id: "2027-Sep",
    label: "2027/09",
    start: "2027-09-20",
    totalWeeks: 17,
    specialRanges: [
      { start: "2027-12-27", end: "2028-01-02", type: "revision" },
      { start: "2028-01-03", end: "2028-01-14", type: "exam" },
    ],
    holidays: [
      "2027-09-16", "2027-10-28", "2027-12-11",
      "2027-12-25", "2028-01-01",
      "2028-01-26", "2028-01-27"
    ],
  },
];

const EVENT_TYPES = [
  { id: "exam",    label: "Exam",              color: "#ef4444" },
  { id: "midterm", label: "Midterm",           color: "#f97316" },
  { id: "project", label: "Project",           color: "#eab308" },
  { id: "asm",     label: "Assignment",        color: "#22c55e" },
  { id: "quiz",    label: "Quiz",              color: "#60a5fa" },
  { id: "pre",     label: "Presentation",      color: "#a855f7" },
  { id: "replace", label: "Replacement Class", color: "#06b6d4" },
  { id: "other",   label: "Other",             color: "#94a3b8" },
];

const DAYS_MON = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const DAYS_SUN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const WEEKENDS_MON = [5, 6];
const WEEKENDS_SUN = [0, 6];

const COURSE_COLORS = [
  "#2563eb",
  "#16a34a",
  "#f97316",
  "#a855f7",
  "#0ea5e9",
  "#e11d48",
  "#ca8a04",
  "#14b8a6",
];

const CUSTOM_SUBJECT_COLORS = [
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#9333ea",
  "#be123c",
  "#0f766e",
  "#6d28d9",
  "#c026d3",
];

const COURSE_SUBJECT_LIMIT = 40;
const CUSTOM_SUBJECT_LIMIT = 40;
// "*" so courses still load on a database that has not run 20261227_course_cleared.sql yet.
const SUBJECT_COLUMNS = "*";

function normalizeSubjectLabel(label) {
  return (label || "").trim().replace(/\s+/g, " ");
}

function makeSubjectId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `subject-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeSubjects(rawSubjects) {
  const seen = new Set();
  const ids = new Set();
  const counts = { course: 0, custom: 0 };
  const cleaned = [];

  for (const item of rawSubjects || []) {
    const label = normalizeSubjectLabel(item.label);
    const kind = item.kind === "custom" ? "custom" : "course";
    const key = getSubjectKey(label);
    const limit = kind === "custom" ? CUSTOM_SUBJECT_LIMIT : COURSE_SUBJECT_LIMIT;

    if (!label || seen.has(key) || counts[kind] >= limit) continue;

    seen.add(key);

    const palette = kind === "custom" ? CUSTOM_SUBJECT_COLORS : COURSE_COLORS;
    const id = item.id && !ids.has(item.id) ? item.id : makeSubjectId();
    ids.add(id);

    cleaned.push({
      id,
      kind,
      label,
      color: item.color || palette[counts[kind] % palette.length],
      cleared_at: item.cleared_at || null,
    });

    counts[kind] += 1;
  }

  return cleaned;
}

async function fetchSemesterSubjects(userId, semId) {
  const { data, error } = await supabase
    .from("user_labels")
    .select(SUBJECT_COLUMNS)
    .eq("user_id", userId)
    .eq("semester_id", semId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to fetch user labels:", error);
    return [];
  }

  return sanitizeSubjects(data || []);
}

async function insertSemesterSubject(userId, semId, subject) {
  const { data, error } = await supabase
    .from("user_labels")
    .insert({
      user_id: userId,
      semester_id: semId,
      kind: subject.kind,
      label: subject.label,
      color: subject.color,
    })
    .select(SUBJECT_COLUMNS)
    .single();

  if (error) {
    console.error("Failed to insert user label:", error);
    return null;
  }

  return sanitizeSubjects([data])[0] || null;
}

async function insertSemesterSubjects(userId, semId, subjects) {
  const payload = sanitizeSubjects(subjects).map(item => ({
    user_id: userId,
    semester_id: semId,
    kind: item.kind,
    label: item.label,
    color: item.color,
  }));

  if (payload.length === 0) return [];

  const { data, error } = await supabase
    .from("user_labels")
    .insert(payload)
    .select(SUBJECT_COLUMNS);

  if (error) {
    console.error("Failed to insert user labels:", error);
    return [];
  }

  return sanitizeSubjects(data || []);
}

async function deleteSemesterSubject(id) {
  const { error } = await supabase
    .from("user_labels")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Failed to delete user label:", error);
    return false;
  }

  return true;
}

async function updateSemesterSubjectColor(id, color) {
  const { data, error } = await supabase
    .from("user_labels")
    .update({ color })
    .eq("id", id)
    .select(SUBJECT_COLUMNS)
    .single();

  if (error) {
    console.error("Failed to update user label color:", error);
    return null;
  }

  return sanitizeSubjects([data])[0] || null;
}

// Returns "ok", "missing-column" (migration not applied) or "error".
async function saveSubjectCleared(id, clearedAt) {
  const { error } = await supabase
    .from("user_labels")
    .update({ cleared_at: clearedAt })
    .eq("id", id)
    .select("id")
    .single();

  if (!error) return "ok";
  console.error("Failed to update course cleared state:", error);
  return error.code === "PGRST204" ? "missing-column" : "error";
}

function addDays(dateStr, days) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + days);
  return getLocalDate(d);
}

function formatDate(dateStr, style) {
  const d = new Date(dateStr + "T00:00:00");
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const mon = MONTHS[d.getMonth()];
  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  if (style === "Apr10")  return `${mon}${dd}`;
  if (style === "10/04")  return `${dd}/${mm}`;
  if (style === "04/10")  return `${mm}/${dd}`;
  if (style === "10 Apr") return `${day} ${mon}`;
  if (style === "M月D日") return `${month}月${day}日`;
  return `${mon}${dd}`;
}

function getCellType(dateStr, specialRanges) {
  const dow = new Date(dateStr + "T00:00:00").getDay();
  for (const r of specialRanges) {
    if (dateStr >= r.start && dateStr <= r.end) {
      if (r.type === "exam" && (dow === 0 || dow === 6)) return "normal";
      return r.type;
    }
  }
  return "normal";
}

function getTodayMalaysia() {
  return getDateInTimeZone();
}

function getCacheKey(userId, semId) {
  return `xmum_events_${userId}_${semId}`;
}
function loadCache(userId, semId) {
  try {
    const raw = localStorage.getItem(getCacheKey(userId, semId));
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveCache(userId, semId, data) {
  try {
    localStorage.setItem(getCacheKey(userId, semId), JSON.stringify(data));
    localStorage.setItem(`${getCacheKey(userId, semId)}_ts`, Date.now().toString());
  } catch { /* Cache storage is best effort. */ }
}

/**
 * Returns urgency level for a set of events on a given cell date:
 *   1  → at least one event is due in exactly 1 effective day (orange)
 *   3  → at least one event is due in 2–3 effective days (green)
 *   0  → no urgency
 */
function getCellUrgency(dayEvents, today) {
  let level = 0;
  for (const ev of dayEvents) {
    if (ev.done) continue;
    const effectiveDiff = getDaysUntil(getEffectiveDate(ev), today);
    if (effectiveDiff === 1) return 1;           // most urgent — stop immediately
    if (effectiveDiff >= 2 && effectiveDiff <= 3) level = 3;
  }
  return level;
}

export default function App() {
  const [today, setToday] = useState(getTodayMalaysia);
  const [user, setUser] = useState(undefined);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState(() => {
    return localStorage.getItem("xmum_remember") === "true"
      ? localStorage.getItem("xmum_saved_email") || ""
      : "";
  });
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [rememberMe, setRememberMe] = useState(() => localStorage.getItem("xmum_remember") === "true");
  const [resetMode, setResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resetStatus, setResetStatus] = useState("");

  const [semId, setSemId]         = useState(() => localStorage.getItem("xmum_semId") || "2026-Apr");
  const [startDay, setStartDay]   = useState(() => localStorage.getItem("xmum_startDay") || "Mon");
  const [dateStyle, setDateStyle] = useState(() => localStorage.getItem("xmum_dateStyle") || "Apr10");
  const [lang, setLang]           = useState(() => localStorage.getItem("xmum_lang") || "zh");
  const [events, setEvents]       = useState([]);

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [showForm, setShowForm]   = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ type: "asm", course: "", title: "", location: "", time: "23:59" });
  const [transferring, setTransferring] = useState(null);
  const [transferForm, setTransferForm] = useState({ dayIndex: 0, location: "", time: "23:59" });
  const [showShare, setShowShare] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [showSubjects, setShowSubjects] = useState(false);
  const [newCourseLabel, setNewCourseLabel] = useState("");
  const [newCourseColor, setNewCourseColor] = useState(COURSE_COLORS[0]);
  const [newCustomLabel, setNewCustomLabel] = useState("");
  const [newCustomColor, setNewCustomColor] = useState(CUSTOM_SUBJECT_COLORS[0]);
  const [shareEmail, setShareEmail] = useState("");
  const [shareRange, setShareRange] = useState("sem");
  const [shareDateRanges, setShareDateRanges] = useState([{ from: "", to: "" }]);
  const [shareSelectedTypes, setShareSelectedTypes] = useState([]);
  const [shareSelectedCourses, setShareSelectedCourses] = useState([]);
  const [shareStatus, setShareStatus] = useState("");
  const [shareNote, setShareNote] = useState("");
  const [showInbox, setShowInbox] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTimetable, setShowTimetable] = useState(false);
  const [calendarYear, setCalendarYear] = useState(() => (new Date().getFullYear() >= 2027 ? "2027" : "2026"));
  const [calendarZoom, setCalendarZoom] = useState(false);
  const [inboxItems, setInboxItems] = useState([]);
  const [plannerTasks, setPlannerTasks] = useState([]);
  const [plannerLoadedUserId, setPlannerLoadedUserId] = useState(null);
  const [plannerError, setPlannerError] = useState("");
  const [page, setPage] = useState(() => localStorage.getItem("xmum_page") === "tasks" ? "tasks" : "ddl");
  const [ddlView, setDdlView] = useState(() => {
    const saved = localStorage.getItem("xmum_ddlView");
    if (saved === "list" || saved === "grid") return saved;
    return window.matchMedia?.("(max-width: 900px)").matches ? "list" : "grid";
  });
  const [listDays, setListDays] = useState(14);
  const [rangeEvents, setRangeEvents] = useState([]);
  const [tasksDate, setTasksDate] = useState(null);
  const [toast, setToast] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const calendarWrapRef = useRef(null);
  const toastTimer = useRef(null);
  function cheer(kind) {
    const zh = ["搞定一个 ✓", "又少一件事", "漂亮，继续", "完成 ✓ 给自己点个赞"];
    const en = ["Done ✓", "One less thing", "Nice, keep going", "Done ✓ well played"];
    const pool = lang === "zh" ? zh : en;
    setToast({ id: Date.now(), kind, text: pool[Math.floor(Math.random() * pool.length)] });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }
  const [showSettings, setShowSettings] = useState(false);
  const [showCleared, setShowCleared] = useState(false);

  const T = LANG[lang];
  const plannerLoading = Boolean(user && plannerLoadedUserId !== user.id);
  const rangeStartDate = addDays(today, -60);
  const rangeEndDate = addDays(today, listDays - 1);
  // One day past the last day shown, for deadlines after that midnight. At least 17 days, so the tasks page
  // (last selectable chip = day 13, looking 3 days ahead) is covered too.
  const fetchEndDate = addDays(today, Math.max(listDays, 17));
  // Semester events win over range rows with the same id (they are the ones being edited).
  const allEvents = (() => {
    const ids = new Set(events.map(event => event.id));
    return [...events, ...rangeEvents.filter(event => !ids.has(event.id))];
  })();
  const todayTaskCount = plannerTasks.filter(task => task.task_date === today && !task.is_completed).length;
  const plannerCountsByDate = plannerTasks.filter(task => task.task_date).reduce((counts, task) => {
    const count = counts[task.task_date] || (counts[task.task_date] = { completed: 0, total: 0 });
    count.total += 1;
    if (task.is_completed) count.completed += 1;
    return counts;
  }, {});

  useEffect(() => {
    const updateToday = () => setToday(getTodayMalaysia());
    const timer = window.setInterval(updateToday, 60_000);
    window.addEventListener("focus", updateToday);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", updateToday);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("xmum_semId", semId);
  }, [semId]);
  useEffect(() => { localStorage.setItem("xmum_page", page); }, [page]);
  useEffect(() => { localStorage.setItem("xmum_ddlView", ddlView); }, [ddlView]);
  // Open the semester grid at the current week instead of Week 1.
  useEffect(() => {
    if (page !== "ddl" || ddlView !== "grid") return;
    const frame = requestAnimationFrame(() => {
      const wrap = calendarWrapRef.current;
      const target = wrap?.querySelector("td[data-today]") || wrap?.querySelector("tr.is-current-week");
      if (target) target.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [page, ddlView, semId, user]);
  useEffect(() => { localStorage.setItem("xmum_startDay", startDay); }, [startDay]);
  useEffect(() => { localStorage.setItem("xmum_dateStyle", dateStyle); }, [dateStyle]);
  useEffect(() => { localStorage.setItem("xmum_lang", lang); }, [lang]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_OUT" || event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        setEvents([]);
      }
      setPlannerTasks([]);
      setPlannerError("");
      setPlannerLoadedUserId(null);
      if (event === "PASSWORD_RECOVERY") {
        setResetMode(true);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!user) return () => { cancelled = true; };
    fetchDailyPlannerTasks(user.id).then(({ data, error }) => {
      if (cancelled) return;
      setPlannerLoadedUserId(user.id);
      if (error) {
        console.error("Failed to fetch daily planner tasks:", error);
        setPlannerError(error.message || "Failed to load planner tasks");
      } else {
        setPlannerTasks(data || []);
        setPlannerError("");
      }
    });
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    if (!user) return () => { cancelled = true; };
    // Upcoming deadlines (plus the last 60 days for overdue items), independent of the selected semester.
    supabase.from("events")
      .select("id,date,type,course,title,location,time,done")
      .eq("user_id", user.id)
      .gte("date", rangeStartDate)
      .lte("date", fetchEndDate)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.error("Failed to fetch upcoming events:", error);
          return;
        }
        setRangeEvents(data || []);
      });
    return () => { cancelled = true; };
  }, [user, rangeStartDate, fetchEndDate]);

  useEffect(() => {
    if (!user) return;
    const sem_ = SEMESTERS.find(s => s.id === semId) || SEMESTERS[0];
    const semEnd = addDays(sem_.start, sem_.totalWeeks * 7);

    // 先读缓存，立即显示
    const cached = loadCache(user.id, semId);
    if (cached) setEvents(cached);

    // Always fetch Supabase after showing cache.
    // Cache is only used for instant display, not as the source of truth.
    supabase.from("events")
      .select("id,date,type,course,title,location,time,done")
      .eq("user_id", user.id)
      // The end date must stay inside the and(): "WEEK:..." sorts after any date, so a separate .lte() drops those rows.
      .or(`and(date.gte.${sem_.start},date.lte.${semEnd}),date.like.WEEK:${semId}:%`)
      .then(({ data }) => {
        const filtered = (data || []).filter(e =>
          e.date.startsWith(`WEEK:${semId}:`) ||
          (e.date >= sem_.start && e.date <= semEnd)
        );
        setEvents(filtered);
        saveCache(user.id, semId, filtered);
      });
  }, [user, semId]);

  function setPlannerOperationError(error) {
    console.error("Daily planner operation failed:", error);
    setPlannerError(error?.message || "Planner update failed");
  }

  async function createPlannerTask({ task_date, period, title, start_time = null, event_id = null }) {
    if (!user || !title?.trim()) return false;
    setPlannerError("");
    const sectionTasks = plannerTasks.filter(task => task.task_date === task_date && task.period === period);
    const { data, error } = await createDailyPlannerTask(user.id, {
      task_date,
      period,
      title: title.trim(),
      start_time,
      event_id,
      is_completed: false,
      sort_order: sectionTasks.reduce((max, task) => Math.max(max, task.sort_order ?? -1), -1) + 1,
    });
    if (error) { setPlannerOperationError(error); return false; }
    setPlannerTasks(current => [...current, data]);
    return true;
  }

  async function updatePlannerTask(task, changes) {
    if (!user || !task?.id) return false;
    setPlannerError("");
    const { data, error } = await updateDailyPlannerTask(user.id, task.id, changes);
    if (error) { setPlannerOperationError(error); return false; }
    setPlannerTasks(current => current.map(item => item.id === task.id ? data : item));
    return true;
  }

  async function togglePlannerTask(task) {
    if (!task.is_completed) cheer("task");
    return updatePlannerTask(task, { is_completed: !task.is_completed });
  }

  async function removePlannerTask(task) {
    if (!user) return false;
    setPlannerError("");
    const { error } = await deleteDailyPlannerTask(user.id, task.id);
    if (error) { setPlannerOperationError(error); return false; }
    setPlannerTasks(current => current.filter(item => item.id !== task.id));
    return true;
  }

  // `ordered` is one section in display order; moves the task at `index` by `direction` and renumbers the section.
  async function reorderPlannerTasks(ordered, index, direction) {
    if (!user) return;
    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    const next = [...ordered];
    [next[index], next[target]] = [next[target], next[index]];
    const updates = next
      .map((task, position) => ({ id: task.id, sort_order: position }))
      .filter(update => ordered.find(task => task.id === update.id).sort_order !== update.sort_order);
    if (!updates.length) return;
    setPlannerError("");
    const { error } = await updateDailyPlannerTaskOrder(user.id, updates);
    if (error) {
      setPlannerOperationError(error);
      const { data } = await fetchDailyPlannerTasks(user.id);
      if (data) setPlannerTasks(data);
      return;
    }
    const orderById = new Map(updates.map(update => [update.id, update.sort_order]));
    setPlannerTasks(current => current.map(task => orderById.has(task.id) ? { ...task, sort_order: orderById.get(task.id) } : task));
  }


  async function handleAuth() {
    setAuthError("");

    const domEmail = document.getElementById("auth-email-input")?.value || "";
    const email = (authEmail || domEmail).trim();
    const password = authPassword;

    if (!email) {
      setAuthError(lang === "zh" ? "请先填写邮箱" : "Please enter your email first");
      return;
    }

    if (!password) {
      setAuthError(lang === "zh" ? "请先填写密码" : "Please enter your password first");
      return;
    }

    try {
      const fn = authMode === "register"
        ? supabase.auth.signUp
        : supabase.auth.signInWithPassword;

      const { error } = await fn.call(supabase.auth, {
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (rememberMe) {
        localStorage.setItem("xmum_remember", "true");
        localStorage.setItem("xmum_saved_email", email);
        setAuthEmail(email);
      } else {
        localStorage.removeItem("xmum_remember");
        localStorage.removeItem("xmum_saved_email");
      }
    } catch (e) {
      setAuthError(e.message);
    }
  }

  function updateEventsAndCache(nextEvents) {
    setEvents(nextEvents);

    if (user) {
      saveCache(user.id, semId, nextEvents);
    }
  }

  async function addEvent() {
    if (!form.title.trim() || !form.course.trim() || !user) return;

    const cleanForm = {
      ...form,
      course: form.course.trim(),
      title: form.title.trim(),
      location: form.location.trim(),
    };

    let updated;

    if (editingId) {
      const { error } = await supabase
        .from("events")
        .update(cleanForm)
        .eq("id", editingId);

      if (error) {
        console.error(error);
        return;
      }

      updated = events.map(e =>
        e.id === editingId ? { ...e, ...cleanForm } : e
      );
      setRangeEvents(current => current.map(e => e.id === editingId ? { ...e, ...cleanForm } : e));

      setEditingId(null);
    } else {
      const newEvent = {
        user_id: user.id,
        ...cleanForm,
        date: cleanForm.date || selectedDate,
        done: false,
      };

      const { data, error } = await supabase
        .from("events")
        .insert(newEvent)
        .select("id,date,type,course,title,location,time,done")
        .single();

      if (error) {
        console.error(error);
        return;
      }

      updated = data ? [...events, data] : events;
      if (data) setRangeEvents(current => [...current, data]);
    }

    updateEventsAndCache(updated);
    setForm({ type: "asm", course: "", title: "", location: "", time: "23:59", date: "" });
    setShowForm(false);
  }

  async function toggleDone(id, currentDone) {
    if (!currentDone) cheer("ddl");
    const { error } = await supabase
      .from("events")
      .update({ done: !currentDone })
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    const updated = events.map(e =>
      e.id === id ? { ...e, done: !currentDone } : e
    );
    setRangeEvents(current => current.map(e => e.id === id ? { ...e, done: !currentDone } : e));

    updateEventsAndCache(updated);
  }

  async function deleteEvent(id) {
    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    const updated = events.filter(e => e.id !== id);
    setRangeEvents(current => current.filter(e => e.id !== id));
    updateEventsAndCache(updated);
  }

  useEffect(() => {
    if (!user) return;
    supabase.from("shared_events")
      .select("*")
      .eq("to_user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setInboxItems(data || []));
  }, [user]);

  function getSharedSubjectData(ev) {
    const subject = getSubjectInfo(ev.course);

    if (!subject) {
      return {
        subject_kind: null,
        subject_label: null,
        subject_color: null,
      };
    }

    return {
      subject_kind: subject.kind,
      subject_label: subject.label,
      subject_color: subject.color,
    };
  }

  async function importSharedSubjects(sharedEvents) {
    if (!user) return;

    const incoming = sanitizeSubjects(
      (sharedEvents || [])
        .filter(e => e.subject_kind && e.subject_label && e.subject_color)
        .map(e => ({
          kind: e.subject_kind,
          label: e.subject_label,
          color: e.subject_color,
        }))
    );

    if (incoming.length === 0) return;

    const remoteSubjects = await fetchSemesterSubjects(user.id, semId);
    const existingKeys = new Set(remoteSubjects.map(item => getSubjectKey(item.label)));
    const counts = {
      course: remoteSubjects.filter(item => item.kind === "course").length,
      custom: remoteSubjects.filter(item => item.kind === "custom").length,
    };
    const toInsert = [];

    incoming.forEach(item => {
      const key = getSubjectKey(item.label);
      const limit = item.kind === "custom" ? CUSTOM_SUBJECT_LIMIT : COURSE_SUBJECT_LIMIT;

      if (existingKeys.has(key)) return;
      if (counts[item.kind] >= limit) return;

      existingKeys.add(key);
      counts[item.kind] += 1;
      toInsert.push(item);
    });

    if (toInsert.length === 0) {
      setCleanSubjects(remoteSubjects);
      return;
    }

    const inserted = await insertSemesterSubjects(user.id, semId, toInsert);
    setCleanSubjects([...remoteSubjects, ...inserted]);
  }

  async function shareEvents() {
    setShareStatus("loading");

    if (shareEmail.trim().toLowerCase() === user.email.toLowerCase()) {
      setShareStatus("self");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", shareEmail.trim())
      .single();

    if (!profile) {
      setShareStatus("notfound");
      return;
    }

    let toShare = events.filter(e => !e.date.startsWith("WEEK:"));

    if (shareRange === "sem") {
      const sem_ = SEMESTERS.find(s => s.id === semId);
      toShare = toShare.filter(e => e.date >= sem_.start);
    } else if (shareRange === "week") {
      const validRanges = shareDateRanges.filter(r => r.from && r.to && r.from <= r.to);

      if (validRanges.length > 0) {
        toShare = toShare.filter(e => validRanges.some(r => e.date >= r.from && e.date <= r.to));
      }
    }

    if (shareSelectedTypes.length > 0) {
      toShare = toShare.filter(e => shareSelectedTypes.includes(e.type));
    }

    if (shareSelectedCourses.length > 0) {
      toShare = toShare.filter(e => shareSelectedCourses.includes(e.course?.trim().toLowerCase()));
    }

    if (toShare.length === 0) {
      setShareStatus("error");
      return;
    }

    const { error } = await supabase.from("shared_events").insert({
      from_user_id: user.id,
      to_user_id: profile.id,
      from_email: user.email,
      note: shareNote.trim(),
      events_data: toShare.map(e => ({
        date: e.date,
        type: e.type,
        course: e.course,
        title: e.title,
        location: e.location,
        time: e.time,
        ...getSharedSubjectData(e),
      })),
    });

    setShareStatus(error ? "error" : "success");
  }

  async function acceptShare(item) {
    await importSharedSubjects(item.events_data || []);

    const copies = item.events_data.map(e => ({
      user_id: user.id,
      date: e.date,
      type: e.type,
      course: e.course,
      title: e.title,
      location: e.location,
      time: e.time,
      done: false,
      shared_from: item.from_user_id,
    }));

    await supabase.from("events")
      .delete()
      .eq("user_id", user.id)
      .eq("shared_from", item.from_user_id);

    const { error } = await supabase.from("events").insert(copies);

    if (!error) {
      await supabase.from("shared_events").update({ status: "accepted" }).eq("id", item.id);
      setInboxItems(prev => prev.map(i => i.id === item.id ? { ...i, status: "accepted" } : i));
      supabase.from("events").select("*").eq("user_id", user.id)
        .then(({ data }) => setEvents(data || []));
    }
  }

  async function rejectShare(item) {
    await supabase.from("shared_events").update({ status: "rejected" }).eq("id", item.id);
    setInboxItems(prev => prev.map(i => i.id === item.id ? { ...i, status: "rejected" } : i));
  }

  const PRESET_COLORS = [
    "#8b5cf6","#ec4899","#14b8a6","#f59e0b",
    "#6366f1","#84cc16","#f43f5e","#0ea5e9"
  ];

  useEffect(() => {
    let cancelled = false;

    async function loadSubjects() {
      if (!user) {
        setSubjects([]);
        return;
      }

      const remoteSubjects = await fetchSemesterSubjects(user.id, semId);

      if (cancelled) return;

      // Source of truth: Supabase only.
      // Do not migrate from localStorage and do not seed from existing events.
      // A new semester should start with an empty Course / Custom list.
      setSubjects(remoteSubjects);
    }

    loadSubjects();

    return () => {
      cancelled = true;
    };
  }, [user, semId]);

  function setCleanSubjects(nextSubjects) {
    const cleaned = sanitizeSubjects(nextSubjects);
    setSubjects(cleaned);
    return cleaned;
  }

  async function addSubject(kind) {
    const isCustom = kind === "custom";
    const label = normalizeSubjectLabel(isCustom ? newCustomLabel : newCourseLabel);
    const color = isCustom ? newCustomColor : newCourseColor;
    const limit = isCustom ? CUSTOM_SUBJECT_LIMIT : COURSE_SUBJECT_LIMIT;

    if (!label || !user) return;

    const current = sanitizeSubjects(subjects);
    const key = getSubjectKey(label);
    const sameKindCount = current.filter(item => item.kind === kind).length;
    const exists = current.some(item => getSubjectKey(item.label) === key);

    if (sameKindCount >= limit || exists) return;

    const inserted = await insertSemesterSubject(user.id, semId, {
      kind,
      label,
      color,
    });

    if (!inserted) return;

    setCleanSubjects([...current, inserted]);

    if (isCustom) {
      setNewCustomLabel("");
    } else {
      setNewCourseLabel("");
    }
  }

  // Inline creation from the event form; picks the next palette color.
  async function createSubjectInline(label, kind) {
    if (!user) return null;
    const clean = normalizeSubjectLabel(label);
    if (!clean) return null;
    const current = sanitizeSubjects(subjects);
    const palette = kind === "custom" ? CUSTOM_SUBJECT_COLORS : COURSE_COLORS;
    const used = current.filter(item => item.kind === kind).map(item => item.color);
    const color = palette.find(c => !used.includes(c)) || palette[used.length % palette.length];
    const inserted = await insertSemesterSubject(user.id, semId, { kind, label: clean, color });
    if (!inserted) return null;
    setCleanSubjects([...current, inserted]);
    return inserted;
  }

  async function importParsed({ events: newEvents, tasks: newTasks, subjects: newSubjects, updates = [], deletes = [] }) {
    let failed = 0;
    let updated = 0;
    let deleted = 0;
    let nextEvents = events;
    for (const change of updates) {
      const { error } = await supabase.from("events").update(change.set).eq("id", change.id);
      if (error) { console.error(error); failed += 1; continue; }
      updated += 1;
      nextEvents = nextEvents.map(ev => ev.id === change.id ? { ...ev, ...change.set } : ev);
      setRangeEvents(current => current.map(ev => ev.id === change.id ? { ...ev, ...change.set } : ev));
    }
    if (deletes.length) {
      const ids = deletes.map(d => d.id);
      const { error } = await supabase.from("events").delete().in("id", ids);
      if (error) { console.error(error); failed += ids.length; }
      else {
        deleted = ids.length;
        nextEvents = nextEvents.filter(ev => !ids.includes(ev.id));
        setRangeEvents(current => current.filter(ev => !ids.includes(ev.id)));
      }
    }
    // events that were only in the range cache still need moving into the main list when edited
    if (updated || deleted) updateEventsAndCache(nextEvents);
    if (newSubjects.length) {
      const current = sanitizeSubjects(subjects);
      const withColors = newSubjects.map((item, i) => {
        const palette = item.kind === "custom" ? CUSTOM_SUBJECT_COLORS : COURSE_COLORS;
        const used = current.filter(s => s.kind === item.kind).map(s => s.color);
        const free = palette.filter(c => !used.includes(c));
        return { ...item, color: free[i] || palette[(used.length + i) % palette.length] };
      });
      const inserted = await insertSemesterSubjects(user.id, semId, withColors);
      if (inserted.length) setCleanSubjects([...current, ...inserted]);
    }
    let addedEvents = 0;
    if (newEvents.length) {
      const { data, error } = await supabase.from("events")
        .insert(newEvents.map(ev => ({ ...ev, user_id: user.id })))
        .select("id,date,type,course,title,location,time,done");
      if (error) { console.error(error); failed += newEvents.length; }
      else {
        addedEvents = data.length;
        updateEventsAndCache([...nextEvents, ...data]);
        setRangeEvents(current => [...current, ...data.filter(ev => !ev.date.startsWith("WEEK:"))]);
      }
    }
    let addedTasks = 0;
    if (newTasks.length) {
      const { data, error } = await supabase.from("daily_planner_tasks")
        .insert(newTasks.map((task, i) => ({ ...task, user_id: user.id, is_completed: false, sort_order: 100 + i })))
        .select("id,user_id,task_date,period,title,is_completed,sort_order,start_time,event_id,created_at,updated_at");
      if (error) { console.error(error); failed += newTasks.length; }
      else { addedTasks = data.length; setPlannerTasks(current => [...current, ...data]); }
    }
    return { events: addedEvents, tasks: addedTasks, updated, deleted, failed };
  }

  async function deleteSubject(id) {
    const deleted = subjects.find(item => item.id === id);

    if (!deleted) return;

    const ok = await deleteSemesterSubject(id);

    if (!ok) return;

    const nextSubjects = setCleanSubjects(
      subjects.filter(item => item.id !== id)
    );

    if (
      form.course &&
      getSubjectKey(form.course) === getSubjectKey(deleted.label) &&
      !nextSubjects.some(item => getSubjectKey(item.label) === getSubjectKey(form.course))
    ) {
      setForm(f => ({ ...f, course: "" }));
    }
  }

  async function updateSubjectColor(id, color) {
    const updated = await updateSemesterSubjectColor(id, color);

    if (!updated) return;

    setCleanSubjects(
      subjects.map(item =>
        item.id === id ? updated : item
      )
    );
  }

  async function setSubjectCleared(id, cleared) {
    const clearedAt = cleared ? new Date().toISOString() : null;
    const result = await saveSubjectCleared(id, clearedAt);
    if (result === "ok") {
      setSubjects(current => current.map(item => item.id === id ? { ...item, cleared_at: clearedAt } : item));
    }
    return result;
  }

  function getSubjectInfo(label) {
    const key = getSubjectKey(label);
    return subjects.find(item => getSubjectKey(item.label) === key) || null;
  }

  function getVisualColor(ev) {
    return getSubjectInfo(ev?.course)?.color || getTypeInfo(ev?.type).color;
  }

  function getSubjectClass(label) {
    return getSubjectInfo(label)?.kind === "custom" ? "custom-subject" : "course-subject";
  }

  function handleSubjectSelect(value) {
    setForm(f => {
      const match = events.find(ev =>
        ev.type === f.type &&
        getSubjectKey(ev.course) === getSubjectKey(value) &&
        ev.id !== editingId
      );

      return {
        ...f,
        course: value,
        location: match ? match.location : f.location,
        time: match ? match.time : f.time,
      };
    });
  }

  const sem = SEMESTERS.find(s => s.id === semId) || SEMESTERS[0];
  const courseProgress = getCourseProgress(subjects, events);
  const clearedCount = courseProgress.filter(course => course.clearedAt).length;
  const dayLabels  = startDay === "Mon" ? DAYS_MON : DAYS_SUN;
  const weekendCols = startDay === "Mon" ? WEEKENDS_MON : WEEKENDS_SUN;

  function getWeekDates(wi) {
    const base = wi * 7;
    return Array.from({ length: 7 }, (_, i) => addDays(sem.start, base + i));
  }

  const calendarRowCount = getAlignedWeekRowCount(sem.start, sem.totalWeeks, startDay);

  const rows = [];
  const semesterLastDate = addDays(sem.start, sem.totalWeeks * 7 - 1);
  let normalCount = 0;
  for (let wi = 0; wi < calendarRowCount; wi++) {
    const dates = getAlignedWeekDates(sem.start, startDay, wi);
    const hasAcademicWeek = wi < sem.totalWeeks;
    const academicDates = hasAcademicWeek ? getWeekDates(wi) : [];
    const wed = academicDates.find(d => new Date(d + "T00:00:00").getDay() === 3) || academicDates[2];
    const rowType = hasAcademicWeek ? getCellType(wed, sem.specialRanges) : "normal";
    let label, labelClass;
    if (!hasAcademicWeek) { label = ""; labelClass = ""; }
    else if (rowType === "revision") { label = "REV"; labelClass = "rev"; }
    else if (rowType === "exam") { label = "EXAM"; labelClass = "exam"; }
    else { normalCount++; label = `Week ${normalCount}`; labelClass = ""; }
    rows.push({ dates, label, labelClass, rowType, weekIndex: hasAcademicWeek ? wi : null });
  }

  const currentWeekLabel = (rows.find(row => row.weekIndex !== null && row.dates.includes(today)) || {}).label || "";

  function getWeekEventKey(sid, weekLabel) { return `WEEK:${sid}:${weekLabel}`; }
  function getEventsForWeek(weekLabel) { return events.filter(e => e.date === getWeekEventKey(semId, weekLabel)); }
  // Same-day deadlines in time order; ones without a time go last. Re-sorts on every edit since it runs at render.
  function getEventsForDate(d) {
    return events.filter(e => e.date === d)
      .sort((a, b) => (a.time ? 0 : 1) - (b.time ? 0 : 1) || (a.time || "").localeCompare(b.time || ""));
  }
  function getAllTypes() { return EVENT_TYPES; }
  function getTypeInfo(tid) { return getAllTypes().find(t => t.id === tid) || EVENT_TYPES[EVENT_TYPES.length - 1]; }
  function getTypesForDate(date) {
    const tp = getCellType(date, sem.specialRanges);
    const all = getAllTypes();
    if (tp === "exam") return all;
    return all.filter(e => e.id !== "exam");
  }

  useEffect(() => {
    if (!user || events.length === 0) return;
    if (!("Notification" in window)) return;
    Notification.requestPermission().then(perm => {
      if (perm !== "granted") return;
      const soon = events.filter(e => {
        if (e.done || !e.date || e.date.startsWith("WEEK:")) return false;
        const effectiveDiff = getDisplayDays(e, today);
        return effectiveDiff === 1 || effectiveDiff === 3;
      });
      soon.forEach(e => {
        const effectiveDiff = getDisplayDays(e, today);
        new Notification(T.upcoming(effectiveDiff, e.title));
      });
    });
  // Intentionally notify only on sign-in/day changes to avoid repeating all alerts on every event edit.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, today]);

  // Week-level (date TBD) items for weeks that overlap the list range.
  const weekPending = rows
    .filter(row => row.label && row.weekIndex !== null)
    .filter(row => {
      const dates = getWeekDates(row.weekIndex);
      return dates[6] >= today && dates[0] <= rangeEndDate;
    })
    .map(row => ({ label: row.label, events: getEventsForWeek(row.label).filter(ev => !ev.done) }))
    .filter(group => group.events.length > 0);

  function openDate(date) {
    const rows_ = rangeEvents.filter(event => event.date === date);
    setEvents(current => {
      const ids = new Set(current.map(event => event.id));
      return [...current, ...rows_.filter(event => !ids.has(event.id))];
    });
    setSelectedDate(date);
    setSelectedWeek(null);
    setShowForm(false);
    setTransferring(null);
  }

  function openWeek(label) {
    const row = rows.find(item => item.label === label);
    if (!row) return;
    setSelectedWeek({ ...row, dates: getWeekDates(row.weekIndex) });
    setSelectedDate(null);
    setShowForm(false);
    setTransferring(null);
  }

  function primaryAdd() {
    if (page === "ddl") { openAddForToday(); return; }
    const input = document.getElementById("task-add-input");
    if (input) { input.scrollIntoView({ block: "center", behavior: "smooth" }); input.focus({ preventScroll: true }); }
  }

  function openAddForToday() {
    openDate(today);
    setEditingId(null);
    setForm({ type: "asm", course: "", title: "", location: "", time: "23:59" });
    setShowForm(true);
  }

  const selEvents = selectedDate ? getEventsForDate(selectedDate) : [];
  // From allEvents: the next day may be outside the selected semester.
  const nightEvents = selectedDate ? getNightEvents(allEvents, selectedDate) : [];
  const isHoliday = selectedDate ? sem.holidays.includes(selectedDate) : false;
  const panelOpen = !!selectedDate;

  // ── 加载中 ──
  if (user === undefined) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",color:"#888"}}>
      {T.loading}
    </div>
  );

  // ── 未登录 ──
  if (resetMode) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#f5f4f0"}}>
      <div style={{background:"white",padding:"40px",borderRadius:"12px",width:"360px",boxShadow:"0 4px 20px rgba(0,0,0,0.08)"}}>
        <h2 style={{fontSize:"18px",marginBottom:"8px"}}>
          {lang === "zh" ? "🔑 设置新密码" : "🔑 Set New Password"}
        </h2>
        <p style={{fontSize:"12px",color:"#aaa",marginBottom:"20px"}}>
          {lang === "zh" ? "请输入你的新密码（至少 6 位）" : "Enter your new password (min. 6 chars)"}
        </p>
        <input type="password"
          placeholder={lang === "zh" ? "新密码" : "New password"}
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          style={{width:"100%",padding:"10px 12px",borderRadius:"8px",border:"1px solid #ddd",marginBottom:"14px",fontSize:"14px"}} />
        {resetStatus && (
          <p style={{fontSize:"12px",marginBottom:"12px",color: resetStatus.startsWith("✓") ? "#16a34a" : "#e53e3e"}}>
            {resetStatus}
          </p>
        )}
        <button onClick={async () => {
          if (newPassword.length < 6) {
            setResetStatus(lang === "zh" ? "密码至少 6 位" : "Min. 6 characters");
            return;
          }
          const { error } = await supabase.auth.updateUser({ password: newPassword });
          if (error) {
            setResetStatus(lang === "zh" ? "设置失败，请重试" : "Failed, please try again");
          } else {
            setResetStatus(lang === "zh" ? "✓ 密码已更新，正在跳转…" : "✓ Password updated, redirecting…");
            setTimeout(() => setResetMode(false), 1500);
          }
        }} style={{width:"100%",padding:"11px",background:"#2563eb",color:"white",border:"none",borderRadius:"8px",fontSize:"14px",fontWeight:"600",cursor:"pointer"}}>
          {lang === "zh" ? "确认设置" : "Confirm"}
        </button>
      </div>
    </div>
  );

  if (!user) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#f5f4f0"}}>
      <div style={{background:"white",padding:"40px",borderRadius:"12px",width:"360px",boxShadow:"0 4px 20px rgba(0,0,0,0.08)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
          <h2 style={{fontSize:"20px"}}>📅 XMUM</h2>
          <button onClick={() => setLang(l => l === "zh" ? "en" : "zh")}
            style={{background:"none",border:"1px solid #ddd",borderRadius:"6px",padding:"4px 10px",fontSize:"13px",cursor:"pointer",fontWeight:600}}>
            {lang === "zh" ? "EN" : "中"}
          </button>
        </div>
        <p style={{color:"#888",fontSize:"13px",marginBottom:"24px"}}>
          {authMode === "login" ? T.login : T.register}
        </p>
        <input
          id="auth-email-input"
          type="email"
          placeholder={T.email}
          value={authEmail}
          onChange={e => {
            const value = e.target.value;
            setAuthEmail(value);

            if (rememberMe) {
              if (value.trim()) {
                localStorage.setItem("xmum_saved_email", value.trim());
              } else {
                localStorage.removeItem("xmum_saved_email");
              }
            }
          }}
          autoComplete="off"
          style={{width:"100%",padding:"10px 12px",borderRadius:"8px",border:"1px solid #ddd",marginBottom:"6px",fontSize:"14px"}}
        />
        <p style={{fontSize:"11px",color:"#aaa",marginBottom:"10px",lineHeight:"1.5"}}>
          {lang === "zh"
            ? "邮箱无需验证，建议使用学校邮箱（@xmu.edu.my）"
            : "No email verification required. School email (@xmu.edu.my) recommended."}
        </p>
        <input type="password" placeholder={T.password} value={authPassword}
          onChange={e => setAuthPassword(e.target.value)}
          style={{width:"100%",padding:"10px 12px",borderRadius:"8px",border:"1px solid #ddd",marginBottom:"6px",fontSize:"14px"}} />
        <p style={{fontSize:"11px",color:"#f59e0b",marginBottom:"14px",lineHeight:"1.5"}}>
          {lang === "zh"
            ? "⚠️ 请牢记密码，找回需通过注册邮箱"
            : "⚠️ Remember your password — recovery is via your registered email."}
        </p>
        <label style={{display:"flex",alignItems:"center",gap:"8px",fontSize:"13px",color:"#555",marginBottom:"14px",cursor:"pointer",userSelect:"none"}}>
          <input type="checkbox" checked={rememberMe}
            onChange={e => {
              const checked = e.target.checked;
              setRememberMe(checked);
              localStorage.setItem("xmum_remember", checked ? "true" : "false");

              if (!checked) {
                localStorage.removeItem("xmum_saved_email");
                setAuthEmail("");
              } else if (authEmail.trim()) {
                localStorage.setItem("xmum_saved_email", authEmail.trim());
              }
            }}
            style={{width:"15px",height:"15px",cursor:"pointer",accentColor:"#2563eb"}} />
          {lang === "zh" ? "记住我，下次自动登录" : "Remember me — skip login next time"}
        </label>
        {authError && <p style={{color:"#e53e3e",fontSize:"12px",marginBottom:"12px"}}>{authError}</p>}
        <button onClick={handleAuth}
          style={{width:"100%",padding:"11px",background:"#2563eb",color:"white",border:"none",borderRadius:"8px",fontSize:"14px",fontWeight:"600",cursor:"pointer",marginBottom:"12px"}}>
          {authMode === "login" ? T.signIn : T.createAccount}
        </button>
        {authMode === "login" && (
          <p style={{textAlign:"center",fontSize:"12px",marginBottom:"10px"}}>
            <span onClick={async () => {
              if (!authEmail) { setAuthError(lang === "zh" ? "请先填写邮箱" : "Please enter your email first"); return; }
              const { error } = await supabase.auth.resetPasswordForEmail(authEmail);
              setAuthError(error ? (lang === "zh" ? "发送失败，请检查邮箱" : "Failed, check your email") : (lang === "zh" ? "✓ 重置邮件已发送，请查收" : "✓ Reset email sent, check your inbox"));
            }} style={{color:"#2563eb",cursor:"pointer"}}>
              {lang === "zh" ? "忘记密码？" : "Forgot password?"}
            </span>
          </p>
        )}
        <p style={{textAlign:"center",fontSize:"13px",color:"#888"}}>
          {authMode === "login" ? T.noAccount : T.hasAccount}
          <span onClick={() => { setAuthMode(m => m === "login" ? "register" : "login"); setAuthError(""); }}
            style={{color:"#2563eb",cursor:"pointer",fontWeight:"500"}}>
            {authMode === "login" ? T.toRegister : T.toLogin}
          </span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="app">
      {/* HEADER */}
      <header className="app-header">
        <div className="app-brand">
          <span className="logo-mark" aria-hidden="true">X</span>
          <div>
            <small>{currentWeekLabel || sem.label}{lang === "zh" ? ` · ${Number(today.slice(5, 7))}月${Number(today.slice(8))}日` : ` · ${today.slice(5).replace("-", "/")}`}</small>
            <strong>{page === "ddl" ? (lang === "zh" ? "DDL 总览" : "Deadlines") : (lang === "zh" ? "每日任务" : "Daily tasks")}</strong>
          </div>
        </div>
        <nav className="app-tabs app-tabs-top" aria-label={lang === "zh" ? "页面" : "Pages"}>
          <button className={page === "ddl" ? "is-active" : ""} onClick={() => setPage("ddl")}>
            <Icon name="flag" size={16} />{lang === "zh" ? "DDL 总览" : "Deadlines"}
          </button>
          <button className={page === "tasks" ? "is-active" : ""} onClick={() => setPage("tasks")}>
            <Icon name="check" size={16} />{lang === "zh" ? "每日任务" : "Daily tasks"}
            {todayTaskCount > 0 && <span className="tab-badge">{todayTaskCount}</span>}
          </button>
        </nav>
        <div className="app-header-actions">
          <button className="btn btn-primary btn-new" onClick={primaryAdd}>
            <Icon name="plus" size={18} stroke={2.4} />{lang === "zh" ? "新建" : "New"}
          </button>
          <button className="btn btn-icon btn-glass" aria-label={lang === "zh" ? "导入" : "Import"} title={lang === "zh" ? "批量导入" : "Import"} onClick={() => setShowImport(true)}>
            <Icon name="import" />
          </button>
          <button className="btn btn-icon btn-glass" aria-label={lang === "zh" ? "设置" : "Settings"} onClick={() => setShowSettings(true)}>
            <Icon name="settings" />
          </button>
        </div>
      </header>

      {showImport && (
        <ImportModal
          semId={semId}
          today={today}
          events={allEvents}
          tasks={plannerTasks}
          subjects={subjects}
          onImport={importParsed}
          onClose={() => setShowImport(false)}
        />
      )}

      {showSettings && (
        <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) setShowSettings(false); }}>
          <div className="share-modal settings-modal">
            <div className="settings-head">
              <strong>{lang === "zh" ? "设置" : "Settings"}</strong>
              <button className="btn btn-icon" onClick={() => setShowSettings(false)} aria-label={T.cancel}>×</button>
            </div>
            <label className="settings-field">
              <span>{lang === "zh" ? "学期" : "Semester"}</span>
              <select value={semId} onChange={e => { setEvents([]); setSemId(e.target.value); }}>
                {SEMESTERS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label className="settings-field">
              <span>{lang === "zh" ? "每周开始" : "Week starts"}</span>
              <select value={startDay} onChange={e => setStartDay(e.target.value)}>
                <option value="Mon">{T.startMon}</option>
                <option value="Sun">{T.startSun}</option>
              </select>
            </label>
            <label className="settings-field">
              <span>{lang === "zh" ? "日期格式" : "Date style"}</span>
              <select value={dateStyle} onChange={e => setDateStyle(e.target.value)}>
                <option value="Apr10">Apr10</option>
                <option value="10/04">10/04</option>
                <option value="04/10">04/10</option>
                <option value="10 Apr">10 Apr</option>
                <option value="M月D日">M月D日</option>
              </select>
            </label>
            <label className="settings-field">
              <span>{lang === "zh" ? "语言" : "Language"}</span>
              <select value={lang} onChange={e => setLang(e.target.value)}>
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
            </label>
            <div className="settings-grid">
              <button className="btn" onClick={() => { setShowSettings(false); setShowImport(true); }}>{lang === "zh" ? "导入 / 导出分享" : "Import / export"}</button>
              <button className="btn" onClick={() => { setShowSettings(false); setShowSubjects(true); }}>{T.subjects}</button>
              <button className="btn" onClick={() => { setShowSettings(false); setShowCalendar(true); }}>{lang === "zh" ? "校历" : "Academic calendar"}</button>
              <button className="btn" onClick={() => { setShowSettings(false); setShowTimetable(true); }}>{lang === "zh" ? "课程表" : "Timetable"}</button>
              <a className="btn" href="https://github.com/nan1shan/XMUM-Calendar#readme" target="_blank" rel="noreferrer">
                {lang === "zh" ? "使用说明" : "Help"}
              </a>
            </div>
            <CalendarSync user={user} events={allEvents} tasks={plannerTasks} today={today} lang={lang} />
            <button className="btn btn-block btn-danger" onClick={() => supabase.auth.signOut()}>{T.signOut}</button>
          </div>
        </div>
      )}

      {showCleared && (
        <CourseClearModal
          courses={courseProgress}
          semesterLabel={sem.label}
          lang={lang}
          onSetCleared={setSubjectCleared}
          onClose={() => setShowCleared(false)}
        />
      )}

      {showSubjects && (
        <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) setShowSubjects(false); }}>
          <div className="share-modal">
            <div style={{fontWeight:700,fontSize:"15px",marginBottom:"8px"}}>{T.subjectsTitle}</div>
            <div style={{fontSize:"12px",color:"var(--text-muted)",lineHeight:1.5,marginBottom:"16px"}}>
              {T.subjectColorHint}
            </div>

            {(() => {
              const courseSubjects = subjects.filter(item => item.kind === "course");
              const customSubjects = subjects.filter(item => item.kind === "custom");

              const renderSubjectRow = (item) => {
                const isCustom = item.kind === "custom";
                const palette = isCustom ? CUSTOM_SUBJECT_COLORS : COURSE_COLORS;

                return (
                  <div key={item.id} className={`subject-row ${isCustom ? "subject-row-custom" : "subject-row-course"}`}>
                    <span className={isCustom ? "subject-color-diamond" : "subject-color-dot"} style={{ background: item.color }} />
                    <div className="subject-main">
                      <span className="subject-name">{item.label}</span>
                      <span className={`subject-kind subject-kind-${item.kind}`}>
                        {isCustom ? T.subjectCustom : T.subjectCourse}
                      </span>
                    </div>
                    <div className="subject-color-list">
                      {palette.map(c => (
                        <button
                          key={c}
                          type="button"
                          className={item.color === c ? "subject-color-choice active" : "subject-color-choice"}
                          style={{ background: c }}
                          onClick={() => updateSubjectColor(item.id, c)}
                          aria-label={`Set ${item.label} color`}
                        />
                      ))}
                    </div>
                    <button
                      className="subject-delete"
                      onClick={() => deleteSubject(item.id)}
                    >
                      {T.subjectDelete}
                    </button>
                  </div>
                );
              };

              return (
                <div className="subject-section-grid">
                  <section className="subject-section subject-section-course">
                    <div className="subject-section-header">
                      <div>
                        <div className="subject-section-title">{T.subjectCourseTitle}</div>
                        <div className="subject-section-hint">{T.subjectCourseHint}</div>
                      </div>
                      <span className="subject-limit-pill">{courseSubjects.length}/{COURSE_SUBJECT_LIMIT}</span>
                    </div>

                    <div className="subject-list">
                      {courseSubjects.length === 0 && (
                        <div className="subject-empty">—</div>
                      )}
                      {courseSubjects.map(renderSubjectRow)}
                    </div>

                    {courseSubjects.length < COURSE_SUBJECT_LIMIT ? (
                      <>
                        <div className="subject-add-grid subject-add-grid-single">
                          <input
                            placeholder={T.subjectLabel}
                            value={newCourseLabel}
                            onChange={e => setNewCourseLabel(e.target.value)}
                          />
                        </div>
                        <div className="subject-new-color-list subject-new-color-list-course">
                          {COURSE_COLORS.map(c => (
                            <button
                              key={c}
                              type="button"
                              className={newCourseColor === c ? "subject-new-color active" : "subject-new-color"}
                              style={{ background: c }}
                              onClick={() => setNewCourseColor(c)}
                            />
                          ))}
                        </div>
                        <button
                          className="subject-add-btn subject-add-btn-course"
                          onClick={() => addSubject("course")}
                        >
                          {T.subjectAdd}
                        </button>
                      </>
                    ) : (
                      <div className="subject-limit-text">{T.subjectCourseLimit}</div>
                    )}
                  </section>

                  <section className="subject-section subject-section-custom">
                    <div className="subject-section-header">
                      <div>
                        <div className="subject-section-title">{T.subjectCustomTitle}</div>
                        <div className="subject-section-hint">{T.subjectCustomHint}</div>
                      </div>
                      <span className="subject-limit-pill subject-limit-pill-custom">{customSubjects.length}/{CUSTOM_SUBJECT_LIMIT}</span>
                    </div>

                    <div className="subject-list">
                      {customSubjects.length === 0 && (
                        <div className="subject-empty">—</div>
                      )}
                      {customSubjects.map(renderSubjectRow)}
                    </div>

                    {customSubjects.length < CUSTOM_SUBJECT_LIMIT ? (
                      <>
                        <div className="subject-add-grid subject-add-grid-single">
                          <input
                            placeholder={T.subjectLabel}
                            value={newCustomLabel}
                            onChange={e => setNewCustomLabel(e.target.value)}
                          />
                        </div>
                        <div className="subject-new-color-list subject-new-color-list-custom">
                          {CUSTOM_SUBJECT_COLORS.map(c => (
                            <button
                              key={c}
                              type="button"
                              className={newCustomColor === c ? "subject-new-color active" : "subject-new-color"}
                              style={{ background: c }}
                              onClick={() => setNewCustomColor(c)}
                            />
                          ))}
                        </div>
                        <button
                          className="subject-add-btn subject-add-btn-custom"
                          onClick={() => addSubject("custom")}
                        >
                          {T.subjectAdd}
                        </button>
                      </>
                    ) : (
                      <div className="subject-limit-text">{T.subjectCustomLimit}</div>
                    )}
                  </section>
                </div>
              );
            })()}

            <button
              onClick={() => setShowSubjects(false)}
              style={{width:"100%",marginTop:"14px",padding:"9px",background:"none",border:"1px solid var(--border)",borderRadius:"7px",fontSize:"13px",cursor:"pointer"}}
            >
              {T.cancel}
            </button>
          </div>
        </div>
      )}

      {showCalendar && (
        <div className="calendar-overlay" onClick={e => {
          if (e.target === e.currentTarget) setShowCalendar(false);
        }}>
          <div className="calendar-modal">
            <div className="calendar-modal-header">
              <div className="calendar-modal-title">
                {lang === "zh" ? "校历" : "Academic Calendar"}
              </div>

              <div className="calendar-modal-actions">
                {["2026", "2027"].map(y => (
                  <button
                    key={y}
                    onClick={() => { setCalendarYear(y); setCalendarZoom(false); }}
                    className={calendarYear === y ? "calendar-year active" : "calendar-year"}
                  >
                    {y}
                  </button>
                ))}

                <a
                  href={`/calendar-${calendarYear}.jpg`}
                  download={`XMUM-calendar-${calendarYear}.jpg`}
                  className="calendar-download"
                >
                  {lang === "zh" ? "下载" : "Download"}
                </a>

                <button
                  onClick={() => setShowCalendar(false)}
                  className="calendar-close"
                  aria-label="Close academic calendar"
                >
                  ×
                </button>
              </div>
            </div>

            <div className={calendarZoom ? "calendar-image-wrap zoomed" : "calendar-image-wrap"}>
              <img
                src={`/calendar-${calendarYear}.jpg`}
                alt={`Academic Calendar ${calendarYear}`}
                className="calendar-image"
                onClick={() => setCalendarZoom(z => !z)}
              />
            </div>
            <div className="calendar-zoom-hint">
              {calendarZoom
                ? (lang === "zh" ? "点图片缩回整张" : "Tap the image to fit")
                : (lang === "zh" ? "点图片放大看细节" : "Tap the image to zoom in")}
            </div>
          </div>
        </div>
      )}

      {showTimetable && (
        <TimetableViewer
          key={`${user.id}:${semId}`}
          userId={user.id}
          semesterId={semId}
          semesterLabel={(SEMESTERS.find(semester => semester.id === semId) || SEMESTERS[0]).label}
          lang={lang}
          onClose={() => setShowTimetable(false)}
        />
      )}

      {showShare && (
        <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) setShowShare(false); }}>
          <div className="share-modal">
            <div style={{fontWeight:700, fontSize:"15px", marginBottom:"16px"}}>{T.shareTitle}</div>
            <input placeholder={T.shareEmail} value={shareEmail}
              onChange={e => { setShareEmail(e.target.value); setShareStatus(""); }}
              style={{width:"100%",padding:"8px 10px",borderRadius:"7px",border:"1px solid var(--border)",marginBottom:"10px",fontSize:"13px"}} />
            <div style={{fontSize:"12px",color:"var(--text-muted)",marginBottom:"6px"}}>{T.shareRange}</div>
            <div style={{display:"flex",gap:"6px",marginBottom:"10px"}}>
              {["all","sem","week"].map(r => (
                <button key={r} onClick={() => setShareRange(r)}
                  style={{flex:1,padding:"6px",borderRadius:"6px",border:"1px solid var(--border)",cursor:"pointer",fontSize:"12px",
                    background: shareRange === r ? "var(--accent)" : "none",
                    color: shareRange === r ? "white" : "var(--text-sub)"}}>
                  {T[`share${r.charAt(0).toUpperCase()+r.slice(1)}`]}
                </button>
              ))}
            </div>
            {shareRange === "week" && (
              <div style={{marginBottom:"10px"}}>
                {shareDateRanges.map((range, idx) => (
                  <div key={idx} style={{display:"flex",gap:"6px",alignItems:"center",marginBottom:"6px",flexWrap:"wrap"}}>
                    <span style={{fontSize:"12px",color:"var(--text-muted)",whiteSpace:"nowrap"}}>{T.shareFrom}</span>
                    <input type="date" value={range.from}
                      onChange={e => setShareDateRanges(prev => prev.map((r,i) => i===idx ? {...r, from: e.target.value} : r))}
                      style={{flex:1,minWidth:"120px",padding:"5px 8px",borderRadius:"6px",border:"1px solid var(--border)",fontSize:"12px"}} />
                    <span style={{fontSize:"12px",color:"var(--text-muted)",whiteSpace:"nowrap"}}>{T.shareTo}</span>
                    <input type="date" value={range.to}
                      onChange={e => setShareDateRanges(prev => prev.map((r,i) => i===idx ? {...r, to: e.target.value} : r))}
                      style={{flex:1,minWidth:"120px",padding:"5px 8px",borderRadius:"6px",border:"1px solid var(--border)",fontSize:"12px"}} />
                    {shareDateRanges.length > 1 && (
                      <button onClick={() => setShareDateRanges(prev => prev.filter((_,i) => i!==idx))}
                        style={{padding:"4px 8px",borderRadius:"6px",border:"1px solid var(--border)",fontSize:"11px",cursor:"pointer",color:"#e53e3e",background:"none",whiteSpace:"nowrap"}}>
                        {T.shareRemoveRange}
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={() => setShareDateRanges(prev => [...prev, { from: "", to: "" }])}
                  style={{fontSize:"12px",color:"var(--accent)",background:"none",border:"none",cursor:"pointer",padding:"2px 0",fontWeight:600}}>
                  {T.shareAddRange}
                </button>
              </div>
            )}
            {(() => {
              const allCourses = [...new Set(
                events
                  .filter(e => e.course?.trim() && !e.date.startsWith("WEEK:"))
                  .map(e => e.course.trim())
              )].sort();
              return allCourses.length > 0 ? (
                <>
                  <div style={{fontSize:"12px",color:"var(--text-muted)",marginBottom:"6px"}}>{T.shareCourses}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"14px"}}>
                    {allCourses.map(c => {
                      const key = c.toLowerCase();
                      const selected = shareSelectedCourses.includes(key);
                      return (
                        <button key={c} onClick={() => setShareSelectedCourses(prev =>
                          selected ? prev.filter(x => x !== key) : [...prev, key]
                        )} style={{padding:"3px 10px",borderRadius:"12px",fontSize:"11px",fontWeight:600,cursor:"pointer",
                          border:"1px solid var(--border-strong)",
                          background: selected ? "var(--text)" : "none",
                          color: selected ? "white" : "var(--text-sub)"}}>
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : null;
            })()}
            <div style={{fontSize:"12px",color:"var(--text-muted)",marginBottom:"6px"}}>{T.shareTypes}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"14px"}}>
              {EVENT_TYPES.filter(t => t.id !== "exam").map(t => (
                <button key={t.id} onClick={() => setShareSelectedTypes(prev =>
                  prev.includes(t.id) ? prev.filter(x => x !== t.id) : [...prev, t.id]
                )} style={{padding:"3px 8px",borderRadius:"12px",border:`1px solid ${t.color}`,cursor:"pointer",fontSize:"11px",fontWeight:600,
                  background: shareSelectedTypes.includes(t.id) ? t.color : "none",
                  color: shareSelectedTypes.includes(t.id) ? "white" : t.color}}>
                  {t.label}
                </button>
              ))}
            </div>
            <textarea placeholder={T.shareNote} value={shareNote}
              onChange={e => setShareNote(e.target.value)}
              rows={2}
              style={{width:"100%",padding:"8px 10px",borderRadius:"7px",border:"1px solid var(--border)",
                marginBottom:"12px",fontSize:"13px",resize:"none",fontFamily:"inherit"}} />
            {shareStatus === "success"  && <div style={{color:"#16a34a",fontSize:"12px",marginBottom:"8px"}}>✓ {T.shareSuccess}</div>}
            {shareStatus === "notfound" && <div style={{color:"#e53e3e",fontSize:"12px",marginBottom:"8px"}}>✕ {T.shareNotFound}</div>}
            {shareStatus === "error"    && <div style={{color:"#e53e3e",fontSize:"12px",marginBottom:"8px"}}>✕ {T.shareError}</div>}
            {shareStatus === "self"     && <div style={{color:"#e53e3e",fontSize:"12px",marginBottom:"8px"}}>✕ {T.shareSelf}</div>}
            <div style={{display:"flex",gap:"8px"}}>
              <button onClick={shareEvents} disabled={shareStatus==="loading"}
                style={{flex:1,padding:"9px",background:"var(--accent)",color:"white",border:"none",borderRadius:"7px",fontSize:"13px",fontWeight:600,cursor:"pointer"}}>
                {shareStatus === "loading" ? "..." : T.shareConfirm}
              </button>
              <button onClick={() => setShowShare(false)}
                style={{padding:"9px 14px",background:"none",border:"1px solid var(--border)",borderRadius:"7px",fontSize:"13px",cursor:"pointer"}}>
                {T.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {showInbox && (
        <div className="share-overlay" onClick={e => { if (e.target === e.currentTarget) setShowInbox(false); }}>
          <div className="share-modal">
            <div style={{fontWeight:700, fontSize:"15px", marginBottom:"16px"}}>{T.inbox}</div>
            {inboxItems.length === 0 && (
              <div style={{color:"var(--text-faint)",fontSize:"13px",textAlign:"center",padding:"20px 0"}}>{T.inboxEmpty}</div>
            )}
            {inboxItems.map(item => (
              <div key={item.id} style={{padding:"12px",borderRadius:"9px",border:"1px solid var(--border)",marginBottom:"8px",background:"var(--surface2)"}}>
                <div style={{fontSize:"12px",color:"var(--text-muted)",marginBottom:"4px"}}>
                  {T.inboxFrom} <strong>{item.from_email}</strong>
                </div>
                {item.note && (
                  <div style={{fontSize:"12px",color:"var(--text-sub)",background:"var(--surface)",
                    border:"1px solid var(--border)",borderRadius:"6px",padding:"6px 10px",marginBottom:"8px",
                    fontStyle:"italic"}}>
                    "{item.note}"
                  </div>
                )}
                <div style={{fontSize:"13px",fontWeight:600,marginBottom:"8px"}}>
                  {T.inboxCount(item.events_data.length)}
                  <span style={{marginLeft:"8px",fontSize:"11px",color:"var(--text-muted)"}}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"4px",marginBottom:"8px"}}>
                  {item.events_data.slice(0,5).map((e,i) => (
                    <span key={i} style={{fontSize:"10px",padding:"2px 6px",borderRadius:"4px",
                      background: getTypeInfo(e.type).color + "22", color: getTypeInfo(e.type).color, fontWeight:600}}>
                      {e.course || e.title}
                    </span>
                  ))}
                  {item.events_data.length > 5 && (
                    <span style={{fontSize:"10px",color:"var(--text-muted)"}}>+{item.events_data.length - 5}</span>
                  )}
                </div>
                {item.status === "pending" ? (
                  <div style={{display:"flex",gap:"8px"}}>
                    <button onClick={() => acceptShare(item)}
                      style={{flex:1,padding:"7px",background:"#16a34a",color:"white",border:"none",borderRadius:"6px",fontSize:"12px",fontWeight:600,cursor:"pointer"}}>
                      {T.inboxAccept}
                    </button>
                    <button onClick={() => rejectShare(item)}
                      style={{flex:1,padding:"7px",background:"none",border:"1px solid #e53e3e",color:"#e53e3e",borderRadius:"6px",fontSize:"12px",fontWeight:600,cursor:"pointer"}}>
                      {T.inboxReject}
                    </button>
                  </div>
                ) : (
                  <div style={{fontSize:"12px",fontWeight:600,color: item.status === "accepted" ? "#16a34a" : "#94a3b8"}}>
                    {item.status === "accepted" ? `✓ ${T.inboxAccepted}` : `✕ ${T.inboxRejected}`}
                  </div>
                )}
              </div>
            ))}
            <button onClick={() => setShowInbox(false)}
              style={{width:"100%",marginTop:"8px",padding:"9px",background:"none",border:"1px solid var(--border)",borderRadius:"7px",fontSize:"13px",cursor:"pointer"}}>
              {T.cancel}
            </button>
          </div>
        </div>
      )}

      {page === "ddl" ? (
      <>
      <div className="ddl-toolbar">
        <div className="segmented" role="tablist">
          <button role="tab" aria-selected={ddlView === "list"} className={ddlView === "list" ? "is-active" : ""} onClick={() => setDdlView("list")}>
            <Icon name="list" size={16} />{lang === "zh" ? "列表" : "List"}
          </button>
          <button role="tab" aria-selected={ddlView === "grid"} className={ddlView === "grid" ? "is-active" : ""} onClick={() => setDdlView("grid")}>
            <Icon name="grid" size={16} />{lang === "zh" ? "学期" : "Semester"}
          </button>
        </div>
        {ddlView === "grid" && (
          <div className="mini-legend">
            <span><i style={{ background: "#d97706" }} />{T.holidayLegend}</span>
            <span><i style={{ background: "#f97316" }} />{T.countdown1d}</span>
            <span><i style={{ background: "#22c55e" }} />{T.countdown3d}</span>
          </div>
        )}
        {courseProgress.length > 0 && (
          <button type="button" className={`clear-entry ${clearedCount ? "has-cleared" : ""}`} onClick={() => setShowCleared(true)}>
            <Icon name="trophy" size={17} />{lang === "zh" ? "通关" : "Cleared"} <b>{clearedCount}/{courseProgress.length}</b>
          </button>
        )}
      </div>
      <div className={`main ${panelOpen || selectedWeek ? "panel-open" : "panel-closed"} ${ddlView === "list" ? "is-list" : "is-grid"}`}>
        {/* CALENDAR */}
        <div className="calendar-wrap" ref={calendarWrapRef}>
          {ddlView === "list" ? (
            <DeadlineList
              today={today}
              days={listDays}
              events={allEvents}
              weekPending={weekPending}
              holidays={sem.holidays}
              lang={lang}
              getTypeInfo={getTypeInfo}
              getVisualColor={getVisualColor}
              onToggleDone={ev => toggleDone(ev.id, ev.done)}
              onOpenDate={openDate}
              onOpenWeek={openWeek}
              onMore={() => setListDays(n => n + 14)}
              hero={(
                <TodayHero
                  today={today}
                  events={allEvents}
                  taskCounts={{
                    total: plannerTasks.filter(task => task.task_date === today).length,
                    completed: plannerTasks.filter(task => task.task_date === today && task.is_completed).length,
                  }}
                  weekLabel={currentWeekLabel}
                  lang={lang}
                  getVisualColor={getVisualColor}
                  isEmpty={allEvents.length === 0 && plannerTasks.length === 0}
                  onAdd={openAddForToday}
                  onGoTasks={() => { setTasksDate(today); setPage("tasks"); }}
                  onOpenSync={() => setShowSettings(true)}
                  onImport={() => setShowImport(true)}
                />
              )}
            />
          ) : (
          <table className="cal-table">
            <colgroup>
              <col className="col-week" />
              {dayLabels.map((_, i) => (
                <col
                  key={i}
                  className={weekendCols.includes(i) ? "col-weekend" : "col-weekday"}
                />
              ))}
            </colgroup>

            <thead>
              <tr>
                <th className="week-col" />
                {dayLabels.map((d, i) => (
                  <th key={d} className={weekendCols.includes(i) ? "weekend-head" : "weekday-head"}>
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={row.dates.includes(today) ? "is-current-week" : undefined}>
                  {(() => {
                    const weekEvs = row.label ? getEventsForWeek(row.label).filter(e => !e.done) : [];
                    const weekColor = weekEvs.length > 0 ? getVisualColor(weekEvs[0]) : null;
                    return (
                      <td
                        className={`week-label ${row.labelClass}`}
                        style={{
                          cursor: row.label ? "pointer" : "default", position: "relative",
                          ...(weekColor ? {
                            background: weekColor + "22",
                            border: `1.5px solid ${weekColor}88`,
                            borderRadius: "4px",
                          } : {})
                        }}
                        onClick={row.label ? () => {
                          setSelectedWeek({ ...row, dates: getWeekDates(row.weekIndex) });
                          setSelectedDate(null);
                          setShowForm(false);
                          setTransferring(null);
                        } : undefined}
                      >
                        {row.label}
                        {weekEvs.length > 1 && (
                          <span style={{ display:"block", fontSize:"8px", color: weekColor, fontWeight:800, marginTop:"1px" }}>
                            ×{weekEvs.length}
                          </span>
                        )}
                      </td>
                    );
                  })()}
                  {row.dates.map((date, di) => {
                    if (date > semesterLastDate) {
                      return <td key={di} className="cal-cell outside-semester-empty" aria-hidden="true" />;
                    }
                    const cellType = getCellType(date, sem.specialRanges);
                    const isWknd = weekendCols.includes(di);
                    const dayEvents = getEventsForDate(date);
                    const nightOpen = getNightEvents(allEvents, date).filter(ev => !ev.done);
                    const undoneEvents = dayEvents.filter(ev => !ev.done);
                    const doneEvents = dayEvents.filter(ev => ev.done);
                    const hasEvents = undoneEvents.length > 0;
                    const visibleCellEvents = undoneEvents.slice(0, 2);
                    const hiddenCellEventCount = Math.max(undoneEvents.length - visibleCellEvents.length, 0);
                    const holiday = sem.holidays.includes(date);
                    const isSelected = selectedDate === date;
                    const isToday = date === today;
                    const isPast = date < today;
                    const isExam = cellType === "exam";
                    const isRevision = cellType === "revision";
                    const urgency = getCellUrgency(dayEvents, today);
                    const plannerProgress = plannerCountsByDate[date];
                    const showPlannerReminder = plannerProgress && shouldShowPlannerReminder(date, today, 3);

                    // Classes: exam always red; revision only when no events; holiday bg removed
                    let cls = "cal-cell";
                    if (isWknd)     cls += " weekend";
                    if (isExam)     cls += " exam-day";
                    else if (isRevision && !hasEvents) cls += " revision";
                    if (isSelected) cls += " selected";
                    if (nightOpen.length) cls += " has-night";

                    // Event-tinted background (non-exam, non-selected)
                    let cellStyle = {};
                    if (!isExam && !isSelected && hasEvents) {
                      cellStyle = { background: getVisualColor(undoneEvents[0]) + "26" };
                    }

                    // Top-left labels
                    const specialLabel = holiday
                      ? { text: lang === "zh" ? "假期" : "Holiday", cls: "label-holiday" }
                      : (isRevision && undoneEvents.length > 1)
                      ? { text: "REV", cls: "label-rev" }
                      : null;
                    const multiLabel = undoneEvents.length > 1
                      ? { text: lang === "zh" ? "多项" : "Multi", cls: "label-multi" }
                      : null;

                    return (
                      <td key={di} className={cls} style={cellStyle} data-today={isToday || undefined}
                        onClick={() => { setSelectedDate(date); setSelectedWeek(null); setShowForm(false); setTransferring(null); }}>
                        <div className="cell-content">
                          {urgency > 0 && (
                            <span className={`urgency-badge urgency-${urgency}`} title={urgency === 1 ? T.countdown1d : T.countdown3d} />
                          )}
                          <div className="cell-top-row">
                            <div className="cell-labels">
                              <div>
                                {specialLabel && <span className={`cell-label ${specialLabel.cls}`}>{specialLabel.text}</span>}
                                {multiLabel && !specialLabel && <span className={`cell-label ${multiLabel.cls}`}>{multiLabel.text}</span>}
                              </div>
                              {multiLabel && specialLabel && (
                                <div><span className={`cell-label ${multiLabel.cls}`}>{multiLabel.text}</span></div>
                              )}
                            </div>
                            <span className="date-num">
                              {isToday ? (
                                <span className="today-pill">
                                  {formatDate(date, dateStyle)}
                                </span>
                              ) : (
                                <span className={isPast ? "date-text date-text-past" : "date-text"}>
                                  {formatDate(date, dateStyle)}
                                </span>
                              )}
                            </span>
                          </div>
                          {showPlannerReminder && (
                            <div className="calendar-planner-progress" title={`${plannerProgress.completed}/${plannerProgress.total} ${lang === "zh" ? "项计划已完成" : "planner tasks complete"}`}>
                              <span>{lang === "zh" ? "计划" : "Tasks"} {plannerProgress.completed}/{plannerProgress.total}</span>
                              <i><b style={{ width: `${Math.round((plannerProgress.completed / plannerProgress.total) * 100)}%` }} /></i>
                            </div>
                          )}
                          {visibleCellEvents.length > 0 && (
                            <div className="cell-events-preview">
                              {visibleCellEvents.map(ev => {
                                const typeInfo = getTypeInfo(ev.type);
                                return (
                                  <div
                                    key={ev.id}
                                    className="cell-event-line"
                                    title={`${typeInfo.label} · ${ev.course || T.eventNoCourse} · ${ev.title}`}
                                    style={{ "--event-color": getVisualColor(ev) }}
                                  >
                                    <span className="cell-event-course">
                                      {ev.course || T.eventNoCourse}
                                    </span>
                                    <span className="cell-event-title">
                                      {ev.title}
                                    </span>
                                  </div>
                                );
                              })}

                              {hiddenCellEventCount > 0 && (
                                <div className="cell-event-more">
                                  {T.moreEvents(hiddenCellEventCount)}
                                </div>
                              )}
                            </div>
                          )}

                          {doneEvents.length > 0 && (
                            <div
                              className="done-dot-row"
                              title={
                                lang === "zh"
                                  ? `已完成 ${doneEvents.length} 项`
                                  : `${doneEvents.length} completed`
                              }
                            >
                              <span className="done-dot-stack">
                                {doneEvents.slice(0, 3).map(ev => (
                                  <span
                                    key={ev.id}
                                    className="event-dot done-event-dot"
                                    style={{ background: getVisualColor(ev) }}
                                  />
                                ))}
                              </span>
                              <span className="done-dot-count">×{doneEvents.length}</span>
                            </div>
                          )}
                          {nightOpen.length > 0 && (
                            <span className={`night-badge ${isToday ? "is-today" : ""}`}
                              title={[T.nightSection(isToday), ...nightOpen.map(ev => `${ev.time} ${ev.course || T.eventNoCourse} · ${ev.title}`)].join("\n")}>
                              🌙{nightOpen.length}
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div className="panel">
          <div className="mobile-handle" />

          {/* 转移弹窗 */}
          {transferring && (
            <div style={{ padding:"16px", borderBottom:"1px solid var(--border)", background:"#fffbeb" }}>
              <div style={{ fontWeight:600, fontSize:"13px", marginBottom:"12px" }}>
                {T.transferTitle}
              </div>
              <div style={{ marginBottom:"8px", fontSize:"12px", color:"var(--text-muted)" }}>{T.transferDay}</div>
              <select
                value={transferForm.dayIndex}
                onChange={e => setTransferForm(f => ({ ...f, dayIndex: parseInt(e.target.value) }))}
                style={{ width:"100%", padding:"7px 10px", borderRadius:"7px", border:"1px solid var(--border)", marginBottom:"8px", fontSize:"13px" }}
              >
                {selectedWeek && selectedWeek.dates.map((date, i) => (
                  <option key={i} value={i}>
                    {new Date(`${date}T00:00:00`).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", { weekday: "short" })}（{formatDate(date, dateStyle)}）
                  </option>
                ))}
              </select>
              <input placeholder={T.transferLocation} value={transferForm.location}
                onChange={e => setTransferForm(f => ({ ...f, location: e.target.value }))}
                style={{ width:"100%", padding:"7px 10px", borderRadius:"7px", border:"1px solid var(--border)", marginBottom:"8px", fontSize:"13px" }} />
              <div style={{ display:"flex", gap:"6px", marginBottom:"8px" }}>
                <TimeSelect value={transferForm.time} onChange={time => setTransferForm(f => ({ ...f, time }))} />
                {isMidnight(transferForm.time) && <span style={{ fontSize:"11px", color:"#ea580c", alignSelf:"center" }}>⚠️ {T.midnightTransfer}</span>}
              </div>
              <div style={{ display:"flex", gap:"8px" }}>
                <button onClick={async () => {
                  const newDate = selectedWeek.dates[transferForm.dayIndex];
                  await supabase.from("events").update({ date: newDate, location: transferForm.location, time: transferForm.time }).eq("id", transferring.id);
                  setEvents(prev => prev.map(e => e.id === transferring.id ? { ...e, date: newDate, location: transferForm.location, time: transferForm.time } : e));
                  setTransferring(null);
                  setSelectedDate(newDate);
                  setSelectedWeek(null);
                }} style={{ flex:1, padding:"8px", background:"#2563eb", color:"white", border:"none", borderRadius:"7px", fontSize:"13px", fontWeight:600, cursor:"pointer" }}>
                  {T.transferConfirm}
                </button>
                <button onClick={() => setTransferring(null)}
                  style={{ padding:"8px 14px", background:"var(--surface2)", border:"1px solid var(--border)", borderRadius:"7px", fontSize:"13px", cursor:"pointer" }}>
                  {T.cancel}
                </button>
              </div>
            </div>
          )}

          {/* 周面板 */}
          {selectedWeek && !transferring && (
            <>
              <div className="panel-header">
                <div className="panel-date">{T.weekPanel(selectedWeek.label)}</div>
                <div style={{ display:"flex", gap:"6px" }}>
                  <button className="add-btn" onClick={() => {
                    setShowForm(f => !f);
                    setEditingId(null);
                    setForm({ type: "asm", course: "", title: "", location: "", time: "23:59" });
                  }}>{showForm ? "✕" : T.add}</button>
                  <button className="close-btn" onClick={() => { setSelectedWeek(null); setShowForm(false); }}>✕</button>
                </div>
              </div>

              {showForm && (
                <div className="add-form">
                  <SubjectPicker subjects={subjects} value={form.course} lang={lang}
                    onSelect={handleSubjectSelect} onCreate={createSubjectInline} />
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {getTypesForDate(selectedWeek.dates[2]).map(tp => (
                      <option key={tp.id} value={tp.id}>{tp.label}</option>
                    ))}
                  </select>
                  <input placeholder={T.title_} value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                  <button className="save-btn" onClick={async () => {
                    if (!form.title.trim() || !form.course.trim() || !user) return;
                    const weekKey = getWeekEventKey(semId, selectedWeek.label);
                    if (editingId) {
                      await supabase.from("events").update({ type: form.type, course: form.course.trim(), title: form.title.trim() }).eq("id", editingId);
                      updateEventsAndCache(events.map(e => e.id === editingId ? { ...e, type: form.type, course: form.course.trim(), title: form.title.trim() } : e));
                      setEditingId(null);
                    } else {
                      const newEv = { user_id: user.id, date: weekKey, type: form.type, course: form.course.trim(), title: form.title.trim(), location: "", time: "", done: false };
                      const { data } = await supabase.from("events").insert(newEv).select().single();
                      if (data) updateEventsAndCache([...events, data]);
                    }
                    setForm({ type: "asm", course: "", title: "", location: "", time: "23:59" });
                    setShowForm(false);
                  }}>{editingId ? T.update : T.save}</button>
                </div>
              )}

              <div className="event-list">
                {getEventsForWeek(selectedWeek.label).length === 0 && !showForm && (
                  <div className="no-events">{T.weekNoEvents}</div>
                )}
                {getEventsForWeek(selectedWeek.label).map(ev => {
                  const tp = getTypeInfo(ev.type);
                  return (
                    <div
                      key={ev.id}
                      className={`event-card ${ev.done ? "done" : ""} ${getSubjectClass(ev.course)}`}
                      style={{ "--event-color": getVisualColor(ev) }}
                    >
                      <div className="event-card-left">
                        <div className="event-card-topline">
                          <span className="event-type-badge" style={{ background: tp.color + "22", color: tp.color }}>
                            {tp.label}
                          </span>
                          {ev.done && (
                            <span className="event-done-badge">
                              ✓ {lang === "zh" ? "已完成" : "Done"}
                            </span>
                          )}
                        </div>
                        <div className="event-title">{ev.title}</div>
                        {ev.course && <div className="event-meta"><span className={`subject-meta-marker ${getSubjectClass(ev.course)}`} />{ev.course}</div>}
                        <div style={{ fontSize:"11px", color:"#f59e0b", marginTop:"4px" }}>{T.weekPending}</div>
                      </div>
                      <div className="event-actions">
                        <button title={T.transferTitle} onClick={() => {
                          setTransferring(ev);
                          setTransferForm({ dayIndex: 0, location: "", time: "23:59" });
                        }}>📅</button>
                        <button title={T.update} onClick={() => {
                          setForm({ type: ev.type, course: ev.course, title: ev.title, location: "", time: "" });
                          setEditingId(ev.id);
                          setShowForm(true);
                        }}>✏️</button>
                        <button onClick={() => deleteEvent(ev.id)}>🗑</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* 日期面板 */}
          {!selectedWeek && !transferring && (
            <>
              {!panelOpen ? (
                <div className="no-events" style={{ padding:"40px 20px", textAlign:"center", color:"var(--text-faint, #a8a29e)", fontSize:"13px" }}>
                  {T.selectDate}
                </div>
              ) : (
                <>
                  <div className="panel-header">
                    <div>
                      <div className="panel-date">
                        {new Date(selectedDate + "T00:00:00").toLocaleDateString(
                          lang === "zh" ? "zh-CN" : "en-GB",
                          { weekday: "long", year: "numeric", month: "long", day: "numeric" }
                        )}
                      </div>
                      {isHoliday && <div className="holiday-badge">{T.holiday}</div>}
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button className="add-btn" onClick={() => { setShowForm(f => !f); setEditingId(null); setForm({ type: "asm", course: "", title: "", location: "", time: "23:59" }); }}>
                        {showForm ? "✕" : T.add}
                      </button>
                      <button className="close-btn" onClick={() => { setSelectedDate(null); setShowForm(false); }}>✕</button>
                    </div>
                  </div>

                  {showForm && (
                    <div className="add-form">
                      <SubjectPicker subjects={subjects} value={form.course} lang={lang}
                        onSelect={handleSubjectSelect} onCreate={createSubjectInline} />
                      <select value={form.type} onChange={e => {
                        const newType = e.target.value;
                        setForm(f => {
                          const match = events.find(ev =>
                            ev.type === newType &&
                            getSubjectKey(ev.course) === getSubjectKey(f.course) &&
                            f.course.trim() !== "" &&
                            ev.id !== editingId
                          );

                          return {
                            ...f,
                            type: newType,
                            location: match ? match.location : f.location,
                            time: match ? match.time : f.time,
                          };
                        });
                      }}>
                        {getTypesForDate(selectedDate).map(tp => (
                          <option key={tp.id} value={tp.id}>{tp.label}</option>
                        ))}
                      </select>
                      <input placeholder={T.title_} value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                      <input placeholder={T.location} value={form.location}
                        onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                      <label className="field">
                        <span className="field-label">{lang === "zh" ? "日期" : "Date"}</span>
                        <input type="date" value={form.date || selectedDate}
                          onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                      </label>
                      <div className="time-row">
                        <TimeSelect value={form.time} onChange={time => setForm(f => ({ ...f, time }))} label={lang === "zh" ? "时间" : "Time"} />
                        {isMidnight(form.time) && (
                          <span className="midnight-warn">{T.midnight}</span>
                        )}
                      </div>
                      <button className="save-btn" onClick={addEvent}>{editingId ? T.update : T.save}</button>
                    </div>
                  )}

                  {nightEvents.length > 0 && (
                    <>
                      <div className="day-calendar-section-title">🌙 {T.nightSection(selectedDate === today)}</div>
                      <ul className="task-list panel-tasks panel-night">
                        {nightEvents.map(ev => (
                          <li key={ev.id} className={`task-row ${ev.done ? "is-done" : ""}`}>
                            <button type="button" className="task-check" aria-label={lang === "zh" ? "完成" : "Done"} onClick={() => toggleDone(ev.id, ev.done)}>{ev.done ? "✓" : ""}</button>
                            <span className="task-body">
                              <span className="task-time">{ev.time === "00:00" ? "24:00" : ev.time}</span>
                              <span className="task-title">{ev.course ? `${ev.course} · ` : ""}{ev.title}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  <div className="day-calendar-section-title">{lang === "zh" ? "日历事项" : "Calendar Events"}</div>
                  <div className="event-list">
                    {selEvents.length === 0 && !showForm && (
                      <div className="no-events">{T.noEvents}</div>
                    )}
                    {selEvents.map(ev => {
                      const tp = getTypeInfo(ev.type);
                      const effectiveDiff = getDisplayDays(ev, today);
                      const nightText = getNightText(ev, today, lang);
                      return (
                        <div
                          key={ev.id}
                          className={`event-card ${ev.done ? "done" : ""} ${getSubjectClass(ev.course)}`}
                          style={{ "--event-color": getVisualColor(ev) }}
                        >
                          <div className="event-card-left">
                            <div className="event-card-topline">
                              <span className="event-type-badge" style={{ background: tp.color + "22", color: tp.color }}>
                                {tp.label}
                              </span>
                              {ev.done && (
                                <span className="event-done-badge">
                                  ✓ {lang === "zh" ? "已完成" : "Done"}
                                </span>
                              )}
                            </div>
                            <div className="event-title">{ev.title}</div>
                            {ev.course   && <div className="event-meta"><span className={`subject-meta-marker ${getSubjectClass(ev.course)}`} />{ev.course}</div>}
                            {ev.location && <div className="event-meta">📍 {ev.location}</div>}
                            <div className="event-time">
                              🕐 {ev.time}
                              {isMidnight(ev.time) && <span className="midnight-tag">{T.midnightTag}</span>}
                              {/* Countdown with midnight-adjusted diff and color coding */}
                              {!ev.done && (() => {
                                if (nightText && effectiveDiff <= 1) return (
                                  <span className={`countdown ${effectiveDiff === 0 ? "countdown-today" : "countdown-1d"}`}>{T.dueNight(nightText)}</span>
                                );
                                if (effectiveDiff === 1) return (
                                  <span className="countdown countdown-1d">⚠️ {T.daysLeft(1)}</span>
                                );
                                if (effectiveDiff >= 2 && effectiveDiff <= 3) return (
                                  <span className="countdown countdown-3d">✅ {T.daysLeft(effectiveDiff)}</span>
                                );
                                if (effectiveDiff > 3) return (
                                  <span className="countdown countdown-ok">{T.daysLeft(effectiveDiff)}</span>
                                );
                                if (effectiveDiff === 0) return (
                                  <span className="countdown countdown-today">{T.dueToday}</span>
                                );
                                return (
                                  <span className="countdown countdown-past">{T.daysAgo(Math.abs(effectiveDiff))}</span>
                                );
                              })()}
                            </div>
                          </div>
                          <div className="event-actions">
                            <button onClick={() => toggleDone(ev.id, ev.done)}>{ev.done ? "↩" : "✓"}</button>
                            <button onClick={() => {
                              setForm({ type: ev.type, course: ev.course, title: ev.title, location: ev.location, time: ev.time, date: ev.date });
                              setEditingId(ev.id);
                              setShowForm(true);
                            }}>✏️</button>
                            <button onClick={() => deleteEvent(ev.id)}>🗑</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="day-calendar-section-title">{lang === "zh" ? "当天任务" : "Tasks this day"}</div>
                  <ul className="task-list panel-tasks">
                    {sortDayTasks(plannerTasks.filter(task => task.task_date === selectedDate)).map(task => (
                      <li key={task.id} className={`task-row ${task.is_completed ? "is-done" : ""}`}>
                        <button type="button" className="task-check" onClick={() => togglePlannerTask(task)}>{task.is_completed ? "✓" : ""}</button>
                        <span className="task-body">
                          {formatTaskTime(task.start_time) && <span className="task-time">{formatTaskTime(task.start_time)}</span>}
                          <span className="task-title">{task.title}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button className="btn btn-block panel-plan-btn" onClick={() => { setTasksDate(selectedDate); setSelectedDate(null); setPage("tasks"); }}>
                    {lang === "zh" ? "去每日任务里安排这天 →" : "Plan this day in Daily tasks →"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
      </>
      ) : (
        <TasksPage
          today={today}
          tasks={plannerTasks}
          events={allEvents}
          lang={lang}
          loading={plannerLoading}
          error={plannerError}
          selectedDate={tasksDate}
          onSelectDate={setTasksDate}
          getVisualColor={getVisualColor}
          getTypeInfo={getTypeInfo}
          onCreate={createPlannerTask}
          onUpdate={updatePlannerTask}
          onToggle={togglePlannerTask}
          onDelete={removePlannerTask}
          onReorder={reorderPlannerTasks}
        />
      )}

      <div className="bottom-dock">
        <nav className="bottom-nav" aria-label={lang === "zh" ? "页面" : "Pages"}>
          <button className={page === "ddl" ? "is-active" : ""} onClick={() => setPage("ddl")}>
            <Icon name="flag" size={21} />{lang === "zh" ? "DDL" : "Deadlines"}
          </button>
          <button className={page === "tasks" ? "is-active" : ""} onClick={() => setPage("tasks")}>
            <Icon name="check" size={21} />{lang === "zh" ? "任务" : "Tasks"}
            {todayTaskCount > 0 && <span className="tab-badge">{todayTaskCount}</span>}
          </button>
        </nav>
        <button className="fab" aria-label={lang === "zh" ? "新建" : "New"} onClick={primaryAdd}>
          <Icon name="plus" size={26} stroke={2.4} />
        </button>
      </div>
      {toast && <div key={toast.id} className={`toast toast-${toast.kind}`} role="status">{toast.text}</div>}
    </div>
  );
}
