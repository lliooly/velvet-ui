# Velvet UI 项目模板

每个框架各有一份单应用模板和一份 Monorepo 模板。目录名与安装引擎的 templateDir 一致。网站构建会运行 `pnpm templates:build`，将每套模板单独写入 `public/templates/<id>.json.gz`。CLI 从 Velvet 官网下载所选模板，解压到临时目录交给安装引擎，使用后清理。发布前的 `pnpm registry:live` 会对比线上内容和本地源文件。

框架入口保留在模板内。CLI 完成组件安装后，将 packages/cli/velvet-example.tsx 写到应用的 app 或 src 目录，并按 components.json 调整导入路径。可在开发站点 /starter 预览同一份示例。

模板基于 [shadcn/ui](https://github.com/shadcn-ui/ui/tree/b19754fa65a9b47d361d1c4c3d4167505fdaf41c/templates) 修改。每份模板保留上游 MIT 许可。
