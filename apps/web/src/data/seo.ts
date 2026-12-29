import { AUTHOR_SITE_URL, categoryMetadata, SITE_NAME, SITE_REPO, SITE_URL } from "@/data/catalog";
import { skillsData } from "@/data/skills.generated";
import type { SkillRecord } from "@/data/skill-record";
import { localeHref, localeTags, type Locale } from "@/i18n/config";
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
  en: "Claude Code & Codex Agent Skills — Install via npx",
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

const skillTitleTemplates: Record<Locale, (heading: string) => string> = {
  en: (heading) => {
    const withSkill = `${heading} — Claude Code & Codex Skill`;
    if (!/\bskills?\b/i.test(heading) && withSkill.length <= 60) return withSkill;
    return `${heading} — Claude Code & Codex`;
  },
  zh: (heading) => `${heading} — Claude Code / Codex 技能`,
  ja: (heading) => `${heading} — Claude Code・Codex スキル`,
};

const skillDescriptionTemplates: Record<Locale, (summary: string) => string> = {
  en: (summary) => `${summary} Install via npx skills add.`,
  zh: (summary) => `${summary}支持 Claude Code / Codex，npx 一行安装。`,
  ja: (summary) => `${summary}Claude Code・Codex 対応、npx で導入。`,
};

export function getSkillSeo(skill: SkillRecord, locale: Locale): PageSeo {
  const heading = skillTitles[skill.slug]?.[locale] ?? skill.slug;
  return {
    title: skillTitleTemplates[locale](heading),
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
  const langTag = localeTags[locale];
  const structuredData: JsonLdNode[] = [siteEntity(locale), {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: metadata.webTitle[locale],
    description: metadata.webDescription[locale],
    inLanguage: langTag,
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
  }];
  const faqs = metadata.webFaqs?.[locale];
  if (faqs && faqs.length > 0) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: langTag,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }
  return {
    title: `${metadata.webTitle[locale]} — Claude Code & Codex`,
    description: metadata.webDescription[locale],
    ogType: "website",
    structuredData,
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
    inLanguage: localeTags[locale],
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
    inLanguage: localeTags[locale],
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
    mainEntityOfPage: url,
    headline: skillTitles[skill.slug]?.[locale] ?? skill.slug,
    description: skill.displayDescription[locale],
    image: new URL("/og-image.png", SITE_URL).href,
    inLanguage: localeTags[locale],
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
        sameAs: ["https://github.com/xingkaixin", SITE_REPO],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: localeTags[locale],
        publisher: { "@id": `${SITE_URL}/#publisher` },
      },
    ],
  };
}
