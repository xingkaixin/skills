export function createMotion() {
  const $ = (id: string) => document.getElementById(id)!;
  const one = (s: string) => document.querySelector<HTMLElement>(s)!;
  const narrow = matchMedia("(max-width:760px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const stage = $("stage"),
    runway = $("runway"),
    hero = one(".hero"),
    intro = one(".intro"),
    tape = one(".tape");
  const splash = $("splash"),
    rays = one(".speedLines"),
    shout = $("shout"),
    impact = $("impact");
  const wheel = [...document.querySelectorAll<SVGElement>(".wheel")];
  const shell = $("backdrop");
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const interval = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
  const smooth = (t: number, a: number, b: number) => {
    const v = interval(t, a, b);
    return v * v * (3 - 2 * v);
  };
  const pop = (t: number) => 1 + (t - 1) ** 3 * 2.4 + (t - 1) ** 2 * 1.4;
  const place = (el: ElementCSSInlineStyle, x: number, y: number, transform: string) => {
    el.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%) " + transform;
  };
  const rot = (a: number) => "rotate(" + a + "deg)";
  const scale = (n: number) => "scale(" + n + ")";
  const spray = Array.from({ length: 38 }, (_, i) => {
    const mark = document.createElement("i");
    mark.className = i % 11 === 1 ? "bolt" : i % 3 === 0 ? "star" : "dash";
    mark.style.background = ["#ff6642", "#ff7047", "#14203a", "#fffefa", "#315de4"][i % 5];
    $("confetti").append(mark);
    return mark;
  });
  const lastRide = $("lastRide");
  const clone = $("scene").cloneNode(true) as SVGSVGElement;
  clone.removeAttribute("id");
  clone.querySelector("defs")!.remove();
  clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  lastRide.append(clone);
  const fan = Array.from(document.querySelectorAll<HTMLElement>(".sheetArt"));
  let metrics: ReturnType<typeof geometry>;
  function geometry() {
    const H = hero.offsetHeight,
      W = stage.clientWidth;
    const bar = one("header").offsetHeight;
    const pin = Math.min(bar, innerHeight - stage.offsetHeight + Math.min(24, W * 0.03));
    stage.style.setProperty("--pin", pin + "px");
    const svg = $("skater"),
      unit = svg.offsetWidth / 620;
    const x = hero.offsetLeft + svg.offsetLeft + 340 * unit,
      y = svg.offsetTop + 431 * unit;
    const start = bar - pin;
    const duration = Math.max(1, runway.offsetHeight - tape.offsetTop - tape.offsetHeight);
    return { W, H, x, y, unit, start, duration };
  }
  function measure() {
    metrics = geometry();
  }
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(hero);
  observer.observe(stage);
  observer.observe(runway);
  window.addEventListener("resize", measure);
  function paint(y: number) {
    const { W, H, x: homeX, y: homeY, unit, start, duration } = metrics;
    const mobile = narrow.matches,
      still = reduced.matches;
    const t = still ? 0 : interval(y, start, start + duration);
    const out = still ? 0 : clamp((y - start - duration) / H);
    const dist = document.documentElement.scrollHeight - innerHeight - y;
    const finish = still ? 1 : 1 - smooth(dist, 0, $("finish").offsetHeight + 68);
    const rise = -Math.sin(Math.PI * finish) * 24;
    lastRide.style.transform = `translateX(${(finish - 1) * W * 0.94}px) translateY(${rise}%) rotate(${-Math.sin(Math.PI * 2 * finish) * 13}deg)`;
    $("flag").style.transform = rot(-47 * (1 - finish) + 8 * Math.sin(Math.PI * finish));
    $("trailEnd").style.clipPath = "inset(0 " + (100 - finish * 92) + "% 0 0)";
    deal(still, mobile, W);
    if (!still && out === 1 && intro.inert && $("handout").inert) return;
    const q = (a: number, b: number) => smooth(t, a, b);
    const prepare = q(0, 0.205),
      launch = q(0.2, 0.435),
      land = q(0.435, 0.665);
    const air = launch - land,
      stomp = Math.sin(Math.PI * interval(t, 0.64, 0.73));
    const leave = q(0.675, 0.95),
      exit = q(0.022, 0.205);
    const boom = pop(interval(t, 0.192, 0.385)) * (1 - q(0.615, 0.762));
    const color = q(0.105, 0.32) * (1 - q(0.665, 0.9));
    const tapeAngle =
      (mobile ? -2.6 : -1.8) -
      prepare * 3.8 +
      launch * 8.6 -
      land * 5.1 +
      stomp * 1.4 +
      leave * 1.5 +
      out * 1.8;
    const slope = Math.tan((tapeAngle * Math.PI) / 180);
    const rail = (px: number) => H + (px - W * 0.5) * slope;
    const px =
      lerp(homeX, W * (mobile ? 0.39 : 0.54), prepare) +
      (mobile ? 0.12 : 0.155) * W * launch +
      W * (mobile ? 0.07 : 0.031) * land +
      W * (mobile ? 0.93 : 0.635) * leave;
    const py =
      lerp(homeY, rail(px) - 1, prepare) -
      H * (mobile ? 0.09 : 0.17) * air -
      Math.sin(leave * Math.PI) * H * 0.1;
    // The board lands at (340, 431) in the original 620 × 490 drawing.
    const landingSize = Math.min((H * (mobile ? 0.49 : 0.64)) / 400, (W * (mobile ? 0.68 : 0.4)) / 460);
    const skySize = Math.min((H * (mobile ? 0.52 : 0.695)) / 408, (W * (mobile ? 0.9 : 0.416)) / 480);
    const ratio = lerp(unit, lerp(landingSize, skySize, air), prepare) / unit;
    const angle = lerp(0, 7 + tapeAngle, prepare) - air * 13 + leave * 2;
    const windup = Math.sin(Math.PI * interval(t, 0.065, 0.26));
    const squash = 1 - windup * 0.13 - stomp * 0.14;
    const moving = t > 0.003 && t < 1;
    intro.style.transform = `translate(${-exit * (mobile ? 18 : 94)}%,${-exit * (mobile ? 145 : 24)}%) rotate(${-exit * 14}deg)`;
    intro.style.opacity = String(1 - q(0.065, 0.19));
    intro.inert = t > 0.16;
    $("skater").style.pointerEvents = t > 0.14 ? "none" : "auto";
    $("skater").inert = t > 0.14;
    $("jump").style.transform =
      `translate(${(px - homeX) / unit}px,${(py - homeY) / unit}px) ${rot(angle)} ${scale(ratio)}`;
    $("rider").style.transform =
      `translateY(${-air * 33}px) ${rot(-air * 10)} scale(${2 - squash},${squash})`;
    $("deckFlip").style.transform =
      `translateY(${air * 31}px) ${rot(air * 9)} rotateX(${q(0.26, 0.6) * 360}deg)`;

    for (const id of ["ground", "wind", "sparkles", "exclaim", "smoke", "leaf"]) {
      $(id).style.opacity = String(1 - prepare);
    }
    $("leaf").setAttribute(
      "transform",
      `translate(${106 - 290 * prepare} ${131 - 160 * prepare}) rotate(${-22 - 250 * prepare})`,
    );
    $("eyes").style.opacity = String(1 - q(0.34, 0.37) + q(0.58, 0.61));
    $("stoked").style.opacity = String(q(0.34, 0.37) - q(0.58, 0.61));
    $("pages").style.transform = "translateY(" + (-23 * air - 95 * q(0.67, 0.79)) + "px)";
    $("pages").style.opacity = String(1 - q(0.69, 0.79));
    wheel.forEach((el) => (el.style.transform = rot(t * 1800)));
    tape.style.transform = rot(tapeAngle);
    tape.classList.toggle("white", t > 0.18 && t < 0.81);
    $("track").style.transform =
      "translateX(" + (-t * Math.min(W * 1.8, 2150) - out * 240 * (still ? 0 : 1)) + "px)";
    $("swash").style.strokeDashoffset = String(exit);
    splash.style.visibility = color ? "visible" : "hidden";
    const delta = (W / 2) * slope;
    shell.style.clipPath =
      "polygon(0 0,100% 0,100% " + (H + delta + 20) + "px,0 " + (H - delta + 20) + "px)";
    if (color) {
      splash.style.clipPath = "circle(" + color * 108 + "% at " + (t < 0.55 ? 63 : 85) + "% 55%)";
      rays.style.transform = "translate(" + (mobile ? 0 : 5) + "%,2%) rotate(" + t * 62 + "deg)";
      place(
        impact,
        px,
        H * (mobile ? 0.676 : 0.485),
        rot(t * 28 - 10) + " " + scale(Math.max(0.01, boom)),
      );
      place(
        shout,
        W * (mobile ? 0.5 : 0.286),
        H * (mobile ? 0.227 : 0.447),
        rot(-14 + 9 * air + leave * 22) + " " + scale(Math.max(0.01, boom)),
      );
    }
    $("confetti").style.visibility = moving ? "visible" : "hidden";
    if (moving)
      spray.forEach((mark, i) => {
        const late = i % 2 === 0;
        const u = interval(t, late ? 0.645 : 0.226, late ? 0.988 : 0.632);
        const phase = 1 - (1 - u) ** 2;
        const a = i * 2.39996;
        const xr = late ? W * (mobile ? 0.71 : 0.77) : W * (mobile ? 0.56 : 0.385);
        const yr = late ? H * 0.94 : H * (mobile ? 0.54 : 0.5);
        const radius = (i % 7) * 0.064 + 0.48;
        const dx = W * radius * Math.cos(a) * phase * (mobile ? 1 : 0.93);
        const dy =
          H * (late ? -Math.abs(Math.sin(a)) * 0.95 : Math.sin(a) * 0.72) * phase + H * 0.26 * u * u;
        mark.style.opacity = String(interval(u, 0.07, 0.22) * (1 - interval(u, 0.76, 1)));
        place(mark, xr + dx, yr + dy, rot(i * 61 + u * 440) + " " + scale(0.58 + (i % 5) * 0.13));
      });
    const hand = $("handout");
    const sink = smooth(out, 0.017, 0.78);
    hand.inert = t < 0.91 || out > 0.425 || still;
    hand.style.clipPath = shell.style.clipPath;
    hand.style.visibility = t > 0.668 && sink < 1 ? "visible" : "hidden";
    if (t > 0.668 && sink < 1)
      fan.forEach((card, i) => {
        const v = interval(t, 0.675 + 0.03 * i, 0.923 + i * 0.032);
        const k = pop(v);
        const fly = 1 - (1 - v) ** 3;
        const j = i - 1;
        const tx = W * (0.5 + j * (mobile ? 0.221 : 0.212));
        const ty = H * (mobile ? (i === 1 ? 0.3 : 0.65) : 0.485 + Math.abs(j) * 0.06);
        const fx = lerp(W * (mobile ? 0.605 : 0.745), tx, fly);
        const fy =
          lerp(H * (mobile ? 0.65 : 0.52), ty, fly) -
          Math.sin(v * Math.PI) * H * (i === 0 ? 0.21 : 0.145);
        const a = lerp(-26, (mobile ? 7 : 12) * j, fly) + Math.sin(v * Math.PI) * j * 21;
        const front = lerp(178, 0, smooth(v, 0.12, 0.76)) + sink * 88;
        card.style.opacity = String(interval(v, 0, 0.09) * (1 - smooth(sink, 0.78, 1)));
        const drop = H * 0.47 * sink;
        place(
          card,
          fx,
          fy + drop,
          rot(a * (1 - sink)) +
            " rotateY(" +
            front +
            "deg) " +
            scale((0.17 + 0.83 * k) * (1 - 0.55 * sink)),
        );
      });
  }
  function deal(still: boolean, mobile: boolean, W: number) {
    const origin = $("cards").getBoundingClientRect().top;
    if (still || origin < innerHeight + 280) {
      const tiles = Array.from(document.querySelectorAll<HTMLElement>("#cards .tile:not([hidden])"));
      const columns = mobile ? 1 : W <= 960 ? 2 : 3;
      const top = $("cards").offsetTop;
      const rows = tiles.map((el) => el.offsetTop - top);
      tiles.forEach((el, i) => {
        const row = origin + rows[i],
          column = i % columns;
        const side = columns === 1 ? (i % 2 ? 1 : -1) : column - (columns - 1) / 2;
        const delay = column * 18;
        const k =
          still || el.matches(":focus-visible")
            ? 1
            : smooth(innerHeight - row, 4 + delay, Math.min(innerHeight * 0.292, 222) + delay);
        const loose = 1 - k;
        el.style.translate =
          k === 1
            ? ""
            : -side * W * 0.19 * loose + "px " + (-90 + Math.sin(k * Math.PI) * 104) * loose + "px";
        el.style.rotate = k === 1 ? "" : side * 24 * loose + "deg";
        el.style.scale = k === 1 ? "" : (0.54 + 0.46 * k).toString();
        el.style.opacity = k === 1 ? "" : String(Math.min(1, k * 2));
      });
    }
  }
  return paint;
}
