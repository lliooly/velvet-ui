# Velvet UI 项目模板

每个框架各有一份单应用模板和一份 Monorepo 模板。

| 框架 | CLI 参数 | 模板目录 |
| --- | --- | --- |
| Next.js | `--template next` | `next-app`、`next-monorepo` |
| Vite | `--template vite` | `vite-app`、`vite-monorepo` |
| TanStack Start | `--template start` | `start-app`、`start-monorepo` |
| React Router | `--template react-router` | `react-router-app`、`react-router-monorepo` |
| Astro | `--template astro` | `astro-app`、`astro-monorepo` |

网站构建会运行 `pnpm templates:build`，将每套模板写入 `public/templates/<id>.json.gz`。CLI 从 Velvet 官网下载所选模板，解压到临时目录交给安装引擎，使用后清理。发布前的 `pnpm registry:live` 会对比线上模板内容和本地源文件。生成的下载文件不纳入 Git。

框架入口保留在模板内。CLI 完成组件安装后，将 `packages/cli/velvet-example.tsx` 写到应用的 `app/` 或 `src/` 目录，并按 `components.json` 调整导入路径。可在开发站点 `/starter` 预览同一份示例。

## 维护与验证

- 修改框架配置时同步检查对应的普通项目与 Monorepo 模板，以及 CLI 识别使用的工作区路径、样式文件和别名。
- 确保模板能安装依赖并启动应用，支持 pnpm、npm、Yarn、Bun 的项目创建方式。Monorepo 还应验证应用对共享 UI 包的导入和组件更新。
- 模板生成及安装相关变更执行 `pnpm cli:test`。正式发布时检查每个模板的真实安装和线上资源，详见 [发布维护指南](../docs/releasing.md)。

模板基于 [shadcn/ui](https://github.com/shadcn-ui/ui/tree/b19754fa65a9b47d361d1c4c3d4167505fdaf41c/templates) 修改。每份模板保留上游 MIT 许可。
