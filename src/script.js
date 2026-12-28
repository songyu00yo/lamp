import { $ } from "./state.js";
import { startLight, stepLight } from "./light.js";
import { startWallpaper, next, toggleRotation } from "./wallpaper.js";
import { gallery, leave, refresh } from "./gallery.js";
import { startClock } from "./clock.js";
import "./glass.js";
const panel = $("panel");
let held = false,
  press;
$("clock").onpointerdown = (e) => {
  if (e.button !== 0) return;
  held = false;
  $("clock").setPointerCapture(e.pointerId);
  press = setTimeout(() => {
    held = true;
    gallery();
  }, 650);
};
$("clock").onpointercancel =
  $("clock").onpointerup =
  $("clock").onlostpointercapture =
    () => clearTimeout(press);
$("clock").onclick = (e) => {
  if (!held || e.detail === 0) next();
  held = false;
};
document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (panel.open) leave();
  else gallery(true);
});
document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key.toLowerCase() === "a" && !e.repeat) {
    toggleRotation();
    return;
  }
  if (panel.open) {
    if (e.key.toLowerCase() === "r") refresh();
    if (e.key.toLowerCase() === "l") $("file").click();
    return;
  }
  if (e.key.toLowerCase() === "w") gallery();
  if (e.key === " " && !e.target.closest("button")) {
    e.preventDefault();
    if (!e.repeat) $("power").click();
  }
  if (e.key.startsWith("Arrow") && e.target !== $("brightness")) {
    e.preventDefault();
    stepLight(["ArrowRight", "ArrowUp"].includes(e.key) ? 5 : -5);
  }
});

startClock();
startWallpaper();
startLight();
