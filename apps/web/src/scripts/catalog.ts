import { CATALOG_SEARCH_EVENT, matchesSkillQuery, type CatalogSearchState } from "@/data/skill-query";
import { playSound } from "./sound";
const root = document.querySelector<HTMLElement>("[data-catalog]");

if (root) {
  const grid = root.querySelector<HTMLElement>("[data-catalog-grid]")!;
  const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-skill]"));
  const chips = Array.from(root.querySelectorAll<HTMLAnchorElement>("#cats a"));
  const sort = root.querySelector<HTMLButtonElement>("#sort")!;
  const more = root.querySelector<HTMLButtonElement>("#more")!;
  const pageSize = 9;
  let limit = pageSize;
  const search = root.querySelector<HTMLInputElement>("#catalog-search")!;
  const form = root.querySelector<HTMLFormElement>("[data-catalog-search]")!;
  const countLabel = root.querySelector<HTMLElement>("[data-catalog-count]")!;
  const empty = root.querySelector<HTMLElement>("#empty")!;
  const warning = root.querySelector<HTMLElement>("[data-warning]")!;
  const knownCategories = new Set(chips.map((chip) => chip.dataset.category));

  const haystacks = new Map(cards.map((card) => [card, card.textContent + " " + card.dataset.category]));
  let fullIndexLoaded = false;
  let fullIndexFailed = false;
  let fullIndexPromise: Promise<void> | null = null;
  let emptySearchTimer = 0;
  let lastEmptyKey = "";

  function ensureFullIndex() {
    if (fullIndexLoaded) return Promise.resolve();
    if (fullIndexPromise) return fullIndexPromise;
    fullIndexFailed = false;
    fullIndexPromise = fetch("/api/search-index.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Record<string, string>>;
      })
      .then((index) => {
        for (const card of cards) {
          const full = index[card.dataset.slug!];
          if (full) haystacks.set(card, full + " " + card.textContent);
        }
        fullIndexLoaded = true;
        fullIndexFailed = false;
      })
      .catch(() => {
        // Reset so subsequent input or focus retries after transient failures.
        fullIndexFailed = true;
        fullIndexPromise = null;
      })
      .finally(() => {
        if (state.query.trim()) render(false);
      });
    return fullIndexPromise;
  }

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get("category");
  const state: CatalogSearchState = {
    category: initialCategory && knownCategories.has(initialCategory) ? initialCategory : "all",
    query: params.get("q") ?? "",
    sort: "recent",
  };

  function reorder() {
    const byRecent = state.sort === "recent";
    const sorted = [...cards].sort((a, b) =>
      byRecent
        ? b.dataset.modified!.localeCompare(a.dataset.modified!) ||
          a.dataset.slug!.localeCompare(b.dataset.slug!)
        : a.dataset.slug!.localeCompare(b.dataset.slug!),
    );
    grid.append(...sorted);
  }

  function render(syncUrl: boolean) {
    const needle = state.query.trim().toLowerCase();
    const awaitingIndex = Boolean(needle && !fullIndexLoaded && fullIndexPromise);

    let visible = 0;

    for (const card of grid.querySelectorAll<HTMLElement>("[data-skill]")) {
      const matches =
        (state.category === "all" || card.dataset.category === state.category) &&
        (!needle || matchesSkillQuery(haystacks.get(card)!, needle));
      if (matches) visible += 1;
      card.hidden = !matches || visible > limit;
    }

    for (const chip of chips) {
      if (chip.dataset.category === state.category) chip.setAttribute("aria-current", "page");
      else chip.removeAttribute("aria-current");
    }
    const current = chips.find((chip) => chip.dataset.category === state.category)!;
    const rail = current.parentElement!;
    if (
      current.offsetLeft < rail.scrollLeft ||
      current.offsetLeft + current.offsetWidth > rail.scrollLeft + rail.clientWidth
    ) {
      rail.scrollLeft = current.offsetLeft - 30;
    }
    const nextSort = state.sort === "recent" ? "az" : "recent";
    sort.querySelector("[data-sort-label]")!.textContent = sort.dataset[state.sort]!;
    sort.title = sort.dataset[nextSort]!;
    countLabel.textContent = awaitingIndex && !visible ? "…" : String(visible);
    empty.hidden = !!visible || awaitingIndex;
    warning.hidden = !needle || !fullIndexFailed;
    more.hidden = visible <= limit;
    more.querySelector("span")!.textContent = `(${Math.min(limit, visible)} / ${visible})`;
    grid.dispatchEvent(new Event("catalog-update"));

    window.clearTimeout(emptySearchTimer);
    if (needle && !awaitingIndex && !fullIndexFailed && visible === 0) {
      const emptyKey = `${state.category}:${needle}`;
      if (emptyKey !== lastEmptyKey) {
        emptySearchTimer = window.setTimeout(() => {
          lastEmptyKey = emptyKey;
          window.__trackEvent?.("catalog-search-empty", {
            query: needle.slice(0, 60),
            category: state.category,
            locale: document.body.dataset.locale ?? "en",
          });
        }, 800);
      }
    } else if (!awaitingIndex) {
      lastEmptyKey = "";
    }

    if (!syncUrl) return;

    const url = new URL(window.location.href);
    for (const [key, value] of [
      ["category", state.category === "all" ? "" : state.category],
      ["q", state.query],
    ] as const) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState({}, "", `${url.pathname}${url.search}`);
  }

  function selectCategory(category: string, clear = false) {
    state.category = category;
    limit = pageSize;
    if (clear) state.query = search.value = "";
    render(true);
  }

  search.value = state.query;
  if (state.query) void ensureFullIndex();
  render(false);
  if (state.query || state.category !== "all") root.scrollIntoView({ behavior: "instant" });

  form.addEventListener("submit", (event) => event.preventDefault());
  search.addEventListener("focus", () => void ensureFullIndex());
  search.addEventListener("input", () => {
    limit = pageSize;
    state.query = search.value;
    if (state.query.trim()) void ensureFullIndex();
    render(true);
  });

  document.addEventListener("keydown", (event) => {
    if (
      !(event.metaKey || event.ctrlKey) ||
      event.key.toLowerCase() !== "k" ||
      document.querySelector("dialog[open]")
    )
      return;
    event.preventDefault();
    playSound("searchOpen");
    root.scrollIntoView({ behavior: "instant" });
    search.focus({ preventScroll: true });
    search.select();
  });
  document.querySelectorAll<HTMLAnchorElement>("#cats a, #track a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      playSound("chipTick");
      const fromTape = link.hasAttribute("data-tape");
      selectCategory(link.dataset.category!, fromTape);
      if (fromTape) root.scrollIntoView({ behavior: "instant" });
    });
  });
  root.querySelector("#clear")!.addEventListener("click", () => {
    playSound("chipTick");
    selectCategory("all", true);
  });
  more.addEventListener("click", () => {
    playSound("chipTick");
    limit += pageSize;
    render(false);
  });
  sort.addEventListener("click", () => {
    state.sort = state.sort === "recent" ? "az" : "recent";
    playSound("sortFlip", { direction: state.sort });
    limit = pageSize;
    reorder();
    render(true);
  });

  document.addEventListener(CATALOG_SEARCH_EVENT, (event) => {
    const detail = (event as CustomEvent<Partial<CatalogSearchState>>).detail;
    if (
      typeof detail?.query !== "string" ||
      typeof detail.category !== "string" ||
      !knownCategories.has(detail.category) ||
      (detail.sort !== "recent" && detail.sort !== "az")
    ) {
      return;
    }

    limit = pageSize;
    state.query = detail.query;
    state.category = detail.category;
    state.sort = detail.sort;
    search.value = detail.query;
    if (detail.query) void ensureFullIndex();
    reorder();
    render(true);
    root.scrollIntoView({ behavior: "instant" });
  });
}
