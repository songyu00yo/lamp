import { $, motion } from "./state.js";
const panel = $("panel");
const ease = "cubic-bezier(.2,.76,.22,1)";
export function move(el, frames, ms, delay = 0) {
  if (motion.matches) return Promise.resolve();
  return el
    .animate(frames, { duration: ms, delay, easing: ease, fill: "both" })
    .finished.catch(() => {});
}
// Match the actual on-screen crop, including a partially completed hover.
export function expandPhoto(choice, img) {
  const r = choice.getBoundingClientRect(),
    photo = img.getBoundingClientRect();
  const opacity = getComputedStyle(choice).opacity;
  const radius =
    (parseFloat(getComputedStyle(choice).borderRadius) * r.width) /
    choice.offsetWidth;
  const layer = document.createElement("div");
  layer.id = "flight";
  choice.style.visibility = "hidden";
  panel.append(layer);
  layer.append(img);
  img.getAnimations().forEach((a) => a.cancel());
  const transform = (box) =>
    "translate3d(" +
    box.x +
    "px," +
    box.y +
    "px,0) scale(" +
    box.width / innerWidth +
    "," +
    box.height / innerHeight +
    ")";
  const ms = motion.matches ? 0 : 640;
  const opts = {
    duration: ms,
    fill: "both",
    easing: "cubic-bezier(.32,.05,.16,1)",
  };
  // Transform the full resolution surface. The rim moves separately from the image.
  const crop = layer.animate(
    [
      {
        transform: transform(r),
        opacity,
        clipPath: "inset(0 round " + (radius * innerWidth) / r.width + "px)",
      },
      {
        transform: "translate3d(0,0,0) scale(1,1)",
        opacity: 1,
        clipPath: "inset(0 round 0px)",
      },
    ],
    opts,
  );
  const content = img.animate(
    [
      {
        transform:
          "translate3d(" +
          ((photo.x - r.x) * innerWidth) / r.width +
          "px," +
          ((photo.y - r.y) * innerHeight) / r.height +
          "px,0) scale(" +
          photo.width / r.width +
          "," +
          photo.height / r.height +
          ")",
      },
      { transform: "translate3d(0,0,0) scale(1,1)" },
    ],
    opts,
  );
  return {
    layer,
    content,
    finished: Promise.all([crop.finished, content.finished]),
  };
}
export function springHome() {
  panel.classList.add("returning");
  if (motion.matches) return;
  for (const [el, dy, delay] of [
    [$("clock"), -18, 95],
    [$("level"), 15, 125],
  ]) {
    el.animate(
      [
        {
          translate: "0 " + dy + "px",
          scale: ".922",
          easing: "cubic-bezier(.2,.58,.32,1)",
        },
        {
          translate: "0 " + -dy * 0.16 + "px",
          scale: "1.032",
          offset: 0.48,
          easing: "cubic-bezier(.34,0,.3,1)",
        },
        {
          translate: "0 " + dy * 0.03 + "px",
          scale: ".996",
          offset: 0.77,
          easing: "ease-out",
        },
        { translate: "0 0", scale: "1" },
      ],
      {
        duration: 585,
        delay,
        fill: "backwards",
        composite: "add",
        id: "home-spring",
      },
    );
  }
}
