# Velvet UI 项目模板

每个框架各有一份单应用模板和一份 Monorepo 模板。目录名与安装引擎的 templateDir 一致。CLI 在仓库内直接读取此目录，发布后通过 Git 从 lliooly/velvet-ui 默认分支获取所选目录。

框架入口保留在模板内。CLI 完成组件安装后，将 packages/cli/velvet-example.tsx 写到应用的 app 或 src 目录，并按 components.json 调整导入路径。可在开发站点 /starter 预览同一份示例。

模板基于 [shadcn/ui](https://github.com/shadcn-ui/ui/tree/b19754fa65a9b47d361d1c4c3d4167505fdaf41c/templates) 修改。每份模板保留上游 MIT 许可。
