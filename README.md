# XMUM Calendar · 厦马学期 DDL 日历

**[中文](#中文) | [English](#english)**

**直接打开就能用：[xmum-calendar.vercel.app](https://xmum-calendar.vercel.app)**
不用下载 App，不用自己搭服务器，手机和电脑浏览器都可以。

<p>
  <img src="docs/screenshots/ddl.png" width="240" alt="DDL 总览" />
  <img src="docs/screenshots/tasks.png" width="240" alt="每日任务" />
  <img src="docs/screenshots/import.png" width="240" alt="快速输入" />
</p>

<sub>截图里是示例数据。</sub>

---

<a name="中文"></a>

## 中文

### 这是什么

给厦大马来西亚分校（XMUM）同学用的学期 DDL 工具，解决三件事：

1. **一眼看清接下来要交什么**：作业、Quiz、Presentation、期中期末按日期排好，还剩几天一目了然。
2. **把大 DDL 拆成每天的小任务**：今天上午做什么、晚上做什么，自己安排。
3. **到点提醒你**：订阅到手机自带的日历里，iPhone 和安卓都可以，不用一直开着网页。

学期周次（Week 1、REV、EXAM）和公共假期已经按 XMUM 校历内置好了。

---

### 30 秒上手

1. 打开网站，**注册**一个账号（邮箱 + 至少 6 位密码）。账号的作用是让你在手机和电脑上看到同一份数据。
2. 先点右上角**齿轮（设置）**，选对学期（比如 2026/09），周次才对得上。
3. 第一次进来会看到一张「把学期交给它」的卡片，按上面三步走：
   - **添加第一个 DDL**
   - **安排今天要做的事**
   - **同步到手机日历**
4. 手上已经有整理好的清单（老师的通知、自己的笔记）？点右上角的**导入按钮（向下箭头图标）**，几行字就能全部录进去，见下面的「[导入 / 导出](#导入--导出重点)」。

---

### 两个页面

手机在屏幕底部、电脑在顶部中间，切换两个页面。

#### 1. DDL 总览

打开网站默认就是这一页。

- **最上面的大卡片**：离你最近的 DDL 还剩多久（精确到小时、分钟），24 小时内会变红。下面是今天的任务完成了几个、7 天内有几个 DDL、这周完成了几个，还有一排小柱子表示未来 14 天每天有多少 DDL。
- **已过期**：过了日期还没勾完成的，集中放在最上面提醒你。
- **日期待定**：只知道「Week 13 有个展示」但不知道哪天的，先放在这里。
- **接下来 14 天**：按日期排的时间轴。每条右边的数字是「还剩几天」，3 天内变橙色，1 天内变红色。
  - 点左边的**圆圈** = 标记完成（再点一次撤销）。
  - 点**卡片** = 打开那一天，可以编辑、删除，或者顺手给这天安排任务。
  - 时间在 00:00 到 05:59 之间的，排在**前一天**的最后，右边写「今晚 24:00」或「今晚过后 02:00」，小字保留原始时间。比如 Moodle 写 12.21 00:00 截止，其实 12.20 晚上就要交，所以列在 12.20。
  - 今晚要交的不止一项时，最上面的大卡片会全部列出来。
- 拉到底点「**再看 2 周**」可以看更远。
- 左上角可以切到**学期**视图：整个学期按周一行排开，打开时自动跳到今天所在的那一周。格子角落的 **🌙2** 表示那天晚上还有 2 项凌晨截止的要交（今天是红色），点开格子能看到是哪几项，也能直接勾完成。
- 右上角的**奖杯（通关）**：一门课这学期真的全部结束了，点「通关」并确认，点亮它的奖杯。日历上的事项全勾完**不会**自动通关，因为后面可能还有没公布的任务；点错了可以取消。

#### 2. 每日任务

用来安排「每天具体做什么」。

- 最上面是两周的日期条，点哪天看哪天。小红点 = 那天有 DDL，`1/4` = 那天 4 个任务完成了 1 个。
- 输入框里写任务，可以选**具体时间**（比如 15:30），也可以只选**时段**：上午 / 下午 / 晚上 / 不限时。
- 右边（手机上在下面）有两块：
  - **这几天截止**：点「拆任务」，把一个 DDL 拆成今天要做的一小步，任务会标上它属于哪门课。
  - **未安排**：还没想好哪天做的任务先丢这里，想好了点箭头排到当天。不会自动删除。
- **之前没完成**：以前没勾完成的任务会出现在今天，可以一键「全部移到今天」。
- 任务旁的上下箭头可以调顺序；点任务文字可以改内容、时间、日期或删除。

---

### 添加一个 DDL

点右上角的**新建**（手机上是右下角渐变色的 **+** 按钮）。

1. **课程 / 自定义项**：你的课程显示成一排彩色小块，点一下就选中。
   - 没有这门课？点最后那个虚线的 **+ 新建**，输入名字、选「课程」或「自定义」，保存后自动选中。不用跑去设置里加。
   - 课程是实心小圆点；自定义项（社团、实习等）是白底小方块，好区分。
   - 每门课有固定颜色，整个学期都用它。
2. **类型**：Assignment、Quiz、Presentation、Project、Midterm、Exam、Replacement Class（补课）、Other。
3. **标题**、**地点**（可不填）、**日期**、**时间**。

小技巧：同一门课、同一种类型，以前填过的地点和时间会自动带出来。

---

### 导入 / 导出（重点）

一个个点表单太慢，所以有了导入。点右上角的**导入按钮**，或者**设置 → 导入 / 导出分享**，里面有三个标签。

#### 标签 1：快速输入（最常用，不需要 AI）

**一行写一条，词的顺序随便。** 写的同时，下面会显示它理解成了什么，确认没问题再点「确认」。

| 想做什么 | 这样写 |
|---|---|
| 新建 DDL | `EEE315 quiz 12/21 17:00 A3_620` |
| 只知道第几周 | `HV presentation W13` |
| 改期 / 改时间 | `改 EEE315 quiz 到 12/21 17:00` |
| 删除 | `删 EEE315 quiz 12/18` |
| 加一条每日任务 | `待办 明天 晚上 复习样题` |

窗口里也列着这几种例子，点一下就填进输入框，照着改就行。

它能认出：

- **课程**：写课程代码或名字的一部分就行。你有一门 `Advanced Analog (EEE315)`，写 `EEE315` 或 `analog` 都能认出。没建过的新课程也行，会自动帮你建。
- **日期**：`12/21`、`12-21`、`12.21`、`12月21日`、`2026-12-21`、`今天`、`明天`、`后天`、`周三`、`下周一`。跨年也没问题，12 月写 `1/3` 会认成明年 1 月 3 日。
- **时间**：`17:00`、`5pm`、`下午5点`、`晚上8点半`、`零点`。不写时间也行，会显示「时刻待定」，不会帮你瞎填 23:59。
- **类型**：`quiz` / `测验`、`作业` / `assignment` / `report` / `lab`、`展示` / `presentation`、`期中`、`期末` / `final`、`项目` / `project`。
- **地点**：`A3_620`、`B1-201` 这样的教室号，`线上` / `online`，或者用 `@` 开头写任意地点（如 `@图书馆`）。
- **周次**：`W13`、`Week 13`、`第13周`。

**改和删怎么找到那一条？** 它用你写的课程、标题里的词、日期去匹配已有的 DDL。只找到一条，就改那一条；找到好几条（比如只写 `删 PCB`，而 PCB 有三个 DDL），它**不会乱猜**，会提示你写具体点，比如加上日期。

#### 标签 2：JSON / AI（适合一大段通知、截图）

老师发了一长串通知，或者截了 Moodle / Teams 的图，懒得自己整理？

1. 点「**复制提示词**」。提示词里会自动附上你现在已有的 DDL。
2. 打开任意 AI（ChatGPT、Claude、DeepSeek、Kimi、豆包都行），粘贴提示词，再把通知文字或截图一起发过去。
3. AI 会回你一段 JSON。整段复制粘到这里（前后多了几句话也没关系，会自动挑出来），或者直接选一个 `.json` 文件。
4. 看一眼预览，点确认。

因为提示词带上了你现有的 DDL，通知里如果是「Quiz 改期了」「某作业取消了」，AI 会写成**修改**或**删除**，不会再给你新建一条重复的。

预览里每一项都标得很清楚：

- 蓝底「修改」：划掉的是原来的，箭头后面是改完的
- 红底「删除」
- 普通底色是新增的 DDL，绿底是每日任务
- 已经有的会自动跳过，不会重复导入

> 这一步用的是你自己的 AI，网站本身不调用 AI，也不收费。

#### 标签 3：导出分享（代替以前的「分享」和「收件箱」）

以前分享 DDL 给同学，要知道对方的注册邮箱，对方还得去收件箱点接受。现在简单多了：

1. 选要分享的课程（可多选），默认只导出今天及以后的。
2. 点「**复制**」，发到微信群、WhatsApp、私聊都行；或者点「**下载 .json**」发文件。
3. 同学打开网站 → 导入 → **JSON / AI** 标签 → 粘贴 → 确认。搞定。

对方拿到的是一份**副本**，之后各改各的，互不影响；对方已经有的会自动跳过，不会重复。

所以原来的「分享」和「收件箱」按钮已经去掉了。

---

### 同步到手机日历（到点提醒）

网页没法在后台给你发通知，所以我们把 DDL 和每日任务放进**手机自带的日历**，由系统日历来提醒。设置一次就行，之后在网站上加的、改的都会自动同步过去。

在网站里：**设置 → 同步到手机日历 → 生成订阅链接**。

#### iPhone

1. 在 iPhone 上打开网站，点「**在 iPhone 上一键订阅**」。或者手动：**设置 → 日历 → 账户 → 添加账户 → 其他 → 添加已订阅的日历**，粘贴链接。
2. 订阅后在这个日历的设置里**关掉「移除提醒」**，否则收不到提醒。

#### 安卓

1. 在手机浏览器打开 <https://f-droid.org/zh_Hans/packages/at.bitfire.icsdroid>，往下找到最新版本，点「**下载 APK**」。这是免费的日历订阅工具 **ICSx⁵**，不用先装 F-Droid 商店。
2. 点开下载好的文件安装。手机提示「不允许安装未知来源应用」时，点进设置选**允许**，再返回继续安装。
3. 打开 ICSx⁵，弹出的**日历**和**通知**权限都选允许。
4. 点 **+**，粘贴订阅链接。
5. 同步间隔选 15 分钟或 1 小时。

> 不要用 Google 日历网页版的「通过网址添加」：它刷新很慢（可能一天一次），而且一般不带提醒。

#### 什么时候提醒

| 内容 | 提醒时间 |
|---|---|
| 设了具体时间的任务 | 到点提醒 |
| 只选了时段的任务 | 上午 9:00 / 下午 14:00 / 晚上 19:00 |
| 不限时的任务 | 当天 8:30 |
| 普通 DDL | 截止**前一晚 21:00** |
| 凌晨（00:00–05:59）截止的 DDL | 要交的那天**前一晚 21:00**，当天 **12:00** 和 **20:00** 再各一次 |
| Quiz、Presentation、Midterm、Exam | **前一晚 21:00**，开始前 **30 分钟**再一次（写明时间、课程和地点） |

例：12 月 21 日 00:00 截止的作业，会在 12 月 19 日 21:00、20 日 12:00、20 日 20:00 提醒。

Quiz、考试这几类没填时间的，只有前一晚那次；开始时间在凌晨的，只有开始前 30 分钟那次。

不想订阅，也可以点「**下载 .ics**」手动导入一次。

订阅链接相当于一把钥匙，别发给别人。万一泄露了，点「**重置链接**」，旧链接立刻失效（手机上需要重新订阅）。

---

### 设置里还有什么

右上角齿轮里：

- **学期**、**一周从周一还是周日开始**、**日期显示样式**、**语言**（中文 / English）
- **课程 / 自定义**：改颜色、删除。每个学期最多 40 门课程、40 个自定义项。
- **校历**：查看完整学年校历图，可下载。
- **课程表**：上传一张课程表截图随时看。只存在当前浏览器，不跨设备同步。
- **导入 / 导出分享**
- **同步到手机日历**
- **退出登录**

---

### 常见问题

**Q：需要自己部署 Vercel、Supabase 吗？**
不需要。直接用 [xmum-calendar.vercel.app](https://xmum-calendar.vercel.app)，手机日历订阅也由这个网站提供。只有想改代码的同学才需要看最下面的「自己部署」。

**Q：要钱吗？**
完全免费。AI 导入用的是你自己的 AI，网站不调用也不收费。

**Q：数据会自动清理吗？**
不会。旧版「3 天自动清理」「完成后 12 小时内可撤销」这类限制都去掉了，你不删就一直在。

**Q：为什么 00:00 截止的 DDL，列表里在前一天，学期格子和手机日历里在后一天？**
Moodle 写「12 月 21 日 00:00」，就是 12 月 20 日晚上结束的那一刻，真正要交的是 20 日晚上。所以列表、任务页和顶部卡片都把它算在 20 日，写成「今晚 24:00」。保存的日期没有改：学期格子里它仍在 21 日，同时 20 日的格子角落有 🌙 标记；手机日历里也在 21 日 00:00，但提醒从 19 日晚上就开始。

**Q：只知道第几周，不知道哪天？**
快速输入里写 `课程 事项 W13`，会放进「日期待定」。知道日期后，切到学期视图点那一周，用日历图标选具体日期。

**Q：分享和收件箱去哪了？**
被「导出分享」代替了，见上面。

**Q：手机上看到的还是旧界面？**
彻底关掉浏览器标签页再打开，或者刷新一下。

---

### 数据与隐私

账号只用来区分不同人的数据，每个人只能看到、修改自己的。

| 数据 | 存在哪 | 换设备能看到吗 |
|---|---|---|
| DDL | Supabase `events` | 能 |
| 每日任务 | Supabase `daily_planner_tasks` | 能 |
| 课程 / 自定义项 | Supabase `user_labels` | 能 |
| 手机日历订阅令牌 | Supabase `calendar_feeds` | 能 |
| 课程表截图 | 浏览器本地 | 不能 |
| 语言、日期样式等偏好 | 浏览器本地 | 不能 |

手机日历订阅只会读取你自己未完成的、7 天前到 180 天后的 DDL 和任务。

---

### 更新说明

- 目前支持学期：**2026/04**、**2026/09**
- 校历每年更新
- 本站用的是 Supabase 免费版，有额度限制。作者两年后毕业，计划毕业前交接给下一届同学，届时数据可能无法迁移，请见谅。
- 发现错误或有建议，欢迎提 Issue

---

### 自己部署（给想改代码的同学）

React 19 + Vite，数据存在 Supabase，手机日历订阅由 Vercel 上的一个 Serverless 函数（`api/feed.js`）生成。全部在免费额度内。

```bash
npm install
npm run dev      # 本地开发
npm test         # 单元测试（日期、提醒规则、导入解析）
npm run build
```

1. 新建一个 Supabase 项目，把 `src/supabase.js` 里的地址和 anon key 换成你的。
2. 在 Supabase SQL Editor 里按顺序执行 `supabase/migrations/` 下的文件：
   - `20261016_daily_planner_tasks.sql`
   - `20261205_unified_daily_tasks.sql`
   - `20261205_calendar_feed.sql`
   - `20261227_course_cleared.sql`
3. 把仓库导入 Vercel 直接部署，不需要配环境变量。
4. Supabase 免费项目 7 天没人用会暂停。`.github/workflows/keep-alive.yml` 每 5 天访问一次防止暂停，需要在仓库 Settings → Secrets 里加 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY`。

主要文件：

| 文件 | 作用 |
|---|---|
| `src/App.jsx` | 主界面、表单、设置 |
| `src/DeadlineList.jsx` | DDL 总览（今天卡片 + 时间轴） |
| `src/TasksPage.jsx` | 每日任务 |
| `src/CourseClearModal.jsx` | 学期通关（手动确认单科结束） |
| `src/ImportModal.jsx` | 导入 / 导出窗口 |
| `src/quickParse.js` | 快速输入的关键词解析 |
| `src/importParser.js` | JSON 解析、修改 / 删除匹配、AI 提示词 |
| `src/ics.js` | 生成手机日历（.ics）和提醒规则 |
| `api/feed.js` | 手机日历订阅链接 |
| `src/theme.css` | 界面样式 |

---

<a name="english"></a>

## English

### What it is

A semester deadline tracker for XMUM students. Open **[xmum-calendar.vercel.app](https://xmum-calendar.vercel.app)** in any browser. Nothing to install, nothing to host.

- **See what's due**: assignments, quizzes, presentations and exams sorted by date, with days left at a glance.
- **Plan each day**: break big deadlines into small tasks.
- **Get reminded**: subscribe from your phone's built-in calendar (iPhone or Android).

XMUM teaching weeks (Week 1, REV, EXAM) and public holidays are built in.

### Getting started

1. Open the site and **register** (email + password of 6+ characters). The account keeps phone and laptop in sync.
2. Pick your semester in **Settings** (gear icon, top right).
3. Follow the three steps on the welcome card: add your first deadline, plan today, sync to your phone.
4. Already have a list? Use **Import** (down-arrow icon, top right).

### Two pages

**Deadlines**

- The big card shows time left until your next deadline, today's task progress, and a 14-day bar of upcoming deadlines.
- **Overdue** items stay at the top until you tick them.
- **Date TBD** holds items you only know the week of.
- **Next 14 days** is a timeline. The number on the right is days left (orange within 3 days, red within 1). Tap the circle to mark done; tap the card to open that day.
- Anything due between 00:00 and 05:59 is listed at the end of the **day before**, as "Tonight 24:00" or "Tonight, late 02:00", with the original date in small print. In the Semester view, 🌙2 in a cell corner means two such items are due that night; open the cell to see and tick them.
- When more than one item is due tonight, the big card lists them all.
- **Semester** view shows the whole term by week and opens at the current week.
- **Cleared** (trophy, top right): mark a course as finished for the semester. You confirm it yourself; ticking every deadline never does it automatically, since more work may still be announced.

**Daily tasks**

- Pick a day from the two-week strip. Add tasks with an exact time or just a period (morning / afternoon / evening / any time).
- **Due soon**: "Plan it" turns a deadline into a task.
- **Unscheduled**: tasks without a day yet; never auto-deleted.
- **Left over**: unfinished tasks from earlier days, with "Move all to today".

### Adding a deadline

Tap **New** (the **+** button on phones). Courses appear as colored chips. Missing one? Tap the dashed **+ New** chip and create it right there. Then pick a type, title, location, date and time. Location and time are filled in from your last entry with the same course and type.

### Import / export

Open **Import** from the top-right icon or **Settings → Import / export**. Three tabs:

**1. Quick input** (no AI needed). One item per line, words in any order, with a live preview.

| To do this | Type |
|---|---|
| Add a deadline | `EEE315 quiz 12/21 17:00 A3_620` |
| Week only | `HV presentation W13` |
| Reschedule | `改 EEE315 quiz 到 12/21 17:00` |
| Delete | `删 EEE315 quiz 12/18` |
| Add a daily task | `待办 明天 晚上 复习样题` |

It recognizes course codes or partial course names, dates (`12/21`, `明天` tomorrow, `下周一` next Monday), times (`17:00`, `5pm`, `下午5点`), type words (quiz, assignment, presentation, midterm, final, project), rooms like `A3_620`, and weeks like `W13`. If an edit or delete matches more than one deadline, it asks you to be more specific instead of guessing.

**2. JSON / AI**. Tap **Copy prompt** (it includes your current deadlines), paste it into any AI chat with the announcement text or a screenshot, then paste the reply back. Changes and cancellations come back as edits and deletes, not duplicates. The site itself never calls an AI.

**3. Export to share** (replaces the old Share and Inbox). Pick courses, copy or download the JSON, and send it to a friend. They paste it into their own **JSON / AI** tab. It's a copy, so later changes on either side stay separate, and duplicates are skipped.

### Phone reminders

**Settings → Sync to phone calendar → generate link.**

- **iPhone**: tap the one-tap subscribe button, or Settings → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar. Then turn **off** "Remove Alerts" for that calendar.
- **Android**: open <https://f-droid.org/zh_Hans/packages/at.bitfire.icsdroid> on your phone and tap **Download APK** under the latest version (ICSx⁵, free; you don't need the F-Droid store). Install it, allowing unknown sources when asked. Open it, allow calendar and notification access, tap **+**, paste the link, and sync every 15 minutes or hourly. Avoid Google Calendar's "From URL": it refreshes slowly and drops alerts.

| Item | Reminder |
|---|---|
| Task with a time | At that time |
| Task with a period | 09:00 / 14:00 / 19:00 |
| Any-time task | 08:30 that day |
| Deadline | 21:00 the evening before |
| Deadline due 00:00–05:59 | 21:00 the evening before the day you need to finish, then 12:00 and 20:00 on that day |
| Quiz, presentation, midterm, exam | 21:00 the evening before, and 30 minutes before the start (only the latter if it starts 00:00–05:59; only the former if no time is set) |

Keep the link private; **Reset link** revokes it. You can also download a one-off `.ics` file.

### FAQ

- **Do I need to deploy anything?** No. Just use the website.
- **Is it free?** Yes. AI import uses your own AI account.
- **Does anything get auto-deleted?** No. The old 3-day and 12-hour cleanup rules are gone.
- **Where did Share and Inbox go?** Replaced by Export to share.

### Data and privacy

Each account can only read and change its own data. Deadlines, daily tasks, courses and the calendar-feed token sync across devices through Supabase. The timetable screenshot and display preferences stay in your browser.

### Updates

- Supported semesters: **2026/04**, **2026/09**
- Runs on Supabase's free tier. The author graduates in two years and plans to hand the project over before then; stored data may not carry over.
- Issues and suggestions are welcome.

### Self-hosting

React 19 + Vite, Supabase for data, and one Vercel serverless function (`api/feed.js`) for the calendar feed, all on free tiers.

1. Create a Supabase project and put its URL and anon key in `src/supabase.js`.
2. Run the SQL files in `supabase/migrations/` in date order.
3. Import the repo into Vercel and deploy. No environment variables needed.
4. `.github/workflows/keep-alive.yml` pings Supabase every 5 days so the free project doesn't pause. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` as repository secrets.

```bash
npm install
npm run dev
npm test
npm run build
```
