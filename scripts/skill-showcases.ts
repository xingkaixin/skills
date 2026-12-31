import { promises as fs } from "node:fs";
import path from "node:path";
import { hashSkillSource } from "./catalog/descriptions.ts";
import { parseSkillMarkdown } from "./catalog/markdown.ts";
import {
  findOutdatedShowcases,
  loadSkillShowcases,
  SHOWCASES_DIR,
  validateShowcase,
} from "./catalog/showcases.ts";

interface SkillSource {
  slug: string;
  category: string;
  sourceHash: string;
  markdownPath: string;
}

const repoRoot = process.cwd();
const touchIndex = process.argv.indexOf("--touch");
const sources = await readSkillSources(repoRoot);
const showcases = await loadSkillShowcases(repoRoot);

if (touchIndex !== -1) {
  await touch(process.argv[touchIndex + 1]);
} else {
  reportStatus();
}

function reportStatus(): void {
  const outdated = findOutdatedShowcases(sources, showcases);
  if (outdated.length === 0) {
    console.log(`All ${sources.length} skills have current visual showcases.`);
    return;
  }

  const bySlug = new Map(sources.map((source) => [source.slug, source]));
  console.log(`${outdated.length} of ${sources.length} skills need showcase work:\n`);
  for (const request of outdated) {
    const source = bySlug.get(request.slug)!;
    console.log(
      [
        `slug:       ${request.slug}`,
        `reason:     ${request.reason}`,
        `sourceHash: ${request.sourceHash}`,
        `markdown:   ${source.markdownPath}`,
        ...(request.details ? [`details:    ${request.details.join("; ")}`] : []),
        "",
      ].join("\n"),
    );
  }
  console.log(`Write entries into ${SHOWCASES_DIR}/<slug>.json, then run pnpm generate:web-data.`);
}

async function touch(slug: string | undefined): Promise<void> {
  const source = sources.find((candidate) => candidate.slug === slug);
  if (!source) {
    throw new Error(`Unknown skill slug: ${slug ?? "(none given)"}`);
  }
  const entry = showcases[source.slug];
  if (!entry) {
    throw new Error(`"${source.slug}" has no showcase file to keep.`);
  }
  const errors = validateShowcase(source.slug, entry);
  if (errors.length > 0) {
    throw new Error(`"${source.slug}" showcase is invalid:\n${errors.join("\n")}`);
  }

  const updated = { ...entry, sourceHash: source.sourceHash };
  await fs.writeFile(
    path.join(repoRoot, SHOWCASES_DIR, `${source.slug}.json`),
    `${JSON.stringify(updated, null, 2)}\n`,
    "utf8",
  );
  console.log(`Re-stamped ${source.slug} showcase at ${source.sourceHash}.`);
}

async function readSkillSources(root: string): Promise<SkillSource[]> {
  const skillsRoot = path.join(root, "skills");
  const categories = await fs.readdir(skillsRoot, { withFileTypes: true });
  const nested = await Promise.all(
    categories
      .filter((entry) => entry.isDirectory())
      .map(async (category) => {
        const slugs = await fs.readdir(path.join(skillsRoot, category.name), {
          withFileTypes: true,
        });
        return Promise.all(
          slugs
            .filter((entry) => entry.isDirectory())
            .map(async (entry) => {
              const markdownPath = path.posix.join(
                "skills",
                category.name,
                entry.name,
                "SKILL.md",
              );
              const markdown = await fs.readFile(
                path.join(root, markdownPath),
                "utf8",
              );
              const parsed = parseSkillMarkdown(markdown, entry.name);
              return {
                slug: entry.name,
                category: category.name,
                sourceHash: hashSkillSource(parsed.description, parsed.body),
                markdownPath,
              };
            }),
        );
      }),
  );
  return nested.flat().sort((left, right) => left.slug.localeCompare(right.slug));
}
