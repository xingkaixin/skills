import { AUTHOR_SITE_URL, categoryMetadata, SITE_NAME, SITE_URL } from "@/data/catalog";
import { skillsData } from "@/data/skills.generated";
import type { SkillRecord } from "@/data/skill-record";
import { localeHref, type Locale } from "@/i18n/config";
import { skillTitles } from "@/data/skill-titles";
import { ui } from "@/i18n/ui";

export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | JsonLdValue[]
  | { [key: string]: JsonLdValue };

export type JsonLdNode = { [key: string]: JsonLdValue };

export interface PageSeo {
  title: string;
  description: string;
  ogType: string;
  structuredData: JsonLdNode[];
}

const homeTitles: Record<Locale, string> = {
  en: "Claude Code & Codex Agent Skills — Reusable SKILL.md Catalog",
  zh: "Claude Code 与 Codex Agent Skills 目录 — 一行命令安装",
  ja: "Claude Code・Codex 向け Agent Skills カタログ",
};

export function homeTitle(locale: Locale): string {
  return homeTitles[locale];
}

export function getHomeSeo(locale: Locale): PageSeo {
  return {
    title: homeTitle(locale),
    description: ui[locale].siteDescription,
    ogType: "website",
    structuredData: [
      siteEntity(locale),
      createHomeStructuredData(locale),
      createFaqStructuredData(locale),
    ],
  };
}

const skillTitleTemplates: Record<Locale, (slug: string, heading: string) => string> = {
  en: (slug, heading) =>
    heading === slug
      ? `${slug} — Claude Code & Codex Skill`
      : `${slug}: ${heading} — Claude Code & Codex Skill`,
  zh: (slug, heading) =>
    heading === slug
      ? `${slug} — Claude Code / Codex 技能`
      : `${slug}：${heading} — Claude Code / Codex 技能`,
  ja: (slug, heading) =>
    heading === slug
      ? `${slug} — Claude Code・Codex スキル`
      : `${slug}：${heading} — Claude Code・Codex スキル`,
};

const skillDescriptionTemplates: Record<Locale, (summary: string) => string> = {
  en: (summary) => `${summary} Install for Claude Code & Codex with npx skills add.`,
  zh: (summary) => `${summary}适用于 Claude Code / Codex，一行 npx 命令安装。`,
  ja: (summary) => `${summary}Claude Code・Codex 対応、npx で導入可能。`,
};

export function getSkillSeo(skill: SkillRecord, locale: Locale): PageSeo {
  const heading = skillTitles[skill.slug]?.[locale] ?? skill.slug;
  return {
    title: skillTitleTemplates[locale](skill.slug, heading),
    description: skillDescriptionTemplates[locale](skill.displayDescription[locale]),
    ogType: "article",
    structuredData: [
      siteEntity(locale),
      createSkillStructuredData(skill, locale),
      createSkillBreadcrumbStructuredData(skill, locale),
    ],
  };
}

export function getCategorySeo(category: string, locale: Locale): PageSeo {
  const metadata = categoryMetadata[category];
  const url = absolute(locale, `/categories/${category}`);
  const skills = skillsData.filter((skill) => skill.category === category);
  return {
    title: `${metadata.webTitle[locale]} | Claude Code & Codex`,
    description: metadata.webDescription[locale],
    ogType: "website",
    structuredData: [siteEntity(locale), {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#collection`,
      url,
      name: metadata.webTitle[locale],
      description: metadata.webDescription[locale],
      inLanguage: locale,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: skills.length,
        itemListElement: skills.map((skill, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: skillTitles[skill.slug]?.[locale] ?? skill.slug,
          url: absolute(locale, `/skills/${skill.slug}`),
        })),
      },
    }, {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Skills", item: absolute(locale) },
        { "@type": "ListItem", position: 2, name: metadata.webTitle[locale], item: url },
      ],
    }],
  };
}

function absolute(locale: Locale, path = "/"): string {
  return new URL(localeHref(locale, path), SITE_URL).href;
}

function createHomeStructuredData(locale: Locale): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absolute(locale)}#collection`,
    url: absolute(locale),
    name: homeTitle(locale),
    description: ui[locale].siteDescription,
    inLanguage: locale,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: skillsData.length,
      itemListElement: skillsData.map((skill, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absolute(locale, `/skills/${skill.slug}`),
        name: skill.slug,
        description: skill.displayDescription[locale],
      })),
    },
  };
}

function createFaqStructuredData(locale: Locale): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absolute(locale)}#faq`,
    inLanguage: locale,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: ui[locale].faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

function createSkillStructuredData(skill: SkillRecord, locale: Locale): JsonLdNode {
  const url = absolute(locale, `/skills/${skill.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${url}#article`,
    url,
    headline: skillTitles[skill.slug]?.[locale] ?? skill.slug,
    description: skill.displayDescription[locale],
    inLanguage: locale,
    datePublished: skill.firstAdded,
    dateModified: skill.lastModified,
    author: { "@id": `${SITE_URL}/#publisher` },
    publisher: { "@id": `${SITE_URL}/#publisher` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: ["AI agent skill", "Claude Code", "Codex", skill.category],
    keywords: [skill.slug, skill.category, "Claude Code", "Codex", "Agent Skill"].join(", "),
    isBasedOn: skill.sourceRepo,
  };
}

function createSkillBreadcrumbStructuredData(
  skill: SkillRecord,
  locale: Locale,
): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Skills",
        item: absolute(locale),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryMetadata[skill.category].webTitle[locale],
        item: absolute(locale, `/categories/${skill.category}`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: skill.slug,
        item: absolute(locale, `/skills/${skill.slug}`),
      },
    ],
  };
}

function siteEntity(locale: Locale): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#publisher`,
        name: "XingKaiXin",
        url: AUTHOR_SITE_URL,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: locale,
        publisher: { "@id": `${SITE_URL}/#publisher` },
      },
    ],
  };
}
