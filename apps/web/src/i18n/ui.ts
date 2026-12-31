import type { Locale } from "@/i18n/config";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface StepItem {
  title: string;
  body: string;
}

// English is the source shape: every other locale must satisfy UiStrings, so a
// missing key is a type error rather than a blank spot on the page.
const en = {
  skipToContent: "Skip to main content",
  siteTagline: "AI Agent Skill Catalog",
  siteDescription:
    "Install AI agent skills for Claude Code and Codex. Browse reusable instructions for code review, frontend development, writing, design, and releases.",
  header: {
    skills: "Skills",
    categories: "Categories",
    faq: "FAQ",
    faqShort: "FAQ",
    search: "Search",
    searchSkills: "Search skills",
    openSearch: "Open search",
    closeSearch: "Close search",
    repository: "GitHub",
    mods: "Claude Code Mods",
    language: "Language",
    soundMute: "Mute interaction sounds",
    soundUnmute: "Enable interaction sounds",
  },
  home: {
    eyebrow: "Claude Code & Codex",
    heading: "Claude Code & Codex Agent Skills",
    intro:
      "Reusable instructions that teach your coding agent how to review code, ship iOS and desktop apps, deploy to Cloudflare, and write clearly. Install the whole catalog with one command, or add only the skill you need.",
    skillsHeading: "Skills",
    howHeading: "How it works",
    browse: "Browse skills",
    note: "Copy to install all",
    draw: "Surprise me",
    again: "Draw again",
    reset: "Clear filters",
    up: "Back to top",
    read: "Read skill",
    more: "Show more",
    jump: "Do a kickflip",
    menu: "Menu",
    close: "Close",
    search: "Search skills, tools or tasks",
    latest: "Latest",
    steps: [
      { title: "Pick a skill", body: "Copy the command on its card, or use the command above to get them all." },
      { title: "Run it in a terminal", body: "The example below installs only the Modern Go skill." },
      { title: "Ask as usual", body: "Ask your agent to update Go code. It reads SKILL.md when the task matches." },
    ] as StepItem[],
    faqHeading: "Frequently asked questions",
  },
  footer: {
    tagline: "An open catalog of agent skills for Claude Code and Codex, maintained by XingKaiXin.",
    project: "Project",
    repository: "GitHub repository",
    blog: "XingKaiXin's Blog",
    issue: "Report an issue",
  },
  catalog: {
    searchPlaceholder: "Search: release, iOS, commit",
    sortLabel: "Sort skills",
    sortRecent: "Recently updated",
    sortAlphabetical: "A–Z",
    filterLabel: "Filter by category",
    all: "All",
    count: (count: number) => `${count} ${count === 1 ? "skill" : "skills"}`,
    empty: "No skill matches this search. Try a broader word or another category.",
    searchLocalOnly: "Full search index unavailable — showing visible card text only. Type again to retry.",
    updated: (date: string) => `Updated ${date}`,
    sourceKinds: { self: "Original", upstream: "Upstream", adapted: "Adapted" },
  },
  skill: {
    breadcrumbRoot: "Skills",
    all: "All skills",
    visual: "Visual",
    preview: "Full doc",
    source: "Source",
    before: "Before",
    after: "With skill",
    cause: "Root cause",
    fix: "Fix",
    readFullDoc: "Read full SKILL.md",
    readFullDocHint: "Inspect the complete verbatim instructions loaded by your agent.",
    copyFile: "Copy file",
    share: "Copy link",
    related: "Related skills",
    checkAll: "Check all items",
    install: "Install this skill",
    added: "Added",
    updated: "Updated",
    writtenIn: "Written in",
    repository: "Repository",
    languages: { en: "English", "zh-CN": "Chinese" },
    onThisPage: "On this page",
    tocShort: "Contents",
    copyInstall: "Copy install command",
    closeToc: "Close contents",
    nextSteps: "Continue this task",
    moreIn: (category: string) => `More in ${category}`,
    writtenInChinese: "This SKILL.md is written in Chinese. Your agent follows it the same way and still answers in your language.",
    writtenInEnglish: "This SKILL.md is written in English. Your agent follows it the same way and still answers in your language.",
    chineseVersion: "中文版",
    viewChinesePage: "View Chinese page (中文版)",
    whenToUse: "When to use this skill",
    loadingSource: "Loading SKILL.md…",
    loadSourceFailed: "Could not load SKILL.md. Try again or view it on GitHub.",
    relatedCategories: "Related categories",
    categoryFaqHeading: "Common questions",
  },
  copy: {
    action: "Copy",
    done: "Copied",
    failed: "Copy failed",
  },
  notFound: {
    heading: "Page not found",
    back: "Back to catalog",
  },
  faq: [
    {
      question: "What is an agent skill?",
      answer:
        "A folder with a SKILL.md file: a short description that tells the agent when to use it, followed by step-by-step instructions and references. Claude Code, Codex and other compatible agents load a skill only when the task calls for it.",
    },
    {
      question: "How do I install every skill?",
      answer:
        "Run npx skills add xingkaixin/skills in your terminal. It installs the full catalog into your coding agent. No further configuration is needed.",
    },
    {
      question: "How do I install a single skill?",
      answer:
        "Add --skill with the skill's slug, for example npx skills add xingkaixin/skills --skill use-modern-go. Installing only what you need keeps the agent's context small.",
    },
    {
      question: "Which AI coding tools are supported?",
      answer:
        "Claude Code and Codex, plus any agent that reads the open Agent Skills format. The skills are plain Markdown, so they carry over between compatible tools.",
    },
    {
      question: "Some skills are written in Chinese. Do they still work?",
      answer:
        "Yes. The agent follows the instructions regardless of their language and replies in yours. Each skill page notes the language its SKILL.md is written in.",
    },
  ] as FaqItem[],
};

