import { promises as fs } from "node:fs";
import path from "node:path";
import { LOCALES, type LocalizedText } from "./locales.ts";

export type ShowcaseCardKind = "compare" | "route" | "flow" | "diagnose";

export interface CompareListItem {
  tag?: LocalizedText;
  text: LocalizedText;
}

export interface CompareSide {
  label?: LocalizedText;
  format: "prose" | "code" | "list";
  /** Localized text for prose or localized code comments. */
  content?: LocalizedText;
  /** Language-neutral code/CLI snippet shared across locales. */
  code?: string;
  /** Optional language or filename hint (e.g. "ts", "bash", "wrangler.toml"). */
  meta?: string;
  /** Structured rows when format is "list". */
  items?: CompareListItem[];
  /** Optional exact substring inside content/code to highlight. */
  highlight?: LocalizedText | string;
  /** Optional single-line takeaway note under the panel. */
  note?: LocalizedText;
}

export interface CompareCard {
  kind: "compare";
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  before: CompareSide;
  after: CompareSide;
}

export interface RouteRow {
  when: LocalizedText;
  target: LocalizedText;
  tone?: "accent" | "ink" | "warn";
  detail: LocalizedText;
}

export interface RouteCard {
  kind: "route";
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  layout?: "decision" | "layers";
  fromLabel?: LocalizedText;
  toLabel?: LocalizedText;
  rows: RouteRow[];
  callout?: LocalizedText;
}

export interface FlowStep {
  badge: LocalizedText;
  title: LocalizedText;
  detail: LocalizedText;
  state?: "normal" | "gate" | "fallback";
}

export interface FlowCard {
  kind: "flow";
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  steps: FlowStep[];
  loopLabel?: LocalizedText;
  callout?: LocalizedText;
}

export interface DiagnoseCase {
  code?: string;
  symptom: LocalizedText;
  cause: LocalizedText;
  fix: LocalizedText;
}

export interface DiagnoseCard {
  kind: "diagnose";
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  cases: DiagnoseCase[];
}

export type ShowcaseCard =
  | CompareCard
  | RouteCard
  | FlowCard
  | DiagnoseCard;

export interface SkillShowcase {
  /** Hash of the SKILL.md this showcase was authored from; guards against silent drift. */
  sourceHash: string;
  cards: ShowcaseCard[];
}

export const SHOWCASES_DIR = "content/skill-showcases";

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function loadSkillShowcases(
  repoRoot: string,
): Promise<Record<string, SkillShowcase>> {
  const dir = path.join(repoRoot, SHOWCASES_DIR);
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return {};
  }

  const showcases: Record<string, SkillShowcase> = {};
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    const slug = entry.name.slice(0, -".json".length);
    const raw = await fs.readFile(path.join(dir, entry.name), "utf8");
    showcases[slug] = JSON.parse(raw) as SkillShowcase;
  }
  return showcases;
}

function isLocalizedTextValid(value: unknown): value is LocalizedText {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return LOCALES.every(
    (locale) => typeof record[locale] === "string" && record[locale].trim().length > 0,
  );
}

function validateCompareSide(side: unknown, label: string, errors: string[]): void {
  if (!side || typeof side !== "object") {
    errors.push(`${label} must be an object`);
    return;
  }
  const s = side as CompareSide;
  if (s.label !== undefined && !isLocalizedTextValid(s.label)) {
    errors.push(`${label}.label must include all locales`);
  }
  if (s.note !== undefined && !isLocalizedTextValid(s.note)) {
    errors.push(`${label}.note must include all locales`);
  }
  if (s.highlight !== undefined && typeof s.highlight !== "string" && !isLocalizedTextValid(s.highlight)) {
    errors.push(`${label}.highlight must be a string or localized text`);
  }
  if (s.format === "list") {
    if (!Array.isArray(s.items) || s.items.length === 0) {
      errors.push(`${label}.items must be a non-empty array when format is "list"`);
    } else {
      s.items.forEach((item, index) => {
        if (item.tag !== undefined && !isLocalizedTextValid(item.tag)) {
          errors.push(`${label}.items[${index}].tag must include all locales`);
        }
        if (!isLocalizedTextValid(item.text)) {
          errors.push(`${label}.items[${index}].text must include all locales`);
        }
      });
    }
  } else if (s.format === "code") {
    const hasCode = typeof s.code === "string" && s.code.trim().length > 0;
    const hasContent = isLocalizedTextValid(s.content);
    if (!hasCode && !hasContent) {
      errors.push(`${label} with format "code" needs non-empty code or localized content`);
    }
  } else if (s.format === "prose") {
    if (!isLocalizedTextValid(s.content)) {
      errors.push(`${label} with format "prose" needs localized content`);
    }
  } else {
    errors.push(`${label}.format must be "prose", "code", or "list"`);
  }
}

