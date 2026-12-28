import { $, motion, store, save, prefs, toast } from "./state.js";
import { illuminate, pauseScene } from "./scene.js";
const invoke = window.__TAURI__?.core.invoke;
// Keep at most one command in flight. Dragging replaces the pending value.
let level = Math.max(0, Math.min(100, Number(store.brightness) || 0)),
  pending,
  busy = false,
  confirmed = 0;
const slider = $("brightness"),
  fill = $("fill");
let pressed = null;
function fillTo(value) {
  fill.style.transform = "translate3d(" + (value - 100) + "%,0,0)";
}
export function renderLight() {
  if (pressed) return;
  $("brightness").value = level;
  fillTo(level);
  $("max").style.setProperty("--turn", level * 1.8 + "deg");
  $("power").setAttribute("aria-pressed", String(level > 0));
  $("power").style.setProperty("--strength", 1 - level * 0.0055);
  $("max").style.setProperty("--strength", 0.48 + level * 0.0052);
  document.body.classList.toggle("reduce", motion.matches);
  $("warm").style.opacity = level / 125;
  if (document.hidden || $("panel").open || $("wall").style.opacity === "1")
    pauseScene();
  else illuminate(level, motion.matches);
}
async function send() {
  if (busy || !invoke) return;
  busy = true;
  try {
    while (pending !== undefined) {
      const value = pending;
      pending = undefined;
      try {
        await invoke("set_brightness", { brightness: value });
        confirmed = value;
      } catch (err) {
        console.error(err);
        if (pending === undefined) {
          level = confirmed;
          store.brightness = level;
          if (level) prefs.last = level;
          save();
          renderLight();
          toast("调光失败，请检查设备连接");
        }
      }
    }
  } finally {
    busy = false;
  }
}
function light(value) {
  level = Math.min(100, Math.max(0, Math.round(value)));
  if (level) prefs.last = level;

  store.brightness = level;
  save();
  renderLight();
  pending = level;
  send();
}
slider.oninput = () => {
  if (pressed) fillTo(slider.valueAsNumber);
  else light(slider.valueAsNumber);
};
slider.onkeydown = (e) => {
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  light(level + (["ArrowRight", "ArrowUp"].includes(e.key) ? 1 : -1));
};
$("power").onclick = () => {
  light(level ? 0 : prefs.last);
};
$("max").onclick = () => light(100);
slider.onpointerdown = (e) => {
  if (e.button !== 0 || !e.isPrimary) return;
  pressed = { id: e.pointerId, x: e.clientX, moved: false };
  slider.setPointerCapture(e.pointerId);
};
// Keep tap easing until the pointer actually starts travelling.
slider.onpointermove = (e) => {
  if (!pressed || pressed.id !== e.pointerId || pressed.moved) return;
  if (Math.abs(e.clientX - pressed.x) < 3) return;
  pressed.moved = true;
  document.body.classList.add("drag");
};
function release(e) {
  if (!pressed || (e.pointerId != null && e.pointerId !== pressed.id)) return;
  pressed = null;
  const value = slider.valueAsNumber;
  light(value);
  document.body.classList.remove("drag");
}
slider.onchange = release;
slider.onlostpointercapture = release;
document.addEventListener("pointerup", release);
document.addEventListener("pointercancel", release);
window.addEventListener("blur", release);
window.addEventListener("pagehide", release);

export function stepLight(delta) {
  light(level + delta);
}
export function startLight() {
  motion.onchange = renderLight;
  document.addEventListener("visibilitychange", renderLight);
  light(level);
}