export type UiStrings = typeof en;

const zh: UiStrings = {
  skipToContent: "跳到主要内容",
  siteTagline: "AI Agent 技能目录",
  siteDescription:
    "浏览并安装适用于 Claude Code 和 Codex 的 Agent Skills，涵盖代码审查、前端开发、写作、设计与发布。按任务选择技能，复制命令即可安装。",
  header: {
    skills: "技能",
    categories: "分类",
    faq: "常见问题",
    faqShort: "问答",
    search: "搜索",
    searchSkills: "搜索技能",
    openSearch: "打开搜索",
    closeSearch: "关闭搜索",
    repository: "GitHub",
    mods: "Claude Code Mods",
    language: "语言",
    soundMute: "关闭交互音效",
    soundUnmute: "开启交互音效",
  },
  home: {
    eyebrow: "Claude Code 与 Codex 技能目录",
    heading: "适用于 Claude Code 和 Codex 的 Agent Skills",
    intro:
      "可复用的指令集，教你的编程 Agent 审查代码、发布 iOS 与桌面应用、部署到 Cloudflare，以及写出清楚的文字。一条命令安装整个目录，也可以只装需要的那一个。",
    skillsHeading: "技能目录",
    howHeading: "使用方法",
    browse: "浏览技能",
    note: "复制命令，安装全部",
    draw: "随机抽一个",
    again: "再抽一个",
    reset: "重置筛选",
    up: "回到顶部",
    read: "查看完整技能",
    more: "查看更多",
    jump: "让文件夹跳起来",
    menu: "菜单",
    close: "关闭",
    search: "搜索技能、工具或任务",
    latest: "最近更新",
    steps: [
      { title: "选一个技能", body: "点开技能卡，复制它的安装命令。想一次装齐，可以用页首的命令。" },
      { title: "在终端安装", body: "例如，运行下面这条命令，单独安装「现代 Go 开发」。" },
      { title: "照常提需求", body: "让 Agent 帮你更新 Go 代码。它会根据任务描述，按需读取 SKILL.md。" },
    ],
    faqHeading: "常见问题",
  },
  footer: {
    tagline: "适用于 Claude Code 和 Codex 的开源 Agent Skills 目录，由 XingKaiXin 维护。",
    project: "项目",
    repository: "GitHub 仓库",
    blog: "XingKaiXin 的博客",
    issue: "反馈问题",
  },
  catalog: {
    searchPlaceholder: "搜索 skill，如 release、iOS、commit",
    sortLabel: "排序方式",
    sortRecent: "最近更新",
    sortAlphabetical: "A–Z",
    filterLabel: "按分类筛选",
    all: "全部",
    count: (count: number) => `${count} 个 skill`,
    empty: "没有符合条件的 skill。换个更宽泛的词，或切换分类试试。",
    searchLocalOnly: "完整搜索索引加载失败，当前仅匹配本页可见文字，继续输入可重试。",
    updated: (date: string) => `更新于 ${date}`,
    sourceKinds: { self: "原创", upstream: "上游", adapted: "改编" },
  },
  skill: {
    breadcrumbRoot: "技能",
    all: "全部技能",
    visual: "功效图解",
    preview: "全文",
    source: "源码",
    before: "调整前",
    after: "使用后",
    cause: "根因",
    fix: "解法",
    readFullDoc: "查看完整 SKILL.md",
    readFullDocHint: "查看 Agent 实际加载的完整指令与参考细节。",
    copyFile: "复制全文",
    share: "复制链接",
    related: "相关技能",
    checkAll: "勾选全部项目",
    install: "安装此技能",
    added: "创建",
    updated: "更新",
    writtenIn: "正文语言",
    repository: "仓库",
    languages: { en: "英文", "zh-CN": "中文" },
    onThisPage: "本页目录",
    tocShort: "目录",
    copyInstall: "复制安装命令",
    closeToc: "关闭目录",
    nextSteps: "继续完成任务",
    moreIn: (category: string) => `${category} 分类下的更多 skill`,
    writtenInChinese: "本 skill 的 SKILL.md 用中文写成。Agent 照样按它执行，并用你的语言回复。",
    writtenInEnglish: "本 skill 的 SKILL.md 用英文写成。Agent 照样按它执行，并用你的语言回复。",
    chineseVersion: "中文版",
    viewChinesePage: "查看中文版",
    whenToUse: "适用场景与触发时机",
    loadingSource: "正在加载 SKILL.md…",
    loadSourceFailed: "无法加载 SKILL.md，请重试或前往 GitHub 查看。",
    relatedCategories: "相关分类",
    categoryFaqHeading: "常见问题",
  },
  copy: {
    action: "复制",
    done: "已复制",
    failed: "复制失败",
  },
  notFound: {
    heading: "页面不存在",
    back: "返回目录",
  },
  faq: [
    {
      question: "什么是 agent skill？",
      answer:
        "一个包含 SKILL.md 的文件夹：开头是一段简短描述，告诉 Agent 什么时候使用它，后面是分步骤的指令和参考资料。Claude Code、Codex 等兼容的 Agent 只在任务需要时才加载它。",
    },
    {
      question: "如何安装全部 skill？",
      answer:
        "在终端运行 npx skills add xingkaixin/skills，即可把整个目录装进你的编程 Agent，无需额外配置。",
    },
    {
      question: "如何只安装单个 skill？",
      answer:
        "加上 --skill 和 skill 的 slug，例如 npx skills add xingkaixin/skills --skill use-modern-go。只装需要的 skill，能让 Agent 的 context 保持精简。",
    },
    {
      question: "支持哪些 AI 编程工具？",
      answer:
        "Claude Code 和 Codex，以及任何支持开放 Agent Skills 格式的 Agent。skill 本身是纯 Markdown，可以在兼容的工具之间通用。",
    },
    {
      question: "有些 skill 是中文写的，还能用吗？",
      answer:
        "能。Agent 会照指令执行，不受指令语言影响，并用你的语言回复。每个 skill 页面都会标出 SKILL.md 的书写语言。",
    },
  ],
};

