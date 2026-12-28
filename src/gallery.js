import { $, store, motion, names, LANDSCAPE, ANIME, LOCAL } from "./state.js";
import { cachedPhoto, requestPhoto } from "./photos.js";
import { apply, theme, landKind, cancelWallpaper } from "./wallpaper.js";
import { renderLight } from "./light.js";
import { pauseScene } from "./scene.js";
import { move, expandPhoto, springHome } from "./motion.js";

function photoSlot(index, i) {
  return { index, i, key: "preview-" + index + "-" + i };
}
const remote = [
  photoSlot(LANDSCAPE, 0),
  photoSlot(ANIME, 0),
  photoSlot(ANIME, 1),
];
const panel = $("panel"),
  grid = $("choices");
const local = { index: 0 };
let closing = false,
  round = 0,
  scrollLock = 0;
let localThumb;
function localPreview() {
  const img = new Image();
  img.alt = "本地";
  local.index = store.photo ? LOCAL : landKind;
  if (!store.photo && localThumb?.kind !== landKind) {
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 540;
    c.getContext("2d").drawImage($("land"), 0, 0, 900, 540);
    localThumb = { kind: landKind, url: c.toDataURL("image/jpeg", 0.93) };
  }
  img.src = store.photo || localThumb.url;
  local.image = img;
  showSlot(local);
}
function showSlot(slot) {
  const b = slot.button;
  if (!b?.isConnected || closing) return;
  // Hover belongs to the persistent frame. Incoming images only fade.
  const frame = b.firstElementChild;
  if (slot.image && slot.image !== frame.lastElementChild) {
    const old = frame.lastElementChild;
    const fresh = slot.image;
    frame.append(fresh);
    b.disabled = false;
    if (!motion.matches) {
      const fade = fresh.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: old ? 360 : 240,
        easing: "ease-in-out",
      });
      fade.finished.then(
        () => old?.remove(),
        () => old?.remove(),
      );
    } else old?.remove();
  }
  b.setAttribute("aria-busy", String(!!slot.ctrl));
}
export function gallery(fresh = false) {
  if (panel.open || closing) return;
  for (const a of document.getAnimations())
    if (a.id === "home-spring") a.cancel();
  round++;
  cancelWallpaper();
  grid.style.setProperty("--ratio", innerWidth / innerHeight);
  grid.replaceChildren();
  for (const [i, slot] of [...remote, local].entries()) {
    const b = (slot.button = document.createElement("button"));
    grid.append(b);
    b.append(document.createElement("span"));
    b.disabled = true;
    b.setAttribute(
      "aria-label",
      slot === local ? "本地" : names[slot.index] + " " + (slot.i + 1),
    );
    b.onclick = (e) => {
      if (slot === local && e.shiftKey) {
        $("file").click();
        return;
      }
      if (slot.image) leave(slot);
    };
    if (slot === local) localPreview();
    else {
      showSlot(slot);
      if (fresh || !slot.image) fillSlot(slot, fresh);
    }
  }
  pauseScene();
  panel.showModal();
  panel.focus({ preventScroll: true });
  move($("veil"), [{ opacity: 0 }, { opacity: 1 }], 360);
  Array.from(grid.children).forEach((b, i) => {
    const dx = i % 2 ? -17 : 17,
      dy = i < 2 ? 14 : -14;
    move(
      b,
      [
        {
          opacity: 0,
          transform: "translate(" + dx + "px," + dy + "px) scale(.89)",
        },
        { opacity: 1, transform: "none" },
      ],
      470,
      [0, 36, 52, 88][i],
    ).then(() => {
      if (!closing)
        b.getAnimations()
          .filter((a) => a.playState === "finished")
          .forEach((a) => a.cancel());
    });
  });
}
export function refresh() {
  if (!panel.open || closing) return;
  for (const slot of remote) fillSlot(slot, true);
}
export async function leave(selected) {
  if (closing || !panel.open) return;
  closing = true;
  const choice = selected?.button,
    img = selected?.image,
    veil = $("veil");
  stopSlots();
  local.button = null;
  const flight = choice ? expandPhoto(choice, img) : null;
  panel.classList.add("leaving");
  const sequence = [];
  if (!selected) springHome();
  for (const [i, b] of Array.from(grid.children).entries()) {
    if (b === choice) continue;
    const style = getComputedStyle(b);
    if (!selected && !motion.matches) {
      const dx = i % 2 ? -18 : 18,
        dy = i < 2 ? 12 : -12;
      sequence.push(
        b
          .animate(
            [
              {
                transform: style.transform,
                opacity: style.opacity,
                easing: "cubic-bezier(.36,.04,.44,1)",
              },
              {
                transform: "translate(" + dx + "px," + dy + "px) scale(.86)",
                opacity: 0,
              },
            ],
            { duration: 310, delay: [30, 15, 15, 0][i], fill: "both" },
          )
          .finished.catch(() => {}),
      );
      continue;
    }
    sequence.push(
      move(
        b,
        [
          { transform: style.transform, opacity: style.opacity },
          { opacity: 0, transform: selected ? "scale(.955)" : "scale(.92)" },
        ],
        selected ? 330 : 295,
      ),
    );
  }
  sequence.push(
    move(
      veil,
      [
        { opacity: getComputedStyle(veil).opacity },
        { opacity: selected ? 1 : 0 },
      ],
      selected ? 180 : 370,
      selected ? 0 : 58,
    ),
  );
  if (flight) sequence.push(flight.finished);
  try {
    await Promise.all(sequence);
    if (selected) {
      const index = selected.index;
      const wall = $("wall");
      wall.classList.add("instant");
      flight.content.cancel();
      if (index >= LANDSCAPE) img.style.animation = "none";
      if (selected !== local) selected.image = null;
      apply(index, index < LANDSCAPE ? null : img, true);
      void wall.offsetWidth;
      wall.classList.remove("instant");
      if (selected !== local) selected.ready = restore(selected);
    }
  } finally {
    panel.close();
    renderLight();
    flight?.layer.remove();
    panel.classList.remove("leaving", "returning");
    veil.getAnimations().forEach((a) => a.cancel());
    grid.replaceChildren();
    closing = false;
  }
}
panel.oncancel = (e) => {
  e.preventDefault();
  leave();
};
panel.onwheel = (e) => {
  e.preventDefault();
  if (Math.abs(e.deltaY) < 5 || performance.now() < scrollLock) return;
  scrollLock = performance.now() + 850;
  refresh();
};
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => {
  e.preventDefault();
  if (!closing && e.dataTransfer.files.length)
    importPhoto(e.dataTransfer.files[0]);
});
async function restore(slot) {
  const item = await cachedPhoto(null, slot.key).catch(() => null);
  if (!item?.blob || !item.address) return;
  const img = new Image();
  img.src = URL.createObjectURL(item.blob);
  try {
    await img.decode();
    if (!slot.image) {
      img.sourceBlob = item.blob;
      img.dataset.address = item.address;
      img.alt = names[slot.index] + " " + (slot.i + 1);
      slot.image = img;
      showSlot(slot);
    }
  } catch {
  } finally {
    URL.revokeObjectURL(img.src);
  }
}
for (const slot of remote) slot.ready = restore(slot);
function stopSlots() {
  for (const slot of remote) {
    slot.button = null;
    slot.ctrl?.abort();
    slot.ctrl = null;
  }
}
async function fillSlot(slot, force = false, background = false) {
  if (slot.ctrl && !force) return;
  slot.ctrl?.abort();
  const ctrl = (slot.ctrl = new AbortController());
  showSlot(slot);
  try {
    await slot.ready;
    if (ctrl.signal.aborted || (slot.image && !force)) return;

    const img = await requestPhoto(slot.index, ctrl.signal, {
      duplicate: (address) =>
        remote.some((other) => other.image?.dataset.address === address),
      limit: background ? 2 : Infinity,
    });
    if (!img || ctrl.signal.aborted) return;
    img.alt = names[slot.index] + " " + (slot.i + 1);
    slot.image = img;
    cachedPhoto(
      { address: img.dataset.address, blob: img.sourceBlob },
      slot.key,
    ).catch(() => {});
  } finally {
    if (slot.ctrl === ctrl) {
      slot.ctrl = null;
      showSlot(slot);
      if (background && slot.button && !slot.image) fillSlot(slot);
    }
  }
}
setTimeout(() => {
  if (!round && navigator.onLine)
    for (const slot of remote) fillSlot(slot, false, true);
}, 450);
$("file").onchange = (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  importPhoto(file);
};
async function importPhoto(file) {
  if (!file) return;
  try {
    if (
      file.size > 20000000 ||
      !["image/jpeg", "image/webp", "image/png"].includes(file.type)
    )
      throw Error();
    const bitmap = await createImageBitmap(file),
      canvas = document.createElement("canvas"),
      s = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    canvas.width = bitmap.width * s;
    canvas.height = bitmap.height * s;
    canvas
      .getContext("2d")
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    store.photo = canvas.toDataURL("image/jpeg", 0.86);
    if (panel.open) localPreview();
    else theme(LOCAL);
  } catch {
    alert("请选择 20 MB 以内的 JPG、PNG 或 WebP 图片。");
  }
}
