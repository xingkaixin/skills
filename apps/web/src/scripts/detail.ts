import { matchesSkillQuery } from "@/data/skill-query";
import { playSound } from "./sound";

const header = document.querySelector("header")!;
const command = document.querySelector<HTMLElement>(".command")!;
const reading = document.getElementById("reading")!;
const showcase = document.getElementById("showcase")!;
const docPanel = document.getElementById("doc-panel")!;
const prose = document.getElementById("prose")!;
const source = document.getElementById("source-file")!;
const visualBtn = document.getElementById("visual")!;
const preview = document.getElementById("preview")!;
const raw = document.getElementById("raw")!;
const openFullDoc = document.getElementById("openFullDoc");
const progress = document.getElementById("progress")!;
const done = document.getElementById("done")!;
const skater = document.getElementById("skater")!;
const meters = document.querySelectorAll<HTMLElement>("[data-percent]");
const art = document.getElementById("illustration")!;
const eyes = art.querySelector<SVGGElement>("#watch")!;
const ticks = art.querySelectorAll<SVGPathElement>(".tick");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value: number) => Math.min(1, Math.max(0, value));

let burst: number;
function celebrate() {
  clearTimeout(burst);
  playSound("inspectorYay");
  art.classList.add("yay");
  burst = window.setTimeout(() => art.classList.remove("yay"), 1550);
}
art.addEventListener("click", celebrate);
command.addEventListener("copied", celebrate);

document.addEventListener("pointermove", (event) => {
  if (
    reduce.matches ||
    event.pointerType !== "mouse" ||
    document.body.classList.contains("read")
  )
    return;
  const box = art.getBoundingClientRect();
  const x = clamp((event.clientX - box.x) / box.width);
  const y = clamp((event.clientY - box.y) / box.height);
  eyes.style.transform = `translate(${x * 15 - 1}px,${y * 12 - 8}px)`;
});

const sheet = document.querySelector<HTMLDialogElement>("#sheet")!;
const finder = document.querySelector<HTMLDialogElement>("#finder")!;
let muteNextClose = false;
for (const dialog of [sheet, finder]) {
  dialog.addEventListener("close", () => {
    if (muteNextClose) {
      muteNextClose = false;
      return;
    }
    playSound("sheetClose");
  });
  dialog
    .querySelector("[data-close]")!
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
}
const languages = document.querySelector<HTMLDetailsElement>("#languages")!;
languages.addEventListener("toggle", () =>
  playSound("accordionToggle", { open: languages.open }),
);
document.addEventListener("click", (event) => {
  if (!languages.contains(event.target as Node)) languages.open = false;
});
document.getElementById("outline")!.addEventListener("click", () => {
  sheet.showModal();
  playSound("cardDeal");
  sheet.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
});

const query = document.querySelector<HTMLInputElement>("#query")!;
const results = document.getElementById("results")!;
const finderLocale = (results.dataset.finderLocale ?? "en") as "en" | "zh" | "ja";
const emptyResult = results.querySelector("p")!;
let items: HTMLAnchorElement[] = Array.from(results.querySelectorAll("a"));
let finderLoaded = items.length > 0;
let finderPromise: Promise<void> | null = null;

interface FinderEntry {
  slug: string;
  titles: Record<"en" | "zh" | "ja", string>;
  descriptions: Record<"en" | "zh" | "ja", string>;
}

function skillHref(slug: string) {
  return finderLocale === "en" ? `/skills/${slug}` : `/${finderLocale}/skills/${slug}`;
}

function ensureFinderItems() {
  if (finderLoaded) return Promise.resolve();
  if (finderPromise) return finderPromise;
  finderPromise = fetch("/api/finder.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<FinderEntry[]>;
    })
    .then((entries) => {
      const frag = document.createDocumentFragment();
      items = entries.map((entry) => {
        const a = document.createElement("a");
        a.href = skillHref(entry.slug);
        a.dataset.search = `${Object.values(entry.titles).join(" ")} ${entry.descriptions[finderLocale] ?? ""}`;
        const strong = document.createElement("strong");
        strong.textContent = entry.titles[finderLocale] ?? entry.slug;
        const small = document.createElement("small");
        small.textContent = entry.slug;
        a.append(strong, small);
        frag.append(a);
        return a;
      });
      results.insertBefore(frag, emptyResult);
      finderLoaded = true;
      filter();
    })
    .catch(() => {
      finderPromise = null;
    });
  return finderPromise;
}

