import { createMotion } from "./skate";
import { playSound } from "./sound";
const $ = (id: string) => document.getElementById(id)!;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const lang = document.querySelector<HTMLDetailsElement>("#languages")!;
const nav = $("nav");
function menu(open: boolean) {
  if (nav.classList.contains("open") === open) return;
  nav.classList.toggle("open", open);
  $("mobile").setAttribute("aria-expanded", String(open));
  playSound("accordionToggle", { open });
}
$("mobile").addEventListener("click", () => menu(!nav.classList.contains("open")));
lang.addEventListener("toggle", () => playSound("accordionToggle", { open: lang.open }));
document.querySelectorAll<HTMLDetailsElement>("#faq details").forEach((item) => {
  item.addEventListener("toggle", () => playSound("accordionToggle", { open: item.open }));
});
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  if (!event.target.closest("#mobile")) menu(false);
  if (!lang.contains(event.target)) lang.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (lang.open) $("lang").focus();
  if (nav.classList.contains("open")) $("mobile").focus();
  lang.open = false;
  menu(false);
});
document.documentElement.classList.add("motion");
const showtime = createMotion();
const navLinks = nav.querySelectorAll("a");
let queued = false;
const clamp = (n: number) => Math.max(0, Math.min(n, 1));
function paint() {
  queued = false;
  const y = window.scrollY;
  $("progress").style.transform =
    "scaleX(" + clamp(y / (document.documentElement.scrollHeight - innerHeight || 1)) + ")";
  let current = "";
  for (const key of ["skills", "guide", "faq"])
    if ($(key).getBoundingClientRect().top < innerHeight * 0.4) current = key;
  navLinks.forEach((a) => a.classList.toggle("active", a.hash === "#" + current));
  const guide = $("steps").getBoundingClientRect();
  if (guide.top < innerHeight + 140 && guide.bottom > -100) {
    const t = reduce.matches ? 1 : clamp((innerHeight - guide.top - 35) / (innerHeight * 0.54));
    const curve = document.querySelector<SVGPathElement>("#flight")!;
    const len = curve.getTotalLength() * t;
    const a = curve.getPointAtLength(len),
      b = curve.getPointAtLength(Math.max(0, len - 2));
    curve.style.clipPath = "inset(0 " + (1200 - a.x) + "px 0 0)";
    $("plane").setAttribute(
      "transform",
      "translate(" +
        a.x +
        " " +
        a.y +
        ") rotate(" +
        (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI +
        ")",
    );
  }
  showtime(y);
}
function update() {
  if (!queued) {
    requestAnimationFrame(paint);
    queued = true;
  }
}
window.addEventListener("scroll", update, { passive: true });
window.addEventListener("resize", update);
reduce.addEventListener("change", update);
document.addEventListener("pointermove", (e) => {
  if (reduce.matches || e.pointerType === "touch") return;
  const box = $("eyes").getBoundingClientRect();
  if (box.bottom < 0) return;
  const x = (e.clientX - box.left - box.width / 2) / innerWidth;
  const y = (e.clientY - box.top - box.height / 2) / innerHeight;
  $("pupils").style.transform =
    "translate(" +
    Math.max(-13, Math.min(2, x * 24)) +
    "px," +
    Math.min(7, Math.max(-8, y * 20)) +
    "px)";
});
function jump() {
  playSound("skateOllie");
  if (reduce.matches) return;
  const timing = { duration: 710, easing: "cubic-bezier(.32,0,.19,1)" };
  $("ollie").animate(
    [
      { transform: "none" },
      { transform: "translateY(7px) scaleY(.97)", offset: 0.14 },
      { transform: "translateY(-10%) rotate(-5deg)", offset: 0.47 },
      { transform: "translateY(3px) scaleY(.98)", offset: 0.83 },
      { transform: "none" },
    ],
    timing,
  );
  const base = -7;
  const flip = (angle: number) => "rotate(" + base + "deg) rotateX(" + angle + "deg)";
  $("deck").animate(
    [
      { transform: flip(0) },
      { transform: flip(0), offset: 0.17 },
      { transform: flip(360), offset: 0.78 },
      { transform: flip(360) },
    ],
    timing,
  );
  $("ground").animate([{ scale: "1 1" }, { scale: ".52 1" }, { scale: "1 1" }], timing);

  $("pages").animate(
    [{ transform: "none" }, { transform: "translateY(-36px)" }, { transform: "none" }],
    timing,
  );
}
$("skater").onclick = jump;

document.querySelector(".intro .command")!.addEventListener("copied", jump);
$("cards").addEventListener("catalog-update", update);
new ResizeObserver(update).observe(document.body);
paint();
