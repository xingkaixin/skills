import { matchesSkillQuery } from "@/data/skill-query";
import { playSound } from "./sound";

const header = document.querySelector("header")!;
const command = document.querySelector<HTMLElement>(".command")!;
const reading = document.getElementById("reading")!;
const prose = document.getElementById("prose")!;
const source = document.getElementById("source-file")!;
const preview = document.getElementById("preview")!;
const raw = document.getElementById("raw")!;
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
const items = Array.from(results.querySelectorAll("a"));
function filter() {
  for (const link of items) {
    link.hidden = !matchesSkillQuery(
      link.dataset.search + " " + link.textContent,
      query.value,
    );
  }
  results.querySelector("p")!.hidden = items.some((link) => !link.hidden);
  results.scrollTop = 0;
}
function openSearch() {
  if (sheet.open) {
    muteNextClose = true;
    sheet.close();
  }
  languages.open = false;
  query.value = "";
  filter();
  finder.showModal();
  playSound("searchOpen");
  query.focus();
}
document.getElementById("search")!.addEventListener("click", openSearch);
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

const headings = Array.from(
  prose.querySelectorAll<HTMLElement>("h2[id],h3[id]"),
);
const navs = document.querySelectorAll<HTMLElement>(".toc");
let current = -1;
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
  for (const nav of navs) {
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
  const index =
    fraction === 1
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
  highlight(prose.hidden ? -1 : index);
}
function showSource(show: boolean) {
  if (prose.hidden !== show) playSound("chipTick", { toneShift: show ? -1 : 1 });
  prose.hidden = show;
  source.hidden = !show;
  raw.setAttribute("aria-pressed", String(show));
  preview.setAttribute("aria-pressed", String(!show));
  update();
}
preview.addEventListener("click", () => showSource(false));
raw.addEventListener("click", () => showSource(true));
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
    if (prose.hidden) showSource(false);
  });
}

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