function filter() {
  for (const link of items) {
    link.hidden = !matchesSkillQuery(
      link.dataset.search + " " + link.textContent,
      query.value,
    );
  }
  emptyResult.hidden = !finderLoaded || items.some((link) => !link.hidden);
  results.scrollTop = 0;
}
function openSearch() {
  if (sheet.open) {
    muteNextClose = true;
    sheet.close();
  }
  languages.open = false;
  query.value = "";
  void ensureFinderItems();
  filter();
  finder.showModal();
  playSound("searchOpen");
  query.focus();
}
const searchButton = document.getElementById("search")!;
searchButton.addEventListener("click", openSearch);
searchButton.addEventListener("pointerenter", () => void ensureFinderItems(), { once: true });
searchButton.addEventListener("focus", () => void ensureFinderItems(), { once: true });
query.addEventListener("input", filter);
query.addEventListener("keydown", (event) => {
  const first = items.find((link) => !link.hidden);
  if (event.key === "Enter") first?.click();
  if (event.key === "ArrowDown") {
    event.preventDefault();
    first?.focus();
  }
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "Escape") languages.open = false;
});

type ViewMode = "visual" | "doc" | "source";
let mode: ViewMode = "visual";

const visualHeadings = Array.from(
  showcase.querySelectorAll<HTMLElement>("h2[id]"),
);
const proseHeadings = Array.from(
  prose.querySelectorAll<HTMLElement>("h2[id],h3[id]"),
);
const visualNavs = document.querySelectorAll<HTMLElement>('.toc[data-toc="visual"]');
const docNavs = document.querySelectorAll<HTMLElement>('.toc[data-toc="doc"]');
const navs = document.querySelectorAll<HTMLElement>(".toc");
let current = -1;

function activeHeadings() {
  if (mode === "visual") return visualHeadings;
  if (mode === "doc") return proseHeadings;
  return [];
}

function activeNavs() {
  if (mode === "visual") return visualNavs;
  if (mode === "doc") return docNavs;
  return [];
}

function highlight(index: number) {
  if (index === current) return;
  if (index >= 0 && current >= 0 && !reduce.matches) {
    skater.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-12px) rotate(-12deg)", offset: 0.4 },
        { transform: "translateY(0)" },
      ],
      { duration: 380, easing: "ease-out" },
    );
  }
  current = index;
  for (const nav of activeNavs()) {
    nav.querySelector("[aria-current]")?.removeAttribute("aria-current");
    const link = nav.children[index];
    if (!link) continue;
    link.setAttribute("aria-current", "location");
    const dy =
      link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (dy < 0 || dy + link.clientHeight > nav.clientHeight)
      nav.scrollTop += dy - 64;
  }
}

