import { $, animate } from "./state.js";

// Segments run clockwise from the top; g is the middle bar.
const segments = {
  a: "M2 0H36L30 6H8Z",
  b: "M38 1V27L35 30L32 27V7Z",
  c: "M35 32L38 35V61L32 55V35Z",
  d: "M2 62L8 56H30L36 62Z",
  e: "M0 35L3 32L6 35V55L0 61Z",
  f: "M0 1L6 7V27L3 30L0 27Z",
  g: "M5 31L8 28H30L33 31L30 34H8Z",
};
const digits = [
  "abcdef",
  "bc",
  "abdeg",
  "abcdg",
  "bcfg",
  "acdfg",
  "acdefg",
  "abc",
  "abcdefg",
  "abcdfg",
];
const paths = digits.map((chars) =>
  [...chars].map((key) => segments[key]).join(""),
);
const svgNS = "http://www.w3.org/2000/svg";
function makeDigit(colon) {
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", colon ? "0 0 16 62" : "0 0 38 62");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svgNS, "path");
  if (colon) {
    svg.classList.add("colon");
    path.setAttribute("d", "M5 12h6v6H5z M5 44h6v6H5z");
  }
  svg.append(path);
  return svg;
}
export function startClock() {
  const clock = $("clock");
  const cells = Array.from("00:00:00", (c) => makeDigit(c === ":"));
  clock.replaceChildren(...cells);
  let last = "",
    timer;
  function update() {
    clearTimeout(timer);
    const now = new Date();
    const time = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    for (let i = 0; i < cells.length; i++) {
      if (time[i] === ":" || last[i] === time[i]) continue;
      cells[i].firstChild.setAttribute("d", paths[time[i]]);
      animate(cells[i], "tick");
    }
    clock.setAttribute("aria-label", time);
    last = time;
    if (!document.hidden)
      timer = setTimeout(update, 1000 - now.getMilliseconds());
  }
  document.addEventListener("visibilitychange", update);
  update();
}
