# 安全政策

## 支持版本

仅为最新正式发布的次要版本系列提供安全修复。更早的版本系列不再维护。

## 报告漏洞

请勿通过公开 Issue 披露尚未修复的安全漏洞。

请通过 [GitHub 私密漏洞报告](https://github.com/lliooly/velvet-ui/security/advisories/new) 联系维护者，并提供以下信息：

- 受影响的组件、系统模块、Registry、预设、模板或 CLI 命令；
- Velvet UI、`velvet-cli` 或 `velvet-kit` 版本，以及相关提交哈希（如有）；
- 最小复现步骤、触发条件与潜在影响范围；
- 如有修复建议或补丁思路，欢迎一并附上。

维护者会在收到报告后尽快确认、评估并在修复完成后协调披露。

## 依赖与供应链维护

- 仓库使用 `.github/dependabot.yml` 每日检查 npm 依赖与 GitHub Actions 版本更新。
- GitHub Actions 工作流采用完整 commit SHA 固定第三方 Action 版本，并遵循最小权限原则（`permissions`）。
- 每次正式 Release 均附带 `SHA256SUMS.txt`、独立 `.sha256` 与 `RELEASE-MANIFEST.json`，便于部署前核验发布包完整性。
- 正式发布前验证生产站的 Registry、预设和模板内容，并通过 GitHub Actions 发布 npm 包及生成 provenance。
