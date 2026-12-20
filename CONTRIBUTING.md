# 贡献指南

感谢你考虑参与 Velvet UI。贡献前请花一分钟了解仓库约定与验证流程，保持组件质量与注册表产物一致。

## 开发环境

需要 **Node.js 20.19+**（推荐 **Node.js 24 LTS**）和 **pnpm 12.4+**（已在 `package.json` 的 `packageManager` 字段中声明）。

```sh
pnpm install
pnpm dev
```

## 单一事实来源与注册表约定

- `src/components/ui/`、`src/lib/`、`src/hooks/` 同时作为文档站源码与 shadcn Registry 源码，不要维护重复拷贝。
- 任何对 `src/components/ui/`、`src/lib/`、`src/hooks/` 或各 `registry.json` 的修改，提交前必须重新生成并提交构建产物：

```sh
pnpm registry:build
pnpm registry:validate
pnpm registry:check
```

- 新增组件或系统模块时，请同步更新：
  1. 对应目录下的 `registry.json`；
  2. 文档元数据（`src/data/docs-nav.ts`、`src/data/components*.ts`）与交互示例；
  3. 在源清单中以 Velvet 条目名声明 `registryDependencies`，覆盖源码所依赖的共享 UI、Hook 和系统模块；
  4. 重新执行 `pnpm registry:build` 生成 `public/r/*.json`。新增 UI 条目时使用 `node scripts/sync-cli-version.mjs` 同步 CLI 离线组件清单。

## CLI、预设与模板

- CLI 源码位于 `packages/cli/`，可通过 `node packages/cli/index.mjs --help` 本地查看命令。CLI 默认访问线上 Registry，自动化测试通过 `pnpm cli:test` 执行。
- 官网 Create 工作台与 CLI 共用 `packages/cli/design.mjs`。更新具名预设、字体、图标或短码时，需要同步检查工作台预览及真实项目安装。设计协议见 [Velvet Create 设计与验收](docs/velvet-create.md)。
- 基础预设位于 `public/presets/velvet.json`。模板源码位于 `templates/`，构建时生成 `public/templates/*.json.gz`。相关变更应覆盖单应用和 Monorepo，具体测试范围见 [模板维护说明](templates/README.md)。
- CLI 修改需检查已有项目、新建项目、工作区路径和冲突恢复。涉及安装引擎时，验证失败后的源码、配置与锁文件恢复，并通过 `pnpm cli:test`。
- 更新 shadcn 依赖时，按照 [CLI 维护说明](packages/cli/README.md#installer-maintenance) 核对上游内部 API 兼容性。

## 动效与交互规范

- 优先使用 `src/lib/motion.tsx` 中的 `velvetSprings`（`gentle` / `velvet` / `snappy` / `micro`）、`velvetEase` 与 `velvetDuration`，避免在组件中散落未校准的硬编码物理参数。
- 所有动画组件必须尊重 `prefers-reduced-motion`（经由 `VelvetMotionProvider` 或显式降级），并在浅色、深色以及不同主题色下验证视觉对比度。
- 保持 Base UI（`@base-ui/react`）原生可访问性属性、键盘导航与焦点管理不被破坏。
- 涉及指针和手势时，检查鼠标、键盘与触摸设备，特别是轻触、滚动、拖拽、触摸取消，以及组件卸载后的状态清理。

## 提交与验证

提交信息采用 [Conventional Commits](https://www.conventionalcommits.org/)，例如：

- `feat(ui): add radial reveal option to sheet`
- `fix(motion): guard rapid exit transition in popover`
- `docs(readme): update registry installation snippet`
- `fix(cli): preserve workspace aliases when installing components`
- `chore(ci): bump checkout action`

提交 PR 前请在本地运行完整检查：

```sh
pnpm check
pnpm build
```

`pnpm check` 会依次执行 ESLint、Next.js 路由类型生成与 TypeScript 类型检查、示例校验、Registry 结构与零漂移检查、CLI 测试与打包文件检查、`velvet-kit` 构建与导出校验。`pnpm build` 会生成 Registry、模板以及生产文档站。

可按变更范围单独执行 `pnpm cli:test`、`pnpm demos:check` 或 `pnpm registry:check`。用户可见变更请同步相关文档，并记录到 `CHANGELOG.md`。

## 依赖与维护

- 新增外部依赖时，请在 PR 说明中注明用途、体积影响及开源许可。
- npm 依赖与 GitHub Actions 由 `.github/dependabot.yml` 每日检查更新，所有依赖 PR 需通过 CI 校验后再合并。
- Velvet UI、`velvet-kit` 和 `velvet-cli` 共用发行版本，统一从根目录 `package.json` 同步。发布流程及故障处理见 [发布维护指南](docs/releasing.md)。

## 问题反馈

- Bug 反馈与功能建议请使用仓库的 [Issue 模板](https://github.com/lliooly/velvet-ui/issues/new/choose)。
- 安全漏洞请勿公开提交 Issue，详见 [安全政策](SECURITY.md)。
- 参与讨论与协作请遵守 [行为准则](CODE_OF_CONDUCT.md)。
