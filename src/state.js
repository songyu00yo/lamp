export const $ = (id) => document.getElementById(id);
export const store = localStorage;
export const motion = matchMedia("(prefers-reduced-motion: reduce)");
export const LANDSCAPE = 3,
  ANIME = 4,
  LOCAL = 5;
export const names = [
  "暮色湖畔",
  "极光松林",
  "落日余晖",
  "风景",
  "二次元",
  "我的图片",
];
// Keep the original keys so upgrades preserve the last photo and lamp settings.
let previous = {};
try {
  previous = JSON.parse(store.getItem("lamp2")) || {};
} catch {
  store.removeItem("lamp2");
}
export const prefs = {
  theme:
    Number.isInteger(previous.theme) && names[previous.theme]
      ? previous.theme
      : LANDSCAPE,
  address: typeof previous.address === "string" ? previous.address : undefined,
  last: previous.last > 0 && previous.last <= 100 ? Number(previous.last) : 65,
  rotate: previous.rotate !== false,
};
export function save() {
  store.setItem("lamp2", JSON.stringify(prefs));
}
let toastId;
export function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastId);
  toastId = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
export function animate(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
