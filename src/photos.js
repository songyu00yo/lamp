import { names, store, ANIME, LOCAL } from "./state.js";
const db = new Promise((resolve) => {
  const open = indexedDB.open("lamp-wallpaper", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("image");
  open.onsuccess = () => resolve(open.result);
  open.onerror = open.onblocked = () => resolve(null);
}).catch(() => null);
export async function cachedPhoto(value, key = "current") {
  const storage = await db;
  if (!storage) return;
  return new Promise((resolve) => {
    const tx = storage.transaction("image", value ? "readwrite" : "readonly");
    const slot = tx.objectStore("image");
    const req = value ? slot.put(value, key) : slot.get(key);
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => resolve(null);
  });
}
async function loadPhoto(index, signal, exact) {
  const url =
    exact ||
    "https://t.alcy.cc/" +
      (index === ANIME ? "moe" : "fj") +
      "?t=" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2);
  const img = new Image();
  img.alt = names[index];
  if (index === LOCAL) img.src = store.photo;
  else {
    const cached = exact ? await cachedPhoto().catch(() => null) : null;
    if (cached?.address === url) {
      img.dataset.address = url;
      img.src = URL.createObjectURL(cached.blob);
    } else {
      const response = await fetch(url, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(8500)]),
      });
      if (!response.ok) throw Error("无法获取图片");
      const blob = await response.blob();
      img.dataset.address = response.url;
      img.src = URL.createObjectURL(blob);
      img.sourceBlob = blob;
    }
  }
  try {
    await img.decode();
    return img;
  } finally {
    if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
  }
}
function waitForRetry(signal, failures) {
  return new Promise((resolve) => {
    const delay =
      Math.min(15000, 250 * 2 ** Math.min(failures, 6)) + Math.random() * 230;
    const timer = setTimeout(done, delay);
    function done() {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      window.removeEventListener("online", done);
      resolve();
    }
    signal.addEventListener("abort", done, { once: true });
    window.addEventListener("online", done, { once: true });
    if (signal.aborted) done();
  });
}
export async function requestPhoto(
  index,
  signal,
  { duplicate, exact, limit = Infinity } = {},
) {
  let failures = 0;
  while (!signal.aborted) {
    try {
      const img = await loadPhoto(index, signal, exact);
      if (signal.aborted) return;
      if (!duplicate?.(img.dataset.address)) {
        return img;
      }
    } catch {
      if (signal.aborted) return;
      if (index === LOCAL) return;
    }
    exact = undefined;
    if (failures + 1 >= limit) return;
    await waitForRetry(signal, failures++);
  }
}
