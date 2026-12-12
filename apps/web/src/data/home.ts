import backend from "lucide-static/icons/square-terminal.svg?raw";
import design from "lucide-static/icons/palette.svg?raw";
import writing from "lucide-static/icons/pen-tool.svg?raw";
import workflow from "lucide-static/icons/workflow.svg?raw";
import frontend from "lucide-static/icons/panels-top-left.svg?raw";
import ios from "lucide-static/icons/smartphone.svg?raw";
import desktop from "lucide-static/icons/monitor.svg?raw";
import deploy from "lucide-static/icons/cloud-upload.svg?raw";
import ci from "lucide-static/icons/git-branch.svg?raw";
import finance from "lucide-static/icons/chart-no-axes-combined.svg?raw";
import pen from "lucide-static/icons/file-pen-line.svg?raw";
import ruler from "lucide-static/icons/pencil-ruler.svg?raw";
import scan from "lucide-static/icons/scan-text.svg?raw";
import images from "lucide-static/icons/images.svg?raw";
import book from "lucide-static/icons/book-open.svg?raw";
import checklist from "lucide-static/icons/clipboard-check.svg?raw";
import blocks from "lucide-static/icons/blocks.svg?raw";
import type { Locale } from "@/i18n/config";
import type { SkillRecord } from "./skill-record";
import { skillTitles } from "./skill-titles";
import { skillCategories, skillsData } from "./skills.generated";

const labels: Record<string, Record<Locale, string> & { icon: string }> = {
  writing: { en: "Writing", zh: "写作", ja: "執筆", icon: writing },
  design: { en: "Design", zh: "设计", ja: "デザイン", icon: design },
  workflow: { en: "Workflow", zh: "工作流", ja: "ワークフロー", icon: workflow },
  frontend: { en: "Frontend", zh: "前端", ja: "フロント", icon: frontend },
  backend: { en: "Backend", zh: "后端", ja: "バックエンド", icon: backend },
  ios: { en: "iOS", zh: "iOS", ja: "iOS", icon: ios },
  desktop: { en: "Desktop", zh: "桌面", ja: "デスクトップ", icon: desktop },
  deploy: { en: "Deploy", zh: "部署", ja: "デプロイ", icon: deploy },
  ci: { en: "Git & CI", zh: "发布", ja: "リリース", icon: ci },
  finance: { en: "Finance", zh: "金融", ja: "金融", icon: finance },
};
const artwork: Record<string, string> = {
  "unslop-zh": pen,
  "visual-design-principles": ruler,
  "ai-avoid": scan,
  "article-illustrator": images,
  "cover-image": book,
  "code-review-checklist": checklist,
  "codebase-review-loop": blocks,
};

const order = Object.keys(labels);
export const categories = [...skillCategories]
  .sort((a, b) => order.indexOf(a) - order.indexOf(b))
  .map((key) => ({
    key,
    ...(labels[key] ?? { en: key, zh: key, ja: key, icon: blocks }),
  }));
export const recentSkills = [...skillsData].sort(
  (a, b) => b.lastModified.localeCompare(a.lastModified) || a.slug.localeCompare(b.slug),
);

export function cardInfo(skill: SkillRecord, locale: Locale) {
  const label = labels[skill.category];
  return {
    title: skillTitles[skill.slug]?.[locale] ?? skill.slug,
    icon: artwork[skill.slug] ?? label?.icon ?? blocks,
    category: label?.[locale] ?? skill.category,
  };
}