const ja: UiStrings = {
  skipToContent: "本文へスキップ",
  siteTagline: "AI エージェント スキルカタログ",
  siteDescription:
    "Claude Code と Codex 向けの Agent Skills を探してインストール。コードレビュー、フロントエンド開発、執筆、デザイン、リリースに使える手順を収録。",
  header: {
    skills: "スキル",
    categories: "カテゴリ",
    faq: "よくある質問",
    faqShort: "質問",
    search: "検索",
    searchSkills: "スキルを検索",
    openSearch: "検索を開く",
    closeSearch: "検索を閉じる",
    repository: "GitHub",
    mods: "Claude Code Mods",
    language: "言語",
    soundMute: "効果音をオフにする",
    soundUnmute: "効果音をオンにする",
  },
  home: {
    eyebrow: "Claude Code・Codex スキルカタログ",
    heading: "Claude Code と Codex のための Agent Skills",
    intro:
      "コードレビュー、iOS・デスクトップアプリのリリース、Cloudflare へのデプロイ、わかりやすい文章の書き方をコーディングエージェントに教える、再利用できる手順集です。カタログ全体を一つのコマンドで導入することも、必要なスキルだけを追加することもできます。",
    skillsHeading: "スキル一覧",
    howHeading: "使い方",
    browse: "スキルを見る",
    note: "まとめてインストール",
    draw: "ランダム",
    again: "もう一度",
    reset: "条件をリセット",
    up: "トップに戻る",
    read: "詳細を見る",
    more: "もっと見る",
    jump: "ジャンプする",
    menu: "メニュー",
    close: "閉じる",
    search: "スキルやツールを検索",
    latest: "新着順",
    steps: [
      { title: "スキルを選ぶ", body: "カードを開き、インストールコマンドをコピーします。" },
      { title: "ターミナルで実行", body: "下の例ではモダンな Go 開発だけをインストールします。" },
      { title: "いつも通りに依頼", body: "Go コードの更新を頼むと、必要に応じて Agent が SKILL.md を読み込みます。" },
    ],
    faqHeading: "よくある質問",
  },
  footer: {
    tagline: "Claude Code と Codex 向けのオープンな Agent Skills カタログ。XingKaiXin が管理しています。",
    project: "プロジェクト",
    repository: "GitHub リポジトリ",
    blog: "XingKaiXin のブログ",
    issue: "問題を報告",
  },
  catalog: {
    searchPlaceholder: "スキル検索（release、iOS、commit）",
    sortLabel: "並べ替え",
    sortRecent: "更新順",
    sortAlphabetical: "A–Z",
    filterLabel: "カテゴリで絞り込む",
    all: "すべて",
    count: (count: number) => `${count} 件のスキル`,
    empty: "条件に一致するスキルはありません。より広い語句や別のカテゴリで試してください。",
    searchLocalOnly: "全文検索インデックスの読み込みに失敗したため、表示中の文字のみ検索しています。再入力で再試行できます。",
    updated: (date: string) => `更新 ${date}`,
    sourceKinds: { self: "オリジナル", upstream: "上流", adapted: "改変" },
  },
  skill: {
    breadcrumbRoot: "スキル",
    all: "すべてのスキル",
    visual: "図解",
    preview: "全文",
    source: "ソース",
    before: "導入前",
    after: "導入後",
    cause: "原因",
    fix: "対策",
    readFullDoc: "SKILL.md 全文を読む",
    readFullDocHint: "エージェントが読み込む手順の全文を確認できます。",
    copyFile: "全文コピー",
    share: "リンクをコピー",
    related: "関連スキル",
    checkAll: "すべてにチェック",
    install: "このスキルをインストール",
    added: "追加日",
    updated: "更新日",
    writtenIn: "本文の言語",
    repository: "リポジトリ",
    languages: { en: "英語", "zh-CN": "中国語" },
    onThisPage: "目次",
    tocShort: "目次",
    copyInstall: "インストールをコピー",
    closeToc: "目次を閉じる",
    nextSteps: "次の作業へ",
    moreIn: (category: string) => `${category} の他のスキル`,
    writtenInChinese: "この SKILL.md は中国語で書かれています。エージェントは同じように手順に従い、あなたの言語で応答します。",
    writtenInEnglish: "この SKILL.md は英語で書かれています。エージェントは同じように手順に従い、あなたの言語で応答します。",
    chineseVersion: "中文版",
    viewChinesePage: "中国語ページを見る（中文版）",
    whenToUse: "このスキルを使う場面",
    loadingSource: "SKILL.md を読み込み中…",
    loadSourceFailed: "SKILL.md を読み込めませんでした。再試行するか GitHub で確認してください。",
    relatedCategories: "関連カテゴリ",
    categoryFaqHeading: "よくある質問",
  },
  copy: {
    action: "コピー",
    done: "コピーしました",
    failed: "コピーできませんでした",
  },
  notFound: {
    heading: "ページが見つかりません",
    back: "カタログに戻る",
  },
  faq: [
    {
      question: "agent skill とは何ですか?",
      answer:
        "SKILL.md を含むフォルダです。冒頭の短い説明がエージェントに使うタイミングを伝え、その後に手順と参考資料が続きます。Claude Code や Codex などの対応エージェントは、作業に必要なときだけスキルを読み込みます。",
    },
    {
      question: "すべてのスキルを入れるには?",
      answer:
        "ターミナルで npx skills add xingkaixin/skills を実行してください。カタログ全体がコーディングエージェントに導入されます。追加の設定は不要です。",
    },
    {
      question: "スキルを一つだけ入れるには?",
      answer:
        "--skill にスキルの slug を指定します。例: npx skills add xingkaixin/skills --skill use-modern-go。必要なものだけを入れると、エージェントのコンテキストを小さく保てます。",
    },
    {
      question: "どの AI コーディングツールに対応していますか?",
      answer:
        "Claude Code と Codex、そしてオープンな Agent Skills 形式を読み込めるエージェントに対応しています。スキルはプレーンな Markdown なので、対応ツール間でそのまま使えます。",
    },
    {
      question: "中国語で書かれたスキルも使えますか?",
      answer:
        "使えます。エージェントは指示の言語に関係なく手順に従い、あなたの言語で応答します。各スキルページに SKILL.md の記述言語を表示しています。",
    },
  ],
};

export const ui: Record<Locale, UiStrings> = { en, zh, ja };
