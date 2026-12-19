<div align="center">
  <img src="src/app/icon.svg" alt="Velvet UI" width="96" height="96">
  <h1>Velvet UI</h1>
  <p>为 shadcn/ui 注入物理弹簧与克制微交互</p>
  <p><strong><!-- velvet-version -->1.0.0</strong> · 85 个注册表条目 · Base UI · Motion · Tailwind CSS v4</p>
  <p><a href="https://velvet.shishishi.cc">在线文档</a> · <a href="#安装">快速安装</a> · <a href="#特性与模块">系统与组件</a> · <a href="#从源码构建">从源码构建</a> · <a href="CHANGELOG.md">更新记录</a></p>
</div>

Velvet UI 是基于 **Base UI**（`@base-ui/react`）、**Motion**（`motion/react`）与 **Tailwind CSS v4** 构建的 shadcn/ui 动效组件注册表。所有组件围绕「流动、微弹、克制」的物理手感打磨，在保留无障碍交互与可拷贝源码特性的同时，提供 76 个文档化 UI / AI 组件、5 个系统级模块、中英双语文档站与实时 Motion Lab 调试器。

## 功能概览

- 提供 21 个面向 AI 对话与 Agent 工作流的 **AI Elements** 组件（`conversation`、`message`、`prompt-input`、`reasoning`、`plan`、`tool-call`、`subagent`、`terminal`、`file-tree`、`code-block` 等），并扩展 `VelvetSpringCollapse` 与 `useVelvetAutoCollapse` 动效原语。
- 完整覆盖基础四阶段共 55 个 UI 组件、21 个 AI Elements 组件，以及 `Progressive Blur`、`Dark Mode`、`Color Mode Picker`、`Locale Switcher` 4 个系统 UI 原语。
- 提供统一动效核心 `VelvetMotionProvider`，内置 `gentle`、`velvet`、`snappy`、`micro` 四档准临界阻尼弹簧预设，支持精确 `timeScale` 慢放校准、手势拖拽、`VelvetLayoutGuard` 与 `prefers-reduced-motion` 自动降级。
- 内置完整系统模块：四向多层渐进模糊、View Transitions API 径向深色模式、8 套明暗解耦 OKLCH 主题色板，以及零依赖强类型 String Catalog 国际化方案（支持 `Intl` 复数、富文本插槽、格式化与 RTL）。
- 注册表全部 85 个条目以 `src/` 为单一事实来源，自动同步输出 `public/r/*.json`（兼容 shadcn CLI v4）与 `velvet-kit` npm 包（94 个子路径导出），配套 Next.js 16 + Turbopack 双语文档站、89 个单一事实来源示例与全自动 OIDC Release 流水线。

完整变更详见 [更新记录](CHANGELOG.md)，注册表入口定义见 [registry.json](registry.json)。

## 安装

需要 **React 19、Tailwind CSS v4、Base UI（`@base-ui/react`）与 Motion（`motion`）**，兼容 **shadcn CLI v4**（默认样式 `base-luma`，图标库 `lucide`）。

注册表共包含 **85 个独立条目**，可按需单独安装：

| 类别 | 数量 | 说明与代表条目 |
| --- | --- | --- |
| `registry:lib` | 4 | 核心引擎与工具：`motion`、`theme-transition`、`color-mode`、`i18n` |
| `registry:hook` | 1 | 响应式视口 Hook：`use-mobile`（供 `sidebar` 等布局组件复用） |
| `registry:ui` | 80 | 55 个基础 UI 组件、21 个 AI Elements 组件与 4 个系统控件：`progressive-blur`、`dark-mode`、`color-mode-picker`、`locale-switcher` |

### 方式一：通过 pnpm 直接安装（`velvet-kit`）

无需配置 Token 或 `.npmrc`，任何项目一句命令即可安装与升级（pnpm 默认自动补齐核心 peer 依赖 `@base-ui/react`、`motion`、`lucide-react`）：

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

### 方式二：通过 Velvet CLI 安装源码

已有 shadcn `components.json` 的项目可以跳过初始化。Velvet CLI 默认使用 Base UI 和 Velvet 预设，无需配置注册表地址。

```sh
pnpm dlx velvet-cli@latest init
pnpm dlx velvet-cli@latest add stack-trace code-block
# 使用 npm
npx velvet-cli@latest add stack-trace code-block
```

