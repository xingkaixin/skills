# Skills

这是一个按分类维护并发布 AI Agent Skills（适用于 Claude Code、Codex 等）的仓库。

- 在线技能目录：[skills.xingkaixin.me](https://skills.xingkaixin.me/)（[中文版](https://skills.xingkaixin.me/zh) · [日本語](https://skills.xingkaixin.me/ja)）
- 一行命令安装全部技能：`npx skills add xingkaixin/skills`
- 按分类浏览：[UI 与前端设计](https://skills.xingkaixin.me/zh/categories/design) · [写作与翻译](https://skills.xingkaixin.me/zh/categories/writing) · [代码审查与工作流](https://skills.xingkaixin.me/zh/categories/workflow) · [React 与前端性能](https://skills.xingkaixin.me/zh/categories/frontend) · [后端与 CLI](https://skills.xingkaixin.me/zh/categories/backend) · [Git 与发布](https://skills.xingkaixin.me/zh/categories/ci) · [Cloudflare 部署](https://skills.xingkaixin.me/zh/categories/deploy) · [iOS](https://skills.xingkaixin.me/zh/categories/ios) · [桌面应用](https://skills.xingkaixin.me/zh/categories/desktop) · [股票研究](https://skills.xingkaixin.me/zh/categories/finance)

`skills/{category}` 是分类成员关系的唯一事实来源。Web catalog、Claude
marketplace 和 Codex marketplace 都由同一套 publication 模块生成。

## 目录结构

```txt
.
├── .agents/plugins/
├── .claude-plugin/
├── apps/web/
├── plugins/{category}-skills/
├── content/
│   └── skill-descriptions.json
├── scripts/
│   ├── catalog/
│   ├── generate-web-skills.ts
│   └── skill-descriptions.ts
└── skills/{category}/{skill-name}/
    └── SKILL.md
```

## 常用命令

所有命令都从仓库根目录执行：

```bash
pnpm install
pnpm generate:web-data
pnpm check:generated
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm check
pnpm preview
```

`pnpm check` 会执行生成物一致性、ESLint、TypeScript、Astro、测试和生产构建。

Web 样式规则在 `apps/web/eslint.config.mjs` 中配置，运行 `pnpm lint` 即可检查。
当前对 `src/**/*.astro` 启用 `shadcn/no-raw-colors` 和仅检查颜色的
`shadcn/no-arbitrary-values`，统一使用 `src/styles/globals.css` 中的主题颜色。
自定义字号、间距和布局尺寸继续允许。

为覆盖 `class:list` 和 frontmatter 中的类名，规则会扫描 Astro 文件中的字符串字面量，
因此普通文本中类似类名的字符串也可能被检查。CSS 声明、客户端脚本和运行时拼接的
类名不在这两条规则的完整覆盖范围内。规则选项见
[@shadcn/lint 文档](https://github.com/shadcn-ui/lint/blob/main/docs/rules.md)。

## 新增 skill

1. 选择单一分类并创建 `skills/{category}/{skill-name}`
2. 添加包含 `name` 和 `description` frontmatter 的 `SKILL.md`
3. 按需添加 `scripts/`、`references/` 或 `assets/`
4. 运行 `/skill-descriptions` 补齐展示描述（英/中/日）
5. 运行 `pnpm generate:web-data`
6. 运行 `pnpm check`

slug 必须全局唯一。本地 Markdown 引用必须指向 skill 包内真实存在的文件。

`content/skill-descriptions.json` 存放网站展示用的三语描述，与 SKILL.md 的
frontmatter description 是两回事——后者是给 agent 的触发文本。每条记录了来源
SKILL.md 的哈希，SKILL.md 变更后描述未跟进时构建会失败。若改动不影响 skill 的
实际行为，用 `pnpm descriptions:touch <slug>` 保留原文并重新盖章。
不要手工维护 marketplace 的 skill 列表。

## 发布模型

`scripts/catalog/` 从 `skills/` 生成：

- Web 元数据和安全处理后的正文
- Claude plugin marketplace
- Codex plugin marketplace 和分类 manifest

平台无法从路径推导的描述、展示名和来源信息集中维护在
`scripts/catalog/config.ts`。

## 致谢

- Skill 管理思路参考了 [antfu/skills](https://github.com/antfu/skills)
- `apps/web` 参考了 [himself65/finance-skills](https://github.com/himself65/finance-skills)

更详细的仓库治理规则见 [AGENTS.md](AGENTS.md)。
