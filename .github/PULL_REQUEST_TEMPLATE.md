## Summary

<!-- 简要说明本次 PR 解决的问题或新增的能力 -->

## Change Type

- [ ] Bug fix (`fix`)
- [ ] New component or feature (`feat`)
- [ ] Motion / System module update
- [ ] Documentation (`docs`)
- [ ] CI / Build / Tooling (`chore` / `ci`)

## Affected Items

<!-- 列出受影响的组件、系统模块或注册表条目，如无请填 N/A -->

-

## Verification Checklist

- [ ] 若修改了 `src/components/ui/`、`src/lib/`、`src/hooks/` 或 `registry.json`，已运行 `pnpm registry:build` 并提交更新后的 `public/r/*.json`
- [ ] `pnpm check`（`lint` + `typecheck` + `registry:validate` + `registry:check`）全部通过
- [ ] `pnpm build` 通过
- [ ] 若涉及 UI / 动效修改，已检查浅色模式、深色模式与 `prefers-reduced-motion` 表现
