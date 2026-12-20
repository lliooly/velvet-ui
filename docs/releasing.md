# 发布维护指南

Velvet UI 官网、`velvet-kit`、`velvet-cli` 使用同一个 SemVer 发行版本。正式发布需要同时确认 npm 包与官网实时 Registry、基础预设、项目模板的可用性。

## 版本准备

根目录 `package.json` 是发行版本的唯一来源。使用以下任一命令更新版本。

```sh
pnpm release:version patch
pnpm release:version minor
pnpm release:version major
```

也可以指定完整版本，例如 `pnpm release:version 1.1.0`。命令会同步 CLI 的 `package.json`、README 版本标记及 CLI 离线组件清单 `ui-names.json`。手动修改根版本后，可执行 `node scripts/sync-cli-version.mjs` 同步。官网 CLI 文档及 `velvet-kit` 构建脚本直接读取根版本。

维护时遵循以下约定。

- 即使只有组件或模板发生变更，两个 npm 包也统一升版。
- 模板新项目的初始版本、设计短码协议版本及依赖版本按各自用途管理。
- 在 `CHANGELOG.md` 增加对应发行版本的更新记录。正式发布前将「待发布」替换为实际发布日期，并同步底部版本对比链接。发布脚本会提取该版本的小节生成 GitHub Release Notes。

已发布的 Git 标签用于追溯 npm 包的真实源码。1.0.0 的标签仍指向实际发布提交 `e762ad3`，重建后的主干使用源码树完全一致的提交 `857770c` 作为该版本的历史边界。发布脚本会识别可达标签或源码树一致的历史提交，在此基础上生成版本对比链接。自 1.0.0 起的下一版更新日志，应使用 `857770c` 作为对比起点，之后的常规发行版本继续使用对应版本标签。

## 本地质量检查

确认本次变更涉及的源码、文档、注册表、CLI 及模板均已纳入准备发布的 Git 提交。正式发布前运行：

```sh
pnpm registry:build
pnpm check
pnpm build
pnpm release:prepare
```

| 命令 | 检查或产物 |
| --- | --- |
| `pnpm registry:build` | 更新受 Git 跟踪的 `public/r/*.json` |
| `pnpm check` | ESLint、路由类型与 TypeScript、示例、Registry、CLI 测试和包构建校验 |
| `pnpm build` | 生成 Registry、模板下载文件及 Next.js 生产站 |
| `pnpm release:prepare` | 在 `dist/release-<version>/` 生成 Registry 归档、清单、校验和及 Release Notes |

CLI 回归测试可单独执行 `pnpm cli:test`。修改模板或预设时，按 [Velvet Create 验收说明](velvet-create.md) 和 [模板维护说明](../templates/README.md) 检查真实安装效果。正式发布前，尤其应测试普通项目、Monorepo、不同操作系统，以及 pnpm、npm、Yarn、Bun 的用户入口。

## 官网部署

Vercel 按 `vercel.json` 执行 `pnpm build`，部署以下资源。

| 路径 | 内容 |
| --- | --- |
| `/r/registry.json` | Registry 索引 |
| `/r/<name>.json` | 组件、Hook 和系统模块 |
| `/presets/velvet.json` | 基础设计预设 |
| `/templates/<id>.json.gz` | 10 套压缩项目模板 |

部署完成后，从准备发布的版本执行：

```sh
pnpm registry:live
```

校验器比较线上资源与当前源码及生成的 Registry 内容。遇到旧缓存、资源缺失或网络异常，会每隔 10 秒重新检查，等待窗口最长 3 分钟。每次通过必须来自完整的一轮资源校验。

## npm 首次发布与授权

`velvet-cli` 是独立的公开 npm 包。新的包需要先完成首次发布或暂存注册，才能在 npm 后台配置对应的 OIDC Trusted Publisher。发布前使用 npmjs.org 或 `npm view velvet-cli --registry=https://registry.npmjs.org` 检查包名状态，同时确认维护者账户已启用 2FA。

### 首次自动发布

