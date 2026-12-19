import { playSound } from "./sound";

const sheet = document.querySelector<HTMLDialogElement>("#sheet")!;
const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>("#cards .tile"));
const detail = sheet.querySelector<HTMLElement>("#detail")!;
const command = sheet.querySelector<HTMLButtonElement>("[data-copy]")!;
let selected: HTMLAnchorElement;

function openSkill(card: HTMLAnchorElement) {
  selected = card;
  const top = card.querySelector(".tileTop")!.cloneNode(true) as HTMLElement;
  top.lastElementChild!.remove();
  detail.querySelector(".tileTop")!.replaceWith(top);
  detail.querySelector("h3")!.textContent = card.querySelector("strong")!.textContent;
  detail.querySelector(".slug")!.textContent = card.dataset.slug!;
  detail.querySelector(".desc")!.textContent = card.querySelector(".desc")!.textContent;
  detail.querySelector(".meta")!.textContent = card.dataset.meta!;
  command.dataset.copy = card.dataset.command;
  command.dataset.installSkill = card.dataset.slug;
  command.querySelector("code")!.textContent = card.dataset.command!;
  delete command.dataset.feedback;
  sheet.querySelector<HTMLAnchorElement>("#read")!.href = card.href;
  const redraw = sheet.open;
  if (!redraw) sheet.showModal();
  else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    detail.animate(
      [
        { opacity: 0, transform: "rotate(-4deg) translateX(-24px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 300, easing: "ease-out" },
    );
  }
  playSound("cardDeal", { redraw });
}

for (const link of document.querySelectorAll<HTMLAnchorElement>("#cards .tile, #handout a")) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openSkill(cards.find((card) => card.href === link.href)!);
  });
}
function draw() {
  const pool = cards.filter((card) => card !== selected);
  openSkill(pool[Math.floor(Math.random() * pool.length)] ?? cards[0]);
}
document.querySelector("#roll")!.addEventListener("click", draw);
sheet.querySelector("#again")!.addEventListener("click", draw);
sheet.querySelector("#close")!.addEventListener("click", () => sheet.close());
sheet.addEventListener("close", () => playSound("sheetClose"));
sheet.addEventListener("click", (event) => {
  if (event.target !== sheet) return;
  const box = sheet.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    sheet.close();
});
