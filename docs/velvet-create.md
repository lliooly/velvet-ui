# Velvet Create 设计与验收

## 用户路径

官网从导航进入独立工作台 `/create`。左侧为独立滚动的配置面板，窄屏切换为抽屉。顶部提供撤销、重做、智能随机、重置和创建项目。右侧切换 Components、Dashboard、Authentication、Settings、AI Chat，支持独立明暗模式、桌面自适应、768px 平板、390px 手机和全屏。预览宽度驱动场景布局，切换场景与尺寸保留设计。锁定的字段不参与随机。仅在当前页面保存历史，刷新后恢复 Velvet。无分享按钮、URL 配置、账户同步或本地持久化。

创建弹窗区分新项目与已有项目。新项目选择 Next.js、Vite、Astro、TanStack Start 或 React Router，设置项目名及 Monorepo。已有项目在目标目录初始化。pnpm、npm、Yarn、Bun 分别生成对应的一次性执行命令。复制命令只传递具名预设或短码。CLI 保持英文。

## 共用设计数据

| 名称 | 主题 | 正文 | 定位 |
| --- | --- | --- | --- |
| Velvet | Default | Inter | 现有官网 |
| Slate | Blue | Geist | 企业 SaaS |
| Bloom | Rose | DM Sans | 柔和 |
| Forest | Emerald | Manrope | 自然 |
| Ember | Orange | Plus Jakarta Sans | 活力 |
| Iris | Violet | Space Grotesk | 科技与 AI |

- 基础色支持 Neutral、Slate、Gray、Zinc、Stone。主题支持默认、17 个彩色预设和自定义 HEX、OKLCH。取色器和文本输入共用校验，生成明暗两套主题。
- Sans、Heading、Mono 独立选择，标题默认跟随正文。精选字体使用 Fontsource，按需引入，支持系统字体和保留用户字体。
- 图标支持 Lucide、Tabler、Phosphor、Hugeicons、Remix。通过 AST 修改源码，不附加 Velvet 运行时。缺失映射时保留原图标与依赖并提示。
- 六个固定档位为 0、4、6、8、12、16px。现有 Velvet 的 10px 作为原始默认值保留，不开放自由输入。
- 位打包与 Base62 分版本解码。字段顺序、枚举编号和精度按版本冻结。具名预设优先，短码仅用于命令，无服务器查询。短码不包含项目名、框架或本机路径。

## CLI 与数据所有权

`init`、`create`、首次 `add` 先选官方预设或 Custom。显式 `--preset` 支持名称和短码。`--defaults`、`--yes` 及非交互模式使用默认值，已有项目沿用已保存设置。后续 `add` 读取 UI 包的 `.velvet/config.json`，可提交 Git。普通项目使用根目录。保留 shadcn 的 `components.json` 兼容结构。独立包共享同一仓库时备份统一在仓库根目录 `.velvet/backups`，保留最近五批。

切换采用 `init --preset …`。显示变更摘要，比较旧预设基线、当前 CSS 和目标预设。保留用户新增值，未修改的更新，冲突提供保留、覆盖、逐项审查、取消，默认保留。按需更新字体、图标、依赖。切换前备份，失败自动回滚，支持 restore。仅清理 Velvet 新增且确认已无引用的依赖，显式询问，默认不删除。无法确定归属时保留。

## 验收范围

每次变更涉及工作台与 CLI 共用的设计数据时，按以下范围回归。

- 六套具名预设与自定义短码往返，非法短码和自定义颜色输入。
- 锁定、随机、撤销、重做与重置。
- 五个预览场景，明暗模式及桌面、平板、手机尺寸。窄屏控制面板使用唯一的表单 ID，并验证键盘和触屏操作。
- 四种包管理器的命令生成，普通项目与 Monorepo 初始化，已有项目首次安装与后续安装继承。
- 预设切换时的 CSS、字体、图标转换，冲突审查、备份和失败恢复。

在仓库根目录执行 `pnpm cli:test` 可运行 CLI 与设计数据的自动化回归。正式发布还需验证真实项目依赖、跨平台安装与线上资源一致性，详见 [发布维护指南](releasing.md)。