现有 GitHub Release 工作流支持通过仓库 Secret `NPM_TOKEN` 完成首次认证。准备正式发布时，登录 [npmjs.org](https://www.npmjs.com/)，从账户菜单进入 Access Tokens，生成临时 Granular Access Token。

| 配置项 | 建议值 |
| --- | --- |
| Token 名称 | `velvet-cli-first-release` |
| 有效期 | 1 天 |
| Packages and scopes 权限 | Read and write (publish and stage) |
| Select Packages | All Packages（首次发布时新包可能无法单独选择） |
| Bypass two-factor authentication | 开启 |
| Organizations 权限 | No access |

将 Token 添加到 [Velvet UI 仓库的 Actions Secrets](https://github.com/lliooly/velvet-ui/settings/secrets/actions)，Secret 名称为 `NPM_TOKEN`。工作流会在发布步骤使用该凭据，并在执行结束后删除临时 npm 配置。通过 GitHub Secret 提供凭据，避免将 Token 写入源码或提交记录。

首次发布成功后撤销该临时 Token，并删除 GitHub 中对应的 Secret。详情见 [npm Token 配置文档](https://docs.npmjs.com/creating-and-viewing-access-tokens/)。

如果希望通过交互式认证完成首次注册，也可以使用 npm 的 [Staged Publishing](https://docs.npmjs.com/staged-publishing/)。暂存新包会创建公开的 `0.0.0-stage` 占位版本，正式版本需由维护者通过 2FA 审核后才可安装。本指南的常规发布流程沿用 GitHub Actions 的直接发布命令。

### 配置 OIDC Trusted Publishing

在首次发布成功后、下一次正式发布的时间窗口内，进入 npmjs.org 的 `velvet-cli` 包页面，在 Settings → Trusted Publishing 中选择 GitHub Actions，并填写以下信息。

| 配置项 | 值 |
| --- | --- |
| Organization or user | `lliooly` |
| Repository | `velvet-ui` |
| Workflow filename | `release.yml` |
| Environment name | 留空 |
| Direct publishing / Allow npm publish | 开启 |

新建的 Trusted Publisher 配置需在 48 小时内完成首次成功发布，随后绑定到仓库身份。若配置超时失效，需重新创建并在有效期内发布。正式使用前，也确认 `velvet-kit` 已有对应的有效配置。

仓库的 `.github/workflows/release.yml` 已配置 `id-token: write`，在 GitHub-hosted runner 使用 Node.js 24 并更新 npm，发布时启用 provenance。两个包的授权配置均验证成功后，可在 npm 包 Settings 的 Publishing access 中选择要求 2FA 并禁止传统 Token 发布。

详情见 [npm Trusted Publishing 官方文档](https://docs.npmjs.com/trusted-publishers/)。

## 创建正式发行版本

1. 确认根版本、CLI 版本和更新日志一致，完成本地质量检查。
2. 确认 npmjs.org 的两个包均有发布授权。首次发布 `velvet-cli` 时，按上文准备临时 Token；后续发布使用配置好的 OIDC Trusted Publisher。
3. 提交并部署目标版本，确认生产官网及 `pnpm registry:live` 校验通过。
4. 为同一提交创建并推送匹配的 Git 标签，例如版本 1.0.0 对应 `v1.0.0`。
5. 在 GitHub Actions 的 Release 页面确认发布结果，再检查对应的 GitHub Release 和 npm 包版本。

Release 工作流从标签检出源码，验证版本后执行完整质量检查与生产构建，生成并校验 Registry 归档。正式版本通过线上资源校验后才会发布两个 npm 包，然后创建或更新 GitHub Release。

手动触发 Release 工作流时，应选择已存在的版本标签。开启 `draft` 会生成草稿 GitHub Release。预发布版本使用对应的 npm 发行通道，例如 `beta`；正式版本使用 `latest`。草稿及预发布跳过正式官网资源校验，草稿同时跳过 npm 发布。

### 发布后验证

在独立测试目录运行真实的 npm 包和官网资源链路。以下以 1.0.0 为例。

```sh
pnpm dlx velvet-cli@1.0.0 --version
pnpm dlx velvet-cli@1.0.0 create --template vite --name velvet-smoke --preset velvet --yes
cd velvet-smoke
pnpm dlx velvet-cli@1.0.0 add button dialog --dry-run
pnpm dlx velvet-cli@1.0.0 add button dialog
pnpm dlx velvet-cli@latest --version
```

另选一个 React 19、Tailwind CSS v4 测试项目安装 `velvet-kit@1.0.0`，根据 README 引入样式并验证组件导入、类型检查和页面渲染。核对官网的 Create 工作台命令、组件文档及两个 npm 包的 `latest` 标签。

## 发布故障处理

- **官网内容不一致**。确认 Vercel 已部署目标提交，等待 CDN 更新，再执行 `pnpm registry:live` 并重跑 Release 工作流。
- **npm 发布授权失败**。核实 Trusted Publishing 配置或 `NPM_TOKEN` 对目标包的权限，解决认证问题后重跑同一标签的工作流。
- **仅一个 npm 包成功发布**。重跑同一标签时，工作流会检测并跳过已经存在的包版本，再尝试发布剩余包。
- **已发布版本存在源码缺陷**。修复后通过版本同步流程发布新版本，以便 Git 标签、npm 包和更新日志均可追溯。

发布归档保存在 GitHub Release，可使用 `SHA256SUMS.txt` 校验文件完整性。CLI 当前从官网实时读取 Registry、预设和模板，历史 CLI npm 版本也访问同一线上资源。
