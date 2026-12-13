# 更新记录

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 规范与 [语义化版本 2.0.0](https://semver.org/lang/zh-CN/)。

## [Unreleased]

- 暂无未发布变更。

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

[Unreleased]: https://github.com/lliooly/velvet-ui/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/lliooly/velvet-ui/releases/tag/v0.1.1
[0.1.0]: https://github.com/lliooly/velvet-ui/releases/tag/v0.1.0
