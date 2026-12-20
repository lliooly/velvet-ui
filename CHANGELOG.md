# 更新记录

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 规范与 [语义化版本 2.0.0](https://semver.org/lang/zh-CN/)。

## [Unreleased]

- 暂无未发布变更。

## [1.0.0] - 2026-12-20

Velvet UI 进入 1.0，新增独立的源码安装 CLI、可视化设计工作台和项目模板，并集中改进组件的移动端交互体验。此次发布的 `velvet-cli`、`velvet-kit` 与官网采用统一版本号。

### Added

- **Velvet CLI（`velvet-cli`）**。通过 `init` / `create` 初始化项目，使用 `add` 安装组件及其依赖。支持交互式搜索与多选、`list` / `search`、`view`、离线项目诊断 `info` 及 JSON 输出。
- **源码更新与恢复**。支持 `--dry-run`、`--view` 和 `--diff` 预览安装计划、转换后的源码及文件差异。逐文件处理冲突，支持备份并替换、直接替换、跳过和保留两份源码。通过 `restore` 查看、恢复或清理本地备份，自动保留最近 5 批备份。
- **Velvet Create**。新增可视化设计工作台，提供 Velvet、Slate、Bloom、Forest、Ember、Iris 6 套具名预设及 Custom 自定义模式。支持基础色、主题色、正文字体、标题字体、等宽字体、图标库及圆角设置，具备撤销、重做、锁定、随机调整和重置功能。实时预览组件、Dashboard、Authentication、Settings、AI Chat 场景，并生成对应的 CLI 命令。
- **设计预设与项目配置**。支持 `--preset` 具名预设及带版本的 Base62 自定义短码。通过 `.velvet/config.json` 保存项目设计，后续安装继承相同配置。切换预设时对比原始基线、当前样式和目标预设，支持选择性更新、备份和恢复。
- **项目模板（10 套）**。提供 Next.js、Vite、TanStack Start、React Router 与 Astro 的普通项目和 Monorepo 模板。CLI 下载官方压缩模板，可选择应用工作区并遵循共享 UI 包的导入别名。
- **发布与回归机制**。新增 CLI 测试、模板生成、版本同步及线上资源一致性校验。正式发布前验证全部注册表条目、基础预设和模板，并对 CDN 或部署延迟进行统一重试。

### Changed

- **官网与文档**。重做首页、组件目录和导航，新增 Introduction、CLI 指南及 Create 工作台入口。组件安装示例优先使用 Velvet CLI，同时保留 `velvet-kit` 安装方式和 shadcn Registry 兼容入口。
- **移动端动效**。动效核心加入触摸指针识别、键盘焦点识别和滚动意图判断，优化触屏点击反馈、玻璃光泽、手势拖拽及触摸取消时的状态恢复。相关更新覆盖表单、菜单、日历、导航、Tabs、Carousel、Slider 和 Switch 等组件。
- **构建与分发**。生产站构建统一生成注册表及模板，基础预设和模板加入 Vercel 的跨域与缓存配置。GitHub Release 工作流使用同一版本、同一发布通道分发 `velvet-kit` 和 `velvet-cli`。

### Fixed

- 补全注册表条目间的源码依赖关系。单独安装组件时自动解析所需的 `motion`、共享组件及系统模块，修复只安装单个组件时可能缺失内部依赖的问题。
- 修复触摸设备点击后残留悬停高亮，以及滚动经过表单控件时误触发动效的问题，同时保留键盘焦点反馈。
- 改进 Select 浮层实际定位方向与出入场动效的同步，优化 Tabs 拖拽时指示器的位置、大小及边界反馈。
- 适配 Recharts 图例对齐属性，修复部分图表轮廓样式。修复 Create 移动端控制面板重复 ID 及标签关联问题。
- 安装故障发生时恢复受跟踪的组件、配置、样式和依赖清单文件，降低中断安装后项目状态不一致的风险。

## [0.2.0] - 2026-12-14

### Added

- **AI Elements 组件套件（21 项）**：新增面向 AI 对话与 Agent 工作流的完整动效组件集，全部支持 `velvet-kit/<name>` 子路径导出与 shadcn Registry 独立安装：
  - **对话与输入**：`conversation`、`message`（含零依赖 `react-markdown` 结构化适配层）、`prompt-input`、`prompt-suggestions`、`model-selector`、`sources`、`shimmer`。
  - **推理、规划与执行**：`reasoning`、`plan`、`task`、`queue`、`subagent`、`tool-call`、`confirmation`、`checkpoint`、`context`。
  - **代码与诊断**：`code-block`、`file-tree`、`terminal`、`stack-trace`、`test-results`。
- **动效核心扩展（`src/lib/motion.tsx`）**：新增 `VelvetSpringCollapse` 弹簧折叠容器与 `useVelvetAutoCollapse` 自动收起 Hook，服务于推理链、工具调用与任务流等动态展开区域。
- **Slider 刻度点**：`Slider` 新增 `showStops` 与 `stops` 属性，支持在轨道内渲染离散停靠点。
- **文档与单一事实来源示例体系**：文档站新增 **AI Elements** 分组与筛选，全部 89 个示例拆分为 `src/components/demos/` 单一事实来源文件，并新增 `pnpm demos:check` 零漂移校验。

### Changed

- **Spinner 性能优化**：将 `Spinner` 的持续旋转切换为与 `VelvetMotionProvider` `timeScale` 同步的 CSS 合成层动画（`animate-spin`），保留弹簧入场动效。
- **注册表与 npm 包规模**：总注册表条目增至 **85 项**（`registry:lib` 4 项、`registry:hook` 1 项、`registry:ui` 80 项），`velvet-kit` npm 包提供 **94 个子路径导出**。
- **依赖维护**：升级 `typescript` 至 `6.0.3`、`recharts` 至 `3.11.3`、`tailwindcss` / `@tailwindcss/turbopack` 至 `4.3.5`；文档安装区块默认展示 `velvet-kit` npm 包安装方式。

## [0.1.1] - 2026-12-13

### Added

- **`velvet-kit` npm 包分发**：新增零侵入构建脚本与导出校验（`pnpm pkg:build` / `pnpm pkg:check`），将全部 64 个注册表模块 + `utils` 编译为原生 ESM 与 `.d.ts`（73 个子路径导出），`velvet-kit/styles.css` 内置 Tailwind CSS v4 `@source`。
- **自动化 OIDC 发布**：`Release` 工作流接入 npmjs.org OIDC Trusted Publishing（无需长期 `NPM_TOKEN`），`Code Check` 新增独立 `package` 构建与 `npm pack --dry-run` 校验任务。

### Changed

- 生产文档与注册表域名正式切换至 `https://velvet.shishishi.cc`，通过 `vercel.json` 为 `/r/*.json` 配置 CORS、边缘缓存与安全响应头。

## [0.1.0] - 2026-12-13

### Added

- **动效核心（Motion）**：提供 `gentle`、`velvet`、`snappy`、`micro` 四档弹簧预设、`velvetEase` / `velvetDuration` 缓动参数、方位感知浮层辅助函数、`VelvetMotionProvider`（支持精确 `timeScale` 慢放校准与 `reducedMotion`）、有界拖拽及布局隔离（`VelvetLayoutGuard`）。
- **系统级原语**：
  - **Progressive Blur**：多层阶梯式 `backdrop-filter` 四向边缘渐进模糊原语。
  - **Dark Mode**：基于 View Transitions API 的浅色 / 深色 / 跟随系统径向扩散切换（`DarkModeProvider`、`ModeToggle`、`ModeSwitcher`），自动兼容 `prefers-reduced-motion`。
  - **Theme（Color Mode）**：8 套与明暗解耦的 OKLCH 主题色（Neutral、Blue、Violet、Emerald、Amber、Rose、Orange、Cyan），支持防闪烁首屏脚本、运行时径向切换、CSS 变量导出与 `ColorModePicker`。
  - **i18n（Velvet Localization）**：零依赖强类型 String Catalog 国际化方案，内置 `Intl.PluralRules` 复数规则、富文本组件插槽、`Intl` 格式化工具、按需词典加载、Next.js SSR 辅助与自动 RTL。
- **55 个文档化 UI 组件**（基于 Base UI `@base-ui/react`、Motion 与 Tailwind CSS v4）：
  - **Phase 1（基础与表单，13 项）**：`badge`、`button`、`checkbox`、`input`、`progress`、`radio-group`、`skeleton`、`slider`、`spinner`、`switch`、`textarea`、`toggle`、`toggle-group`。
  - **Phase 2（浮层与弹出，12 项）**：`alert-dialog`、`combobox`、`command`、`context-menu`、`dialog`、`drawer`、`dropdown-menu`、`hover-card`、`popover`、`select`、`sheet`、`tooltip`。
  - **Phase 3（导航与布局，15 项）**：`accordion`、`aspect-ratio`、`breadcrumb`、`card`、`carousel`、`collapsible`、`menubar`、`navbar`、`navigation-menu`、`pagination`、`resizable`、`scroll-area`、`separator`、`sidebar`、`tabs`。
  - **Phase 4（反馈、数据与组合，15 项）**：`alert`、`avatar`、`button-group`、`calendar`、`chart`、`empty`、`field`、`input-group`、`input-otp`、`item`、`kbd`、`label`、`native-select`、`table`、`toast`。
- **完整 shadcn Registry**：注册全部 64 个条目（`registry:lib` 4 项、`registry:hook` 1 项、`registry:ui` 59 项），源码目录与 `public/r/*.json` 构建输出保持单一事实来源。
- **文档站与演示**：Next.js 16 + Turbopack 双语文档站（English / 简体中文），内置 `⌘K` 全局命令面板、Shiki 语法高亮、API 属性表、弹簧对比卡片与实时 Motion Lab。
- **工程化与发布基础设施**：借鉴 shadcn/ui 的并行 CI 流水线（ESLint、TypeScript、Registry 校验与漂移检查、npm 包构建检验、Next.js 生产构建）、自动化 SemVer Release 打包与 SHA-256 校验、npm 包（`velvet-kit`）发布流水线、Dependabot 每周依赖维护及社区治理文件。

[Unreleased]: https://github.com/lliooly/velvet-ui/compare/857770cbc14ec9e7b2c541fda53184edf5ed6fbf80cb56d75f808278bd7c5c2e...main
[1.0.0]: https://github.com/lliooly/velvet-ui/compare/v0.2.0...v1.0.0
[0.2.0]: https://github.com/lliooly/velvet-ui/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/lliooly/velvet-ui/releases/tag/v0.1.1
[0.1.0]: https://github.com/lliooly/velvet-ui/releases/tag/v0.1.0