let lastY = scrollY;
function update() {
  const offset = header.offsetHeight;
  const box = reading.getBoundingClientRect();
  const y = scrollY;
  const fraction = clamp(
    (offset - box.top) / Math.max(1, box.height - innerHeight + offset),
  );
  const headings = activeHeadings();
  const index =
    headings.length === 0
      ? -1
      : fraction === 1
        ? headings.length - 1
        : Math.max(
            0,
            headings.findLastIndex(
              (h) => h.getBoundingClientRect().top <= offset + 60,
            ),
          );
  const compact = command.getBoundingClientRect().bottom < offset;
  document.body.classList.toggle("read", compact);
  if (!reduce.matches && !compact) {
    const turn = clamp(y / Math.max(250, art.clientHeight * 0.8));
    ticks.forEach(
      (path, i) =>
        (path.style.strokeDashoffset = String(1 - clamp(1 + turn * 2.5 - i))),
    );
    art.style.setProperty("--tilt", turn * 5 + "deg");
    art.style.setProperty("--turn", turn * -7 + "deg");
    art.style.setProperty("--drift", turn * -52 + "px");
  }
  progress.style.transform = `scaleX(${fraction})`;
  done.style.width = fraction * 100 + "%";
  skater.style.left = `calc(${fraction * 100}% - ${fraction * 58 + 3}px)`;
  if (!reduce.matches)
    skater.style.rotate = Math.max(-10, Math.min(10, (lastY - y) / 3)) + "deg";
  lastY = y;
  const percent = Math.round(fraction * 100) + "%";
  for (const meter of meters)
    if (meter.textContent !== percent) meter.textContent = percent;
  highlight(mode === "source" ? -1 : index);
}
let sourcePromise: Promise<string> | null = null;
function ensureSourceLoaded() {
  if (source.dataset.loaded === "true") return Promise.resolve(source.textContent ?? "");
  if (sourcePromise) return sourcePromise;
  const url = source.dataset.sourceUrl;
  if (!url) return Promise.resolve(source.textContent ?? "");
  if (!source.textContent) source.textContent = source.dataset.loading ?? "";
  sourcePromise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((text) => {
      source.textContent = text;
      source.dataset.loaded = "true";
      return text;
    })
    .catch((err) => {
      sourcePromise = null;
      source.textContent = source.dataset.error ?? "";
      throw err;
    });
  return sourcePromise;
}

const MODE_ORDER: Record<ViewMode, number> = { visual: 0, doc: 1, source: 2 };

function setMode(nextMode: ViewMode, silent = false) {
  if (!silent && mode !== nextMode) {
    playSound("chipTick", {
      toneShift: MODE_ORDER[nextMode] > MODE_ORDER[mode] ? -1 : 1,
    });
  }
  mode = nextMode;
  current = -1;
  showcase.hidden = mode !== "visual";
  docPanel.hidden = mode !== "doc";
  source.hidden = mode !== "source";
  visualBtn.setAttribute("aria-pressed", String(mode === "visual"));
  preview.setAttribute("aria-pressed", String(mode === "doc"));
  raw.setAttribute("aria-pressed", String(mode === "source"));
  for (const nav of visualNavs) nav.hidden = mode !== "visual";
  for (const nav of docNavs) nav.hidden = mode === "visual";
  if (mode === "source") void ensureSourceLoaded().then(update, update);
  update();
}

visualBtn.addEventListener("click", () => setMode("visual"));
preview.addEventListener("click", () => setMode("doc"));
raw.addEventListener("click", () => setMode("source"));
openFullDoc?.addEventListener("click", () => {
  setMode("doc");
  reading.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
});
raw.addEventListener("pointerenter", () => void ensureSourceLoaded().catch(() => {}), { once: true });
raw.addEventListener("focus", () => void ensureSourceLoaded().catch(() => {}), { once: true });
const copyFileBtn = document.querySelector<HTMLElement>("[data-copy-file]");
copyFileBtn?.addEventListener("pointerenter", () => void ensureSourceLoaded().catch(() => {}), { once: true });
copyFileBtn?.addEventListener("focus", () => void ensureSourceLoaded().catch(() => {}), { once: true });
prose.addEventListener("change", (event) => {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.type === "checkbox") {
    playSound("taskCheck", { checked: input.checked });
  }
});
for (const nav of navs) {
  nav.addEventListener("click", (event) => {
    if (!(event.target as Element).closest("a")) return;
    sheet.close();
    const targetMode: ViewMode = nav.dataset.toc === "visual" ? "visual" : "doc";
    if (mode !== targetMode) setMode(targetMode);
  });
}

function syncHashMode() {
  const hash = location.hash.slice(1);
  if (!hash) return;
  let id: string;
  try {
    id = decodeURIComponent(hash);
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  if (docPanel.contains(target) && mode !== "doc") {
    setMode("doc", true);
    target.scrollIntoView();
  } else if (showcase.contains(target) && mode !== "visual") {
    setMode("visual", true);
    target.scrollIntoView();
  }
}

window.addEventListener("hashchange", syncHashMode);
syncHashMode();

let pending = false;
window.addEventListener("scroll", () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    update();
  });
});
window.addEventListener("scrollend", () => (skater.style.rotate = "0deg"));
window.addEventListener("resize", update);
update();
