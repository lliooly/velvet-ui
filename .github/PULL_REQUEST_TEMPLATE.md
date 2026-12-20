## Summary

<!-- 简要说明本次 PR 解决的问题或新增的能力 -->

## Change Type

- [ ] Bug fix (`fix`)
- [ ] New component or feature (`feat`)
- [ ] Motion / System module update
- [ ] CLI / Registry
- [ ] Velvet Create / Presets / Templates
- [ ] Documentation (`docs`)
- [ ] CI / Build / Tooling (`chore` / `ci`)

## Affected Items

<!-- 列出受影响的组件、系统模块、CLI 命令、预设或模板，如无请填 N/A -->

-

## Verification Checklist

- [ ] 若修改了 `src/components/ui/`、`src/lib/`、`src/hooks/` 或 `registry.json`，已运行 `pnpm registry:build` 并提交更新后的 `public/r/*.json`
- [ ] 若新增 UI 条目，已同步 CLI 离线组件清单 `packages/cli/ui-names.json`
- [ ] `pnpm check`（Lint、TypeScript、示例、Registry、CLI、npm 包）全部通过
- [ ] `pnpm build` 通过
- [ ] 若涉及 UI / 动效修改，已检查浅色模式、深色模式、鼠标、键盘、触摸交互及 `prefers-reduced-motion` 表现
- [ ] 若涉及 CLI、预设或模板，已运行 `pnpm cli:test` 并验证相关安装与恢复流程
- [ ] 已更新受影响的用户文档及 `CHANGELOG.md`
