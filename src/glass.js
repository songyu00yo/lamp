import { $ } from "./state.js";
for (const [lens, id] of [
  [$("clock"), "map"],
  [$("level"), "barMap"],
]) {
  lens.onpointermove = (e) => {
    if (e.buttons) return;
    const r = lens.getBoundingClientRect();
    const t = (e.clientX - r.left) / r.width;
    lens.style.setProperty("--glint", 100 * (1 - t) + "%");
  };
  lens.onpointerleave = () => lens.style.removeProperty("--glint");
  function refract() {
    const w = lens.offsetWidth,
      h = lens.offsetHeight,
      r = parseFloat(getComputedStyle(lens).borderRadius);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d"),
      img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const dx = x - Math.max(r, Math.min(w - r, x)),
          dy = y - Math.max(r, Math.min(h - r, y));
        const len = Math.hypot(dx, dy),
          depth = Math.max(0, r - len);
        const bend = (110 * Math.exp(-depth / 5.4)) / Math.max(1, len);
        const k = (y * w + x) * 4;
        img.data[k] = 128 - dx * bend;
        img.data[k + 1] = 128 - dy * bend;
        img.data[k + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    $(id).setAttribute("href", c.toDataURL());
  }
  new ResizeObserver(refract).observe(lens);
}
