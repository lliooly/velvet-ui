<div align="center">
  <img src="src/app/icon.svg" alt="Velvet UI" width="96" height="96">
  <h1>Velvet UI</h1>
  <p>为 shadcn/ui 注入物理弹簧与克制微交互</p>
  <p><strong><!-- velvet-version -->1.0.0</strong> · 85 个注册表条目 · Base UI · Motion · Tailwind CSS v4</p>
  <p><a href="https://velvet.shishishi.cc">在线文档</a> · <a href="https://velvet.shishishi.cc/create">Velvet Create</a> · <a href="#安装">快速安装</a> · <a href="#特性与模块">系统与组件</a> · <a href="CHANGELOG.md">更新记录</a></p>
</div>

Velvet UI 是基于 **Base UI**（`@base-ui/react`）、**Motion**（`motion/react`）与 **Tailwind CSS v4** 构建的 React 动效组件库，兼容 shadcn/ui 源码分发机制。所有组件围绕「流动、微弹、克制」的物理手感打磨，支持无障碍交互、源码定制和触屏动效。

1.0.0 新增独立的 `velvet-cli` 和可视化设计工作台 Velvet Create，与 `velvet-kit` npm 组件库共同构成完整的项目初始化、组件安装和主题定制体验。

## 功能概览

- **Velvet CLI** 支持项目初始化、组件搜索与安装、更新预览、差异比较、冲突处理及本地备份恢复。
- **Velvet Create** 提供 6 套具名设计预设及自定义模式，可实时调整主题色、字体、图标库与圆角，并生成对应的 CLI 命令。
- 提供 Next.js、Vite、TanStack Start、React Router、Astro 的 10 套项目模板，覆盖单应用和 Monorepo。
- 提供 21 个面向 AI 对话与 Agent 工作流的 **AI Elements** 组件（`conversation`、`message`、`prompt-input`、`reasoning`、`plan`、`tool-call`、`subagent`、`terminal`、`file-tree`、`code-block` 等），并扩展 `VelvetSpringCollapse` 与 `useVelvetAutoCollapse` 动效原语。
- 完整覆盖基础四阶段共 55 个 UI 组件、21 个 AI Elements 组件，以及 `Progressive Blur`、`Dark Mode`、`Color Mode Picker`、`Locale Switcher` 4 个系统 UI 原语。
- 提供统一动效核心 `VelvetMotionProvider`，内置 `gentle`、`velvet`、`snappy`、`micro` 四档准临界阻尼弹簧预设，支持精确 `timeScale` 慢放校准、手势拖拽、`VelvetLayoutGuard` 与 `prefers-reduced-motion` 自动降级。
- 内置完整系统模块：四向多层渐进模糊、View Transitions API 径向深色模式、8 套明暗解耦 OKLCH 主题色板，以及零依赖强类型 String Catalog 国际化方案（支持 `Intl` 复数、富文本插槽、格式化与 RTL）。
- 注册表全部 85 个条目以 `src/` 为单一事实来源，自动同步输出 `public/r/*.json`（兼容 shadcn CLI v4）与 `velvet-kit` npm 包（94 个子路径导出），配套 Next.js 16 + Turbopack 双语文档站、89 个单一事实来源示例与全自动 OIDC Release 流水线。

完整变更详见 [更新记录](CHANGELOG.md)，注册表入口定义见 [registry.json](registry.json)。

## 安装

需要 **React 19、Tailwind CSS v4、Base UI（`@base-ui/react`）与 Motion（`motion`）**。运行 Velvet CLI 需要 Node.js 20.19 或更高版本。CLI 兼容 shadcn v4 的项目配置，默认使用 Base UI 样式 `base-luma` 和图标库 Lucide。

注册表共包含 **85 个独立条目**，可按需单独安装：

| 类别 | 数量 | 说明与代表条目 |
| --- | --- | --- |
| `registry:lib` | 4 | 核心引擎与工具：`motion`、`theme-transition`、`color-mode`、`i18n` |
| `registry:hook` | 1 | 响应式视口 Hook：`use-mobile`（供 `sidebar` 等布局组件复用） |
| `registry:ui` | 80 | 55 个基础 UI 组件、21 个 AI Elements 组件与 4 个系统控件：`progressive-blur`、`dark-mode`、`color-mode-picker`、`locale-switcher` |

### 方式一 · 通过 Velvet CLI 安装源码

运行 CLI 可以打开交互菜单，也可以直接创建新项目。

