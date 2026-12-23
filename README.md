# BEAR BEAR CHRISTMAS · 熊熊圣诞大作战

> 一份藏在圣诞小镇里的两周年纪念礼物。
> 2024.12.25 — 2026.12.25

项目位置：`D:\BEAR-BEAR-CHRISTMAS`

这是一个**真实可运行的网页应用**，不是静态 UI 图。它用复古像素圣诞小镇做外壳，把六间小屋、聊天档案、收藏系统、最终礼物和用户提供的真实周年信串联成一条完整流程。所有页面都按手机竖屏优先设计，同时适配桌面浏览器。

---

## 一、现在就可以运行

环境要求：Node.js 18 及以上（推荐 20 / 22 / 24），pnpm。

```powershell
cd D:\BEAR-BEAR-CHRISTMAS
pnpm install
pnpm dev
```

打开终端提示的地址，默认是 [http://localhost:5173/](http://localhost:5173/)。

也可以直接双击项目根目录的 `start-site.cmd`：它会用已经安装好的依赖启动开发服务器，并自动打开浏览器。关闭那个命令行窗口即可停止网站。

> 没有 pnpm 的话，把上面的 `pnpm install` / `pnpm dev` 换成 `npm install` / `npm run dev` 也可以；项目的 `node_modules` 已经安装好，通常直接启动即可。

生产构建与本地预览：

```powershell
pnpm build
pnpm preview
```

> 构建产物在 `dist/`。`pnpm build` 会先做 TypeScript 严格类型检查，再打包。
> 如果 pnpm 第一次安装时提示 esbuild 构建脚本待批准，本项目的 `pnpm-workspace.yaml` 已包含 `allowBuilds: esbuild: true`；如仍被拦截，执行一次 `pnpm approve-builds --all` 即可。

### 进入密码

```text
20241225
```

密码只是进入仪式，不是账号系统，也不是安全防护。

---

## 二、完整流程

1. **密码开屏**：八位数字键盘 / 手机数字输入，星星遮罩，错误抖动并显示 `TRY AGAIN, LITTLE BEAR!`；音乐开关和 `2024.12.25` 日期都在这一页。
2. **圣诞开场动画**：总时长约 6.6 秒后出现「打开这份礼物」按钮；树底 → 树中 → 树顶的小灯分批亮起，树顶星星最后亮，随后整棵树暖黄发光，出现 `MERRY CHRISTMAS`、熊熊圣诞大作战和纪念日期。支持「跳过动画」与 `prefers-reduced-motion`。
3. **BEAR TOWN**：以用户提供的小镇底图为场景，六间建筑是**独立 DOM 图片**，各自可点击、有门牌、有悬浮 / 按下反馈、有独立层级。门牌使用奶油白 / 复古金文字，配圣诞红、森林绿或木棕描边（没有黑底白字）；颜色可在 `src/data/buildings.ts` 的 `label.fill` / `label.stroke` 调整。动态包括多层雪花、路灯暖光、烟囱烟雾、圣诞树闪光。
4. **建筑欢迎转场**：点击房屋先轻微晃动、门口亮灯，再进入统一的好朋熊开门转场：门打开、自嘲熊探头、挥手、随机欢迎词、点击「进去看看」进入对应页面。六间小屋复用同一套动画组件。
5. **六间建筑内部**：
   - 礼物商店：选包装纸 / 丝带 / 贴纸，实时预览，完成包装，展示包装结果和熊熊评价。
   - 熊熊甜品屋：选牛奶 / 可可 / 棉花糖 / 奶油 / 装饰，实时热可可预览，完成制作。
   - 鼻孔鸡森林入口：和鼻孔鸡玩 4×4 记忆翻牌。16 张牌、8 对图案（轻松熊、自嘲熊、鼻孔鸡、小白熊、姜饼人、花环、铃铛、小树），翻到一对得 1 分并继续翻，翻错才换对方；鼻孔鸡会记住看过的牌，但有一定概率忘牌，所以玩家能靠记牌反超。每局无论输赢都获得小游戏奖励「和鼻孔鸡的牌局」。
   - 熊熊小屋：选睡衣 / 被子 / 抱枕，关灯说晚安，显示真实晚安语录，附熊熊日常动图收藏。
   - 星星邮局：三封按年份封存的信、三枚星形邮戳、纪念日期时间线、最终礼物线索。
   - 熊熊新闻社：复古报纸 `THE BEAR TIMES`、`3,000+ LIKES` 头条、真实聊天档案、原图查看、21 岁生日记录。
6. **收藏系统**：13 枚纪念（贴纸、小游戏奖励、语录、邮票、特别纪念物），使用 `LocalStorage` 持久化；顶部「纪念」胶囊打开纪念册，可看到未解锁线索。刷新页面不丢。
7. **最终礼物**：六间小屋全部到访且至少收集 8 枚非最终纪念后解锁。进入后场景变暗，圣诞树与两只熊出现，点击双人礼物盒 → 礼物盒打开 → 信封（DEC 25 邮戳、两只熊头像）→ 点击信封 → 展开真实信件。
8. **最终信件**：逐字使用 `周年信.txt` 的原文；拆开信封后，信纸上的文字会像打字机一样以约 90ms/字的速度慢慢打出来，末字跟着闪烁光标，句号和段尾会停下来等读者。信里安排了 5 处短暂的“打字失误”：`候→侯`、`生→声`、`裹→果`、`茸→绒`、`诞→蛋`——错字先显示成偏红、带波浪线的样子，停一下后删掉，再重新打上正确的字；这些只是临时打字帧，最终正文始终是原文。点击信纸或底部「显示全文」可立即展开；`prefers-reduced-motion` 下直接显示全文。信末按 Brief 展示：

```text
2024.12.25  两只熊的故事开始了。
2026.12.25  故事还在继续。
熊，谢谢你一直在这里。
```

### 解锁最终礼物的条件

- 到访全部 6 间小屋；
- 收集至少 8 枚非最终纪念（共 12 枚非最终纪念，最终信为第 13 枚）。

条件可在 `src/data/site.ts` 的 `FINAL_GATE` 中修改。

---

## 三、关于聊天记录：站内对话模式

**可以做，并且已经完成。**

在「熊熊新闻社」的聊天档案区域：

- 每段聊天按「一拍」拆分，**轻点对话区**或按「下一句」按钮就会显示往下的一拍；支持「再读一遍」；
- 对话文字逐句整理自原始聊天截图，没有编造或补写；
- **发送方 / 接收方左右对调**：`src/data/site.ts` 的 `FLIP_CHAT_SIDES = true` 会把原本截图右侧的发言显示在左侧、原本左侧的发言显示在右侧；头像跟随发送方一起移动，所以这是一个完整的镜像式对调。改成 `false` 即可恢复原方向。
- **每段对话右上角都有「原始记录」按钮**，点开可查看原始截图。原始截图查看器保持原方向（不镜像，避免中文左右颠倒）。
- 目前支持：晚安（6 张原图，14 拍）、被安慰（2 张原图）、一周年（原图 + 两张手绘）、千里迢迢（原帖拼图）；
- 「21 岁生日」是照片 + 文字档案，不做成对话；
- 用于对话的气泡头像、表情包来自用户素材 / 原始截图裁切；原始聊天截图本身放在 `public/assets/screenshots/`，保持逐字节复制。
- 站内展示中去掉了「来自你提供的……原帖」「这段文字来自照片里的原帖」「真实记录 · 原帖照片」「这段话来自……截图」等来源说明，保留沉浸感；素材出处只记在脚本、源码注释与这份 README 中。

想要新增一段聊天，只需编辑 `src/data/chatStories.ts`：

```ts
{
  id: 'my-story',
  tab: '标签',
  title: '标题',
  subtitle: 'SUBTITLE',
  dateLabel: '来源说明',
  intro: '一句引导',
  reward: 'quote-lullaby', // 读完后解锁哪一枚收藏
  rewardLabel: '语录 · xxx',
  beats: [
    { bubbles: [{ from: 'left', text: '……' }] }, // 一次点击显示一拍
    { system: '00:01' },
    { bubbles: [{ from: 'right', sticker: ASSETS.stickers.someSticker, stickerAlt: '表情' }] },
  ],
  originals: [{ src: ASSETS.screenshots.someImage, caption: '原图说明', isScreenshot: true }],
}
```

新闻社标签会自动读取 `CHAT_STORIES`。如果新增了收藏，请到 `src/data/collectibles.ts` 增加对应条目。

---

## 四、素材与目录

```text
public/assets/
  backgrounds/      小镇底图、开屏底图
  buildings/        六间独立建筑（透明 PNG）
  characters/       自嘲熊小表情、动图、两只熊头像、双熊合照
  decorations/      花环、铃铛、姜饼人、圣诞帽、mini 圣诞树、鼻孔鸡等
  stickers/         聊天表情、礼盒小图标、感动到哭表情
  screenshots/      真实记录原图（不重绘）
  audio/            原创八音盒背景音乐（WAV）
  ui/               favicon
  content/          周年信原文留档（网站实际读取的是 src/data/letter.ts）
```

### 主页面摆位与层级

在 `src/data/buildings.ts` 中：

- 数组顺序就是主页面图层顺序（从下到上）：

```text
鼻孔鸡森林入口 → 熊熊小屋 → 熊熊新闻社 → 熊熊甜品屋 → 礼物商店 → 星星邮局
```

- `position` 是相对 1024×1536 小镇底图的百分比（left / top / width）；
- `label` 是独立名称牌的定位（占同一场景坐标），名称牌不会被后面加入的房屋挡住；
- 图片高度由原图比例自动撑开，不拉伸；
- 门牌的位置、建筑的大小可以逐项修改，全部集中在同一个文件里。

### 素材同步

项目已经把 `D:\图片\自嘲熊` 中的素材同步到 `public/assets/`。若之后替换了源素材，可以重新运行：

```powershell
# 需要 Python + Pillow，源目录默认 D:\图片\自嘲熊
python scripts/prepare_assets.py

# 重新生成原创八音盒背景音乐（需要 numpy）
python scripts/generate_music.py
```

也可以直接覆盖 `public/assets/` 下的同名文件。素材文件名与原始素材的对应关系见 `scripts/prepare_assets.py` 的 `COPY_MAP`。

> 建筑 / 背景 / 角色保留原始比例与透明通道；只有 `stickers/gift-icon.png` 与 `stickers/comfort-cry.png` 是从原始插画 / 截图裁出的站内小图标，没有重绘角色。

### 替换最终信件

网站读取的是 `src/data/letter.ts`。修改其中的：

- `to`：称呼；
- `paragraphs`：正文段落数组；
- `wish`、`anniversary`、`signature`：结尾祝语与署名；
- `finalLines`：最终页三行纪念文字。

`public/assets/content/anniversary-letter.txt` 是用户提供的周年信原文留档，方便核对；实际页面不会读取它。

### 字体与音乐

- 英文像素标题：Press Start 2P；英文复古副文字：VT323；中文展示字：站酷庆科黄油体。三者都通过 `@fontsource` 本地打包，站点不依赖外部字体 CDN。
- 背景音乐是 `scripts/generate_music.py` 合成的原创八音盒小曲，`public/assets/audio/christmas-music-box.wav`，不存在外部音乐版权问题，可直接替换成你自己的音频文件（覆盖该路径即可；若换成 mp3 需同步修改 `src/assets/assetConfig.ts`）。

---

## 五、代码结构

```text
src/
  assets/assetConfig.ts       统一素材路径（组件不直接写死文件名）
  components/                 通用 UI：弹层、雪花、音乐开关、收藏册、聊天播放器、欢迎转场、提示、TypedText 打字机文字
  data/
    buildings.ts              六间建筑摆位 / 层级 / 名称
    collectibles.ts           13 枚纪念及线索
    chatStories.ts            站内对话数据 + 原图列表
    records.ts                报纸、语录、生日记录文字
    letter.ts                 最终信件正文
    site.ts                   网站名称、密码、最终解锁条件
  game/GameContext.tsx        LocalStorage 状态 / 音乐 / 收藏 / 提示
  hooks/                      prefers-reduced-motion 等
  pages/                      开屏 / 开场 / 小镇 / 六间小屋 / 最终礼物
  styles/
    base.css                  颜色变量、字体、纸张、按钮、弹层、收藏册、Toast
    screens.css               开屏 / 开场 / 小镇 / 欢迎 / 最终页 / 子页面外壳
    buildings.css             六间建筑内部页面与聊天播放器
  App.tsx                     页面状态机、View Transitions 过渡
  main.tsx                    入口与字体导入
.github/workflows/
  deploy-pages.yml            推送到 main 后自动构建并发布到 GitHub Pages
scripts/
  prepare_assets.py           素材同步 / 裁切
  generate_music.py           原创背景音乐生成
  e2e-check.mjs               手机全流程自动化测试
  desktop-check.mjs           桌面端流程检查
  small-check.mjs             375×667 / 320×568 / reduced-motion 检查
  visual-check.mjs            开屏截图
```

### 关键实现说明

- **页面过渡**：支持的浏览器用 View Transitions API 做整页交叉过渡；不支持的浏览器自动退回 `pageEnter` 入场动画；`prefers-reduced-motion` 时禁用过渡。
- **移动端**：全屏 `100dvh`；所有页面处理 `env(safe-area-inset-*)`；竖向滚动发生在页面自身（`.splash-screen` / `.town-screen` / `.subpage`），避免地址栏导致布局跳动；所有主要按钮触控高度 ≥ 42–48px。
- **防左右滑动**：`html` / `body` / `#root` 与每个屏幕容器都设置 `overflow-x: clip`（带 `hidden` 回退）；开屏装饰和最终页背景各自放在会裁剪的层里，不会把隐藏的横向内容撑出视口；新闻社的聊天标签在手机端（≤600px）改为两列换行，不再需要横向滑动。页面上没有任何需要左右拖动的区域。
- **鼻孔鸡翻牌**：纯前端状态机（`src/game/memoryGame.ts`）负责洗牌、翻牌、配对、额外回合和胜负判断；`ChickenForestPage.tsx` 用两个计时器驱动玩家结算与鼻孔鸡回合。鼻孔鸡不会偷看未翻开的牌：它只根据“双方已经看过的牌”来记牌，第一张/第二张的回忆概率分别是 `0.68` / `0.78`，觉得太难或太简单可改这两个常数。
- **状态机**：`splash → intro → town → building → final`，密码不写入存储（每次打开都保留进入仪式），收藏与音乐开关写入 `bear-bear-christmas:v1`。
- **音乐**：单个 Audio 实例循环播放；浏览器拦截自动播放时，在第一次 pointerdown / click / keydown 后开始；音乐开关状态持久化。
- **缺失素材降级**：本版本没有使用占位图；如替换素材时缺少某个文件，可参考 `assetConfig.ts` 路径对照关系补齐，或将 `public/assets` 中文件恢复为同名原图。
- **隐私**：所有内容都在浏览器本地，无后端、无统计、无外部请求。

---

## 六、自动化验证

测试使用 `playwright-core` 驱动本机 Chrome，启动一个只服务 `dist/` 的本地静态服务器。先构建，再跑测试：

```powershell
pnpm build
pnpm test:e2e
pnpm test:desktop
pnpm test:small
```

Chrome 默认路径是 `C:/Program Files/Google/Chrome/Application/chrome.exe`；其他路径可设置环境变量 `CHROME_PATH`。

最近一次测试覆盖：

- 手机 390×844（移动端触控模拟）：错误密码 / 正确密码 → 开场动画 → 小镇门牌透明无黑底且有文字描边 → 六个建筑欢迎转场 → 六个建筑互动 → 记忆翻牌（翻对继续、翻错换人、鼻孔鸡自动回合、结算与奖励）→ 三封邮局信 → 新闻社对话左右对调、封面与来源说明已移除 → 最终礼物 → 打字机信件（逐字出现、闪烁光标、打错字后删掉重打、可立即显示全文）→ 刷新后 LocalStorage 持久化 → 13 枚收藏；每一步都检查文档、页面和屏幕容器的横向宽度，并验证窗口无法被横向滚动；
- 桌面 1440×900：开屏、开场、小镇、欢迎转场、礼物商店、新闻社、纪念册、最终礼物、信封、信件；
- 小屏 375×667 与 320×568：开屏、小镇、记忆翻牌（规则 / 开局 / 8 对全部配对 / 结算）、最终礼物 / 信封 / 信件，无横向溢出；
- `prefers-reduced-motion`：开场立即呈现最终状态，雪花装饰隐藏，信纸直接显示全文；
- 每个页面检查横向溢出与图片加载错误；控制台无错误。

测试截图保存在 `screenshots/`。

---

## 七、部署到 GitHub Pages

> **隐私提醒（很重要）**：GitHub Pages 的链接是公开的，任何拿到链接的人都能打开；免费 GitHub 账号通常还要求仓库是 Public。这个网站里有两周年的私人信件、聊天文字和真实截图。确认你愿意公开这些内容，再继续部署。若只想私下分享，建议改用需要密码保护的托管，或只把 `dist/` 放到自己的服务器上。

项目已经准备好：

- 已初始化为 `main` 分支并完成首次提交；
- `.github/workflows/deploy-pages.yml` 会在每次推送到 `main` 时自动安装、构建并发布到 GitHub Pages；
- `vite.config.ts` 的 `base: './'` 让站点可以直接放在 `https://<用户名>.github.io/<仓库名>/` 这样的子路径下。

### 第 1 步：在 GitHub 新建一个空仓库

1. 登录 [github.com](https://github.com)，打开右上角 **+ → New repository**。
2. Repository name 填：`bear-bear-christmas`。
3. 选择 **Public**。
4. **不要**勾选 “Add a README file”、`.gitignore` 或 license（避免和本地提交冲突）。
5. 点击 **Create repository**。

如果账号是 `Haoduoyu121`，仓库地址就是：

```text
https://github.com/Haoduoyu121/bear-bear-christmas
```

### 第 2 步：把本地项目推到 GitHub

在 `D:\BEAR-BEAR-CHRISTMAS` 打开 PowerShell：

```powershell
cd D:\BEAR-BEAR-CHRISTMAS
git remote add origin https://github.com/<你的GitHub用户名>/bear-bear-christmas.git
git branch -M main
git push -u origin main
```

第一次 push 时 Git 会弹出 GitHub 登录窗口（Git Credential Manager），按提示在浏览器里授权即可。不需要把密码或 token 写进代码。

如果账号是 `Haoduoyu121`，第二行的命令就是：

```powershell
git remote add origin https://github.com/Haoduoyu121/bear-bear-christmas.git
```

> 仓库名如果不是 `bear-bear-christmas`，把上面命令和最终链接里的仓库名同步替换即可。

### 第 3 步：启用 Pages，等待 GitHub Actions 发布

**首次部署前**，先打开仓库的 **Settings → Pages**，在 **Build and deployment → Source** 选择 **GitHub Actions**。这一步只需要设置一次。

> GitHub 默认的 `GITHUB_TOKEN` 不能替仓库首次创建 Pages 站点（会报 `Resource not accessible by integration`），所以要先在设置里手动打开。项目的工作流已经去掉了自动创建 Pages 的尝试，启用后每次 push 都会正常构建并部署。

设置完成后，打开仓库的 **Actions** 标签，会看到 `Deploy to GitHub Pages` 正在运行。第一次大约需要 1–3 分钟。如果推送发生在启用 Pages 之前、导致第一次运行失败，点开这次运行，点 **Re-run all jobs** 即可。

这个仓库（`Haoduoyu121/bear-bear-christmas`）的 Pages 已经启用，之后只要 push 就会自动发布。

### 第 4 步：获取链接

部署成功后，链接在下面两个地方都能看到：

- 仓库 **Settings → Pages** 页面顶部的 “Your site is live at …”；
- **Actions → Deploy to GitHub Pages → 最近一次运行 → deploy 任务** 里的 `page_url`。

如果账号是 `Haoduoyu121`、仓库名是 `bear-bear-christmas`，链接就是：

```text
https://haoduoyu121.github.io/bear-bear-christmas/
```

把这个链接发给对方即可。之后每次修改代码并 `git push`，Actions 会自动重新发布。

> GitHub Pages 发布的是构建后的静态文件；`node_modules/` 和 `dist/` 不会进入仓库（已写进 `.gitignore`），由 GitOps 在 Actions 里重新安装和构建。仓库只包含源码、素材和截图文件。

---

## 八、内容说明

- 聊天文字、语录、帖子文字、21 岁生日照片与说明、周年信原文均来自 `D:\图片\自嘲熊\真实记录` 或 Brief，未编造私人故事。站内展示不出现这些来源说明；这份 README 与源码注释保留出处，便于后续维护。
- 报纸上的 `3,000+ LIKES` 与「据不完全统计，这两只熊已经持续可爱了两年。」来自 Brief，作为纪念特刊设计呈现，不是真实社交平台数据。
- 最终信前的主体会逐字使用 `周年信.txt`；Brief 指定的三行收束文字放在原文署名之后，作为最终页的收束。
- 背景音乐是原创合成，字体来自 `@fontsource`，其余 IP 图片均为用户提供的素材。

祝你快乐，不止圣诞。