直接运行 `pnpm dlx velvet-cli@latest add` 可搜索并多选组件。加上 `--dry-run` 可预览安装内容。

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

若需离线部署或自托管私有注册表，可在 [GitHub Releases](https://github.com/lliooly/velvet-ui/releases) 下载 `velvet-ui-registry-<version>.tar.gz` 或 `.zip` 归档。同页提供独立 `.sha256`、汇总 `SHA256SUMS.txt`、构建索引 `registry.json` 以及记录提交哈希与全部条目摘要的 `RELEASE-MANIFEST.json`。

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
pnpm registry:live      # 重新验证线上预设、模板、注册表索引和组件内容，失败后每 10 秒重试，总计最多 3 分钟
pnpm registry:validate  # 使用 shadcn CLI 校验注册表结构
pnpm registry:check     # 核对清单完整性、文档导航覆盖及 public/r 零漂移
pnpm demos:check        # 校验全部单一事实来源示例文件与注册映射零漂移
pnpm pkg:build          # 构建 npm 包 velvet-kit（输出至 dist/package/）
pnpm pkg:check          # 校验子路径导出、相对 ESM 路径、"use client" 与 styles.css
pnpm check              # 依次执行 lint、typecheck、registry 与 package 全量检查
pnpm build              # 先生成 Registry，再构建 Next.js 生产文档站
pnpm release:prepare    # 生成离线注册表归档、清单、校验和与发布说明（输出至 dist/）
```

仓库采用单一事实来源架构：`src/lib/`、`src/hooks/` 与 `src/components/ui/` 直接驱动文档站演示，同时经 `registry.json` 生成 `public/r/*.json`。每次 Push 到 `main` 与提交 PR 均会触发并行 CI 流水线（ESLint、TypeScript、Registry 校验与零漂移检测、Next.js 生产构建）；推送 `vX.Y.Z` 标签或手动触发 Release 工作流会自动完成全量验证并发布带校验和的 GitHub Release。参与开发请参见 [贡献指南](CONTRIBUTING.md)。

### Registry 依赖与部署

在源清单的 `registryDependencies` 中填写 Velvet 条目名（如 `["motion", "button"]`）。使用 `pnpm registry:build` 将名称转换为完整 URL，保证原生 shadcn CLI 也能安装。不要直接用 `shadcn build` 覆盖 `public/r`，否则裸名称可能指向上游组件。更新组件后，提交生成的 JSON 供 CI 校验。

正式发布前，工作流会核对生产站的索引和每个组件 JSON。内容不一致时，等部署和 CDN 刷新完成后重跑工作流。草稿和预发布跳过生产站核对。

### Velvet CLI 开发与发布

在仓库根目录执行 `node packages/cli/index.mjs --help` 和 `pnpm cli:check`。本地 CLI 默认访问线上注册表。

根目录 `package.json` 的 `version` 统一管理 Velvet UI、`velvet-kit` 和 `velvet-cli` 的版本。即使只修改组件，两个 npm 包也使用同一个新版本一起发布。官网 CLI 文档直接读取根版本。

执行 `pnpm release:version minor` 可从 `1.0.0` 升到 `1.1.0`。也可以使用 `patch`、`major` 或指定具体版本。命令会同步 CLI 和 README，不会提交或创建标签。手动修改根版本后，运行 `node scripts/sync-cli-version.mjs` 即可同步。

提交两个 `package.json` 和更新后的注册表，部署 `public/r` 后推送一个匹配的 `vX.Y.Z` 标签。`release.yml` 使用相同的 npm 发布通道发布两个包，重跑时会跳过已发布的版本。首次发布前确认两个包均已授权该工作流，或配置具有两个包发布权限的 `NPM_TOKEN`。

## 致谢与许可

感谢 [shadcn/ui](https://ui.shadcn.com/) 的开放注册表设计，感谢 [Base UI](https://base-ui.com/)、[Motion](https://motion.dev/)、[Tailwind CSS](https://tailwindcss.com/)、[Lucide](https://lucide.dev/) 与 [Next.js](https://nextjs.org/) 生态提供的基础设施。

本项目采用 [MIT](LICENSE) 许可协议开源。安全问题披露见 [安全政策](SECURITY.md)，社区协作请遵守 [行为准则](CODE_OF_CONDUCT.md)。