```sh
pnpm dlx velvet-cli@latest
pnpm dlx velvet-cli@latest create --template vite --name my-app
```

在已有 React 项目中，使用 `add` 安装组件。已有有效 `components.json` 的项目可以直接安装，首次安装时 CLI 会引导尚未配置的项目完成初始化。

```sh
pnpm dlx velvet-cli@latest add button dialog
pnpm dlx velvet-cli@latest add stack-trace code-block
# 使用 npm
npx velvet-cli@latest add stack-trace code-block
```

常用命令如下。

| 命令 | 用途 |
| --- | --- |
| `velvet-cli init` | 初始化项目及设计预设 |
| `velvet-cli list --type ui` | 浏览 UI 注册表 |
| `velvet-cli search code block` | 搜索组件 |
| `velvet-cli view button --source` | 查看注册表源码 |
| `velvet-cli info --json` | 离线查看项目配置与依赖 |
| `velvet-cli add button --dry-run` | 预览安装计划 |
| `velvet-cli add button --diff` | 比较本地文件与注册表源码 |
| `velvet-cli restore` | 查看和恢复本地备份 |

表中的 `velvet-cli` 可替换为 `pnpm dlx velvet-cli@latest`、`npx velvet-cli@latest`、`yarn dlx velvet-cli@latest` 或 `bunx velvet-cli@latest`。完整参数及冲突处理规则见 [CLI 使用指南](packages/cli/README.md)。

### 方式二 · 安装 npm 组件包（`velvet-kit`）

适合直接导入组件、通过包管理器升级的项目。pnpm 默认安装所需的核心 peer 依赖 `@base-ui/react`、`motion`、`lucide-react`。

```sh
pnpm add velvet-kit
```

在全局样式（如 `src/app/globals.css`）中引入主题样式（内置 Tailwind CSS v4 `@source`，自动扫描组件类名）：

```css
@import "tailwindcss";
@import "velvet-kit/styles.css";
```

按子路径按需导入组件与动效引擎（仅在使用 `calendar`、`carousel`、`chart`、`command`、`dark-mode`、`input-otp`、`resizable` 时才需安装对应可选依赖）：

```tsx
import { Button } from "velvet-kit/button"
import { Dialog, DialogContent, DialogTrigger } from "velvet-kit/dialog"
import { VelvetMotionProvider } from "velvet-kit/motion"
```

<details>
<summary>继续使用 shadcn CLI</summary>

