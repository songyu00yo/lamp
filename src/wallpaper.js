import { $, prefs, save, animate, LANDSCAPE, ANIME } from "./state.js";
import { paint } from "./scene.js";
import { cachedPhoto, requestPhoto } from "./photos.js";
import { renderLight } from "./light.js";
export let landKind = 0;
let landReady = false,
  rotateId,
  wallRequest;
export function cancelWallpaper() {
  wallRequest?.abort();
  $("clock").removeAttribute("aria-busy");
}
export function toggleRotation() {
  prefs.rotate = !prefs.rotate;
  save();
  scheduleRotation();
}
function scheduleRotation() {
  clearInterval(rotateId);
  if (prefs.rotate)
    rotateId = setInterval(() => {
      if (!$("panel").open) next();
    }, 600000);
}
export function next() {
  theme(
    prefs.theme === LANDSCAPE || prefs.theme === ANIME
      ? prefs.theme
      : (prefs.theme + 1) % 3,
  );
}
export function apply(index, image, initial = false) {
  wallRequest?.abort();
  $("clock").removeAttribute("aria-busy");
  const wall = $("wall");
  if (image) {
    if (image.sourceBlob) {
      cachedPhoto({
        address: image.dataset.address,
        blob: image.sourceBlob,
      }).catch(() => {});
      delete image.sourceBlob;
    }
    wall.append(image);
    while (wall.children.length > 2) wall.firstChild.remove();
    wall.style.opacity = "1";
  } else {
    if (landKind !== index || !landReady) paint(index);
    landKind = index;
    landReady = true;
    wall.style.opacity = "0";
    if (!initial) animate($("world"), "change");
  }
  prefs.theme = index;
  prefs.address = image?.dataset.address;
  save();
  renderLight();
  scheduleRotation();
}
export async function theme(index, initial = false) {
  wallRequest?.abort();
  const ctrl = (wallRequest = new AbortController());
  if (index < LANDSCAPE) {
    apply(index, null, initial);
    return;
  }
  $("clock").setAttribute("aria-busy", "true");
  const exact =
    initial && prefs.address?.startsWith("https://t.alcy.cc/pic/")
      ? prefs.address
      : undefined;
  const photo = await requestPhoto(index, ctrl.signal, { exact });
  if (ctrl.signal.aborted) return;
  if (photo) apply(index, photo, initial);
  else $("clock").removeAttribute("aria-busy");
}
export function startWallpaper() {
  if (prefs.theme >= LANDSCAPE) {
    paint(0);
    landReady = true;
  }
  theme(prefs.theme, true);
  scheduleRotation();
}
