import type { APIRoute } from "astro";
import { skillTitles } from "@/data/skill-titles";
import { skillsData } from "@/data/skills.generated";

export const GET: APIRoute = () => {
  const items = skillsData.map((skill) => ({
    slug: skill.slug,
    titles: skillTitles[skill.slug] ?? { en: skill.slug, zh: skill.slug, ja: skill.slug },
    descriptions: skill.displayDescription,
  }));
  return new Response(JSON.stringify(items), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