export function validateShowcase(slug: string, showcase: SkillShowcase): string[] {
  const errors: string[] = [];
  if (!Array.isArray(showcase.cards) || showcase.cards.length < 3 || showcase.cards.length > 6) {
    errors.push(`${slug}: cards must contain 3 to 6 items`);
    return errors;
  }

  const seenIds = new Set<string>();
  showcase.cards.forEach((card, index) => {
    const prefix = `${slug}.cards[${index}]`;
    if (typeof card.id !== "string" || !ID_PATTERN.test(card.id)) {
      errors.push(`${prefix}.id must be a kebab-case ASCII slug`);
    } else if (seenIds.has(card.id)) {
      errors.push(`${prefix}.id "${card.id}" is duplicated`);
    } else {
      seenIds.add(card.id);
    }

    if (!isLocalizedTextValid(card.title)) {
      errors.push(`${prefix}.title must include all locales`);
    }
    if (!isLocalizedTextValid(card.summary)) {
      errors.push(`${prefix}.summary must include all locales`);
    }

    switch (card.kind) {
      case "compare":
        validateCompareSide(card.before, `${prefix}.before`, errors);
        validateCompareSide(card.after, `${prefix}.after`, errors);
        break;
      case "route":
        if (card.layout !== undefined && card.layout !== "decision" && card.layout !== "layers") {
          errors.push(`${prefix}.layout must be "decision" or "layers"`);
        }
        if (card.fromLabel !== undefined && !isLocalizedTextValid(card.fromLabel)) {
          errors.push(`${prefix}.fromLabel must include all locales`);
        }
        if (card.toLabel !== undefined && !isLocalizedTextValid(card.toLabel)) {
          errors.push(`${prefix}.toLabel must include all locales`);
        }
        if (card.callout !== undefined && !isLocalizedTextValid(card.callout)) {
          errors.push(`${prefix}.callout must include all locales`);
        }
        if (!Array.isArray(card.rows) || card.rows.length < 2) {
          errors.push(`${prefix}.rows must contain at least 2 items`);
        } else {
          card.rows.forEach((row, rIndex) => {
            if (!isLocalizedTextValid(row.when)) {
              errors.push(`${prefix}.rows[${rIndex}].when must include all locales`);
            }
            if (!isLocalizedTextValid(row.target)) {
              errors.push(`${prefix}.rows[${rIndex}].target must include all locales`);
            }
            if (!isLocalizedTextValid(row.detail)) {
              errors.push(`${prefix}.rows[${rIndex}].detail must include all locales`);
            }
            if (row.tone !== undefined && !["accent", "ink", "warn"].includes(row.tone)) {
              errors.push(`${prefix}.rows[${rIndex}].tone must be "accent", "ink", or "warn"`);
            }
          });
        }
        break;
      case "flow":
        if (card.loopLabel !== undefined && !isLocalizedTextValid(card.loopLabel)) {
          errors.push(`${prefix}.loopLabel must include all locales`);
        }
        if (card.callout !== undefined && !isLocalizedTextValid(card.callout)) {
          errors.push(`${prefix}.callout must include all locales`);
        }
        if (!Array.isArray(card.steps) || card.steps.length < 3) {
          errors.push(`${prefix}.steps must contain at least 3 items`);
        } else {
          card.steps.forEach((step, sIndex) => {
            if (!isLocalizedTextValid(step.badge)) {
              errors.push(`${prefix}.steps[${sIndex}].badge must include all locales`);
            }
            if (!isLocalizedTextValid(step.title)) {
              errors.push(`${prefix}.steps[${sIndex}].title must include all locales`);
            }
            if (!isLocalizedTextValid(step.detail)) {
              errors.push(`${prefix}.steps[${sIndex}].detail must include all locales`);
            }
            if (step.state !== undefined && !["normal", "gate", "fallback"].includes(step.state)) {
              errors.push(`${prefix}.steps[${sIndex}].state must be "normal", "gate", or "fallback"`);
            }
          });
        }
        break;
      case "diagnose":
        if (!Array.isArray(card.cases) || card.cases.length < 2) {
          errors.push(`${prefix}.cases must contain at least 2 items`);
        } else {
          card.cases.forEach((item, cIndex) => {
            if (!isLocalizedTextValid(item.symptom)) {
              errors.push(`${prefix}.cases[${cIndex}].symptom must include all locales`);
            }
            if (!isLocalizedTextValid(item.cause)) {
              errors.push(`${prefix}.cases[${cIndex}].cause must include all locales`);
            }
            if (!isLocalizedTextValid(item.fix)) {
              errors.push(`${prefix}.cases[${cIndex}].fix must include all locales`);
            }
          });
        }
        break;
      default:
        errors.push(`${prefix}.kind must be "compare", "route", "flow", or "diagnose"`);
    }
  });

  return errors;
}

export interface ShowcaseRequest {
  slug: string;
  reason: "missing" | "stale" | "invalid";
  sourceHash: string;
  details?: string[];
}

export function findOutdatedShowcases(
  sources: Array<{ slug: string; sourceHash: string }>,
  showcases: Record<string, SkillShowcase>,
): ShowcaseRequest[] {
  const requests: ShowcaseRequest[] = [];
  for (const { slug, sourceHash } of sources) {
    const entry = showcases[slug];
    if (!entry) {
      requests.push({ slug, reason: "missing", sourceHash });
      continue;
    }
    const validationErrors = validateShowcase(slug, entry);
    if (validationErrors.length > 0) {
      requests.push({ slug, reason: "invalid", sourceHash, details: validationErrors });
    } else if (entry.sourceHash !== sourceHash) {
      requests.push({ slug, reason: "stale", sourceHash });
    }
  }
  return requests;
}

export function describeOutdatedShowcases(requests: ShowcaseRequest[]): string {
  const reasons: Record<ShowcaseRequest["reason"], string> = {
    missing: "no visual showcase file yet",
    stale: "SKILL.md changed since the visual showcase was authored",
    invalid: "invalid showcase structure or missing locales",
  };
  return [
    `${requests.length} skill(s) need a visual showcase update in ${SHOWCASES_DIR}/:`,
    ...requests.flatMap((request) => [
      `- ${request.slug}: ${reasons[request.reason]}`,
      ...(request.details?.map((detail) => `    ${detail}`) ?? []),
    ]),
  ].join("\n");
}