在项目的 `components.json` 中声明 `@velvet` 注册表命名空间：

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-luma",
  "rsc": true,
  "tsx": true,
  "registries": {
    "@velvet": "https://velvet.shishishi.cc/r/{name}.json"
  }
}
```

随后通过 shadcn CLI 安装动效核心与任意组件：

```sh
pnpm dlx shadcn@latest add @velvet/motion
pnpm dlx shadcn@latest add @velvet/button @velvet/dialog
```

</details>

需要全局动效和主题控制时，先安装示例用到的模块，再在应用根部挂载 Provider。

```sh
pnpm dlx velvet-cli@latest add motion dark-mode color-mode
```

```tsx
import { DarkModeProvider } from "@/components/ui/dark-mode"
import { ColorModeProvider } from "@/lib/color-mode"
import { VelvetMotionProvider } from "@/lib/motion"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DarkModeProvider>
      <ColorModeProvider>
        <VelvetMotionProvider reducedMotion="user">
          {children}
        </VelvetMotionProvider>
      </ColorModeProvider>
    </DarkModeProvider>
  )
}
```

各版本的 Registry 源码归档可在 [GitHub Releases](https://github.com/lliooly/velvet-ui/releases) 下载，文件包括 `velvet-ui-registry-<version>.tar.gz`、`.zip`、构建索引 `registry.json`、发布清单及 SHA-256 校验文件。自托管时需要按实际域名配置归档内的 Registry 依赖 URL。

## Velvet Create

打开 [Velvet Create](https://velvet.shishishi.cc/create)，可在浏览器中预览并调整 Velvet、Slate、Bloom、Forest、Ember、Iris 六套设计，也可以自定义主题色、字体、图标库和圆角。

确定设计后，复制工作台生成的命令，使用对应预设创建普通项目或 Monorepo。例如：

```sh
pnpm dlx velvet-cli@latest create --template next --name my-app --preset iris --monorepo
```

已有项目可以使用 `init --preset iris` 切换预设，并在冲突审查中保留自己的样式修改。CLI 将已选设计记录在 UI 包的 `.velvet/config.json` 中。

## 从旧版升级

- **npm 用户**可通过包管理器升级，例如 `pnpm add velvet-kit@1.0.0`，然后检查项目的可选依赖、样式及动效表现。
- **已有 Velvet 或 shadcn 源码项目**可直接运行 `pnpm dlx velvet-cli@latest info` 检查项目配置，再使用 `add <组件> --diff` 审查更新。实际更新使用 `add <组件>`，遇到文件冲突可备份并替换或保留现有文件。
- **项目设计配置**可通过 Velvet Create 生成。切换前建议提交自己的源码修改及 `components.json`，切换时使用 `init --preset <预设名>`。

源码安装始终使用官网实时 Registry；指定 CLI npm 版本只能固定安装工具的版本。需要保留历史组件源码时，请将安装后的文件纳入项目版本控制。详见 [CLI 使用指南](packages/cli/README.md)。

## 特性与模块

- **动效系统（Motion）**。`src/lib/motion.tsx` 统一校准全库物理曲线，避免浮层越界或回弹过冲，并提供方位感知原点（`getSideOffset` / `getSideOrigin`）、液滴展开关键帧、布局隔离与倍速调试。
- **渐进模糊（Progressive Blur）**。`ProgressiveBlur` 通过多层阶梯式 `backdrop-filter` 与遮罩实现四向平滑边缘模糊，无外部依赖，可直接用于 `Navbar` 与滚动容器边界。
- **深色模式（Dark Mode）**。支持浅色、深色与跟随系统三态，提供下拉菜单、单按钮循环与分段切换器三种交互形态；切换时基于 View Transitions API 从点击位置径向扩散，在 `prefers-reduced-motion` 下自动回退。
- **主题色引擎（Theme）**。内置 Neutral、Blue、Violet、Emerald、Amber、Rose、Orange、Cyan 共 8 套 OKLCH 主题色，与明暗模式完全解耦，支持首屏防闪烁脚本、运行时径向换色与静态 CSS 变量导出。
- **国际化（i18n）**。零依赖 String Catalog 方案，具备编译期 Key 校验、原生 `Intl.PluralRules` 复数处理、富文本组件插槽、数字/货币/日期/相对时间格式化、词典按需加载、Next.js SSR 辅助及自动 RTL。

四档内置弹簧预设如下：

| 预设 | Stiffness | Damping | Mass | 适用场景 |
| --- | --- | --- | --- | --- |
| `gentle` | 170 | 23 | 1.00 | 默认丝滑阻尼、页面与大面积容器过渡 |
| `velvet` | 200 | 24 | 0.95 | 弹窗、抽屉、共享 `layoutId` 变形与浮层 |
| `snappy` | 240 | 25 | 0.90 | 按钮、开关、选项卡等高频交互控件 |
| `micro` | 280 | 27 | 0.85 | 徽章、提示气泡、图标状态等轻量微反馈 |

组件按四阶段组织，全部源码位于 `src/components/ui/`：

| 阶段 | 数量 | 包含组件 |
| --- | --- | --- |
| Phase 1 · 基础与表单 | 13 | `badge`、`button`、`checkbox`、`input`、`progress`、`radio-group`、`skeleton`、`slider`、`spinner`、`switch`、`textarea`、`toggle`、`toggle-group` |
| Phase 2 · 浮层与弹出 | 12 | `alert-dialog`、`combobox`、`command`、`context-menu`、`dialog`、`drawer`、`dropdown-menu`、`hover-card`、`popover`、`select`、`sheet`、`tooltip` |
| Phase 3 · 导航与布局 | 15 | `accordion`、`aspect-ratio`、`breadcrumb`、`card`、`carousel`、`collapsible`、`menubar`、`navbar`、`navigation-menu`、`pagination`、`resizable`、`scroll-area`、`separator`、`sidebar`、`tabs` |
| Phase 4 · 反馈与数据 | 15 | `alert`、`avatar`、`button-group`、`calendar`、`chart`、`empty`、`field`、`input-group`、`input-otp`、`item`、`kbd`、`label`、`native-select`、`table`、`toast` |
| AI Elements · 智能体与对话 | 21 | `checkpoint`、`code-block`、`confirmation`、`context`、`conversation`、`file-tree`、`message`、`model-selector`、`plan`、`prompt-input`、`prompt-suggestions`、`queue`、`reasoning`、`shimmer`、`sources`、`stack-trace`、`subagent`、`task`、`terminal`、`test-results`、`tool-call` |

## 从源码构建

需要 **Node.js 20.19+**（推荐 **24 LTS**）、**pnpm 12.4+** 和 Git。

```sh
git clone https://github.com/lliooly/velvet-ui.git
cd velvet-ui
pnpm install
pnpm dev
```

常用构建与校验命令：

```sh
pnpm registry:build     # 根据 registry.json 构建 public/r/*.json
pnpm templates:build    # 生成 10 套压缩项目模板
pnpm registry:live      # 重新验证线上预设、模板、注册表索引和组件内容，失败后每 10 秒重试，总计最多 3 分钟
pnpm registry:validate  # 使用 shadcn CLI 校验注册表结构
pnpm registry:check     # 核对清单完整性、文档导航覆盖及 public/r 零漂移
pnpm demos:check        # 校验全部单一事实来源示例文件与注册映射零漂移
pnpm cli:test           # CLI 与线上资源校验逻辑的自动化测试
pnpm cli:check          # 测试 CLI 并检查 npm 打包文件清单
pnpm pkg:build          # 构建 npm 包 velvet-kit（输出至 dist/package/）
pnpm pkg:check          # 校验子路径导出、相对 ESM 路径、"use client" 与 styles.css
pnpm check              # lint、typecheck、示例、Registry、CLI 与 npm 包全量检查
pnpm build              # 生成 Registry、模板，再构建 Next.js 生产文档站
pnpm release:prepare    # 生成离线注册表归档、清单、校验和与发布说明（输出至 dist/）
```

仓库采用单一事实来源架构：`src/lib/`、`src/hooks/` 与 `src/components/ui/` 直接驱动文档站演示，同时经 `registry.json` 生成 `public/r/*.json`。每次 Push 到 `main` 与提交 PR 均会触发并行 CI 流水线（ESLint、TypeScript、Registry 校验与零漂移检测、Next.js 生产构建）；推送 `vX.Y.Z` 标签或手动触发 Release 工作流会自动完成全量验证并发布带校验和的 GitHub Release。参与开发请参见 [贡献指南](CONTRIBUTING.md)。

### Registry 依赖与部署

在源清单的 `registryDependencies` 中填写 Velvet 条目名（如 `["motion", "button"]`）。使用 `pnpm registry:build` 将名称转换为完整 URL，保证原生 shadcn CLI 也能安装。不要直接用 `shadcn build` 覆盖 `public/r`，否则裸名称可能指向上游组件。更新组件后，提交生成的 JSON 供 CI 校验。

正式发布前，工作流会核对生产站的注册表索引、所有条目 JSON、基础预设及 10 套模板。内容不一致时，等待部署与 CDN 更新后重新运行工作流。草稿和预发布跳过生产站核对。

### Velvet CLI 开发与发布

在仓库根目录执行 `node packages/cli/index.mjs --help` 和 `pnpm cli:test`。本地 CLI 默认访问线上注册表。

根目录 `package.json` 的 `version` 统一管理 Velvet UI、`velvet-kit` 和 `velvet-cli` 的版本。即使只修改组件，两个 npm 包也使用同一个新版本一起发布。官网 CLI 文档直接读取根版本。

执行 `pnpm release:version minor` 可从 `1.0.0` 升到 `1.1.0`。也可以使用 `patch`、`major` 或指定具体版本。命令会同步 CLI 和 README，不会提交或创建标签。手动修改根版本后，运行 `node scripts/sync-cli-version.mjs` 即可同步。

发布流程、线上验证、首次 npm 授权及失败重试方法见 [发布维护指南](docs/releasing.md)。参与开发还可参考 [贡献指南](CONTRIBUTING.md)、[Velvet Create 设计与验收](docs/velvet-create.md) 和 [模板维护说明](templates/README.md)。

## 致谢与许可

感谢 [shadcn/ui](https://ui.shadcn.com/) 的开放注册表设计，感谢 [Base UI](https://base-ui.com/)、[Motion](https://motion.dev/)、[Tailwind CSS](https://tailwindcss.com/)、[Lucide](https://lucide.dev/) 与 [Next.js](https://nextjs.org/) 生态提供的基础设施。

本项目采用 [MIT](LICENSE) 许可协议开源。安全问题披露见 [安全政策](SECURITY.md)，社区协作请遵守 [行为准则](CODE_OF_CONDUCT.md)。
