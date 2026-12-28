// Render static scenery once. Only the sparkles and lamp light change per frame.
const landscape = document.querySelector("#land"),
  sky = document.querySelector("#motion");
const ctx = landscape.getContext("2d"),
  fx = sky.getContext("2d");
const W = 1200,
  H = 720,
  shore = 475;
for (const canvas of [landscape, sky]) {
  canvas.width = 1800;
  canvas.height = 1080;
  canvas.getContext("2d").scale(1.5, 1.5);
}
let seed = 73;
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const palettes = [
  [
    "#101d3e",
    "#304877",
    "#907fa1",
    "#ffad8d",
    "#ffe0ac",
    "#776f92",
    "#444e75",
    "#263957",
    "#122741",
    "#091a2c",
  ],
  [
    "#041b32",
    "#104960",
    "#38888a",
    "#98d9bd",
    "#fee1a9",
    "#49858c",
    "#305f76",
    "#164157",
    "#0c2d40",
    "#061e31",
  ],
  [
    "#24163c",
    "#63386b",
    "#c16d83",
    "#ff9470",
    "#ffdf93",
    "#a86278",
    "#75476a",
    "#472f55",
    "#2a2241",
    "#18182e",
  ],
];
let colors,
  stars = [],
  ripples = [],
  flies = [],
  power = 0,
  target = 0,
  still = false,
  frame,
  last = 0;
function grad(c, a, b, stops) {
  let g = c.createLinearGradient(0, a, 0, b);
  stops.forEach(([x, v]) => g.addColorStop(x, v));
  return g;
}
function poly(c, color, ...pts) {
  c.fillStyle = color;
  c.beginPath();
  pts.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}
function box(c, col, x, y, w, h) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function orb(c, col, x, y, r) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function glow(c, col, x, y, r) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  box(c, g, x - r, y - r, r * 2, r * 2);
}
function pine(x, y, h, col) {
  box(ctx, col, x - h * 0.009, y - h, h * 0.018, h);
  for (let i = 1; i <= 12; i++) {
    let t = i / 14,
      w = h * (0.018 + t * 0.154),
      b = y - h + h * t;
    for (let side of [-1, 1]) {
      let end = x + side * w * (0.65 + rand() * 0.5);
      poly(
        ctx,
        col,
        [x - side * w * 0.15, b - h * 0.14],
        [end, b],
        [x + side * w * 0.47, b - h * 0.009],
        [end + side * 2, b + h * 0.027],
        [x, b + h * 0.008],
      );
    }
  }
}
function ridge(points, col, rough, trees = 0) {
  let line = [],
    noise = 0;
  for (let i = 1; i < points.length; i++) {
    let [a, b] = points[i - 1],
      [d, e] = points[i];
    for (let x = a; x < d; x += 2) {
      noise = noise * 0.88 + (rand() - 0.5) * rough;
      let y = b + ((e - b) * (x - a)) / (d - a) + noise + Math.sin(x / 17) * 2;
      line.push([x, y]);
      if (trees && rand() < 0.67)
        pine(x, y + 3, trees * (0.2 + 0.85 * rand()), col);
    }
  }
  poly(ctx, col, ...line, [W + 5, shore + 1], [-5, shore + 1]);
}
export function paint(kind) {
  seed = 72;
  colors = palettes[kind] || palettes[0];
  let p = colors;
  box(
    ctx,
    grad(ctx, 0, shore, [
      [0, p[0]],
      [0.41, p[1]],
      [0.69, p[2]],
      [0.88, p[3]],
      [1, p[4]],
    ]),
    0,
    0,
    W,
    H,
  );
  glow(ctx, "#ffbb8966", 400, 447, 277);
  stars = Array.from({ length: 220 }, () => [
    rand() * W,
    rand() * 310,
    rand() * 1.1 + 0.25,
    rand() * 7,
  ]);
  for (let i = 0; i < 60; i++) {
    let x = rand() * W,
      y = 275 + rand() * 158;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.024 + rand() * 0.045);
    glow(ctx, "#ffe3cc30", 0, 0, 50 + rand() * 210);
    ctx.restore();
  }
  glow(ctx, "#fff5cf38", 233, 159, 103);
  glow(ctx, "#fff5cf42", 233, 159, 46);
  orb(ctx, "#fff5da", 233, 159, 23);
  ridge(
    [
      [-4, 342],
      [122, 292],
      [230, 377],
      [311, 351],
      [455, 422],
      [566, 393],
      [681, 410],
      [873, 323],
      [921, 346],
      [1038, 267],
      [1205, 322],
    ],
    p[5],
    4,
  );
  ridge(
    [
      [-4, 279],
      [149, 359],
      [203, 351],
      [350, 408],
      [410, 401],
      [551, 447],
      [710, 419],
      [810, 372],
      [883, 379],
      [1059, 322],
      [1205, 261],
    ],
    p[6],
    3,
    8,
  );
  ridge(
    [
      [-4, 347],
      [125, 383],
      [223, 390],
      [374, 442],
      [524, 466],
      [706, 456],
      [851, 415],
      [1020, 395],
      [1205, 334],
    ],
    p[7],
    2,
    16,
  );
  ridge(
    [
      [-4, 365],
      [64, 381],
      [192, 427],
      [335, 448],
      [418, 471],
      [610, 484],
      [775, 459],
      [905, 446],
      [1010, 412],
      [1205, 387],
    ],
    p[8],
    1,
    35,
  );
  for (let i = 0; i < 85; i++) {
    let x = rand() * 265;
    pine(x, 449 + x * 0.08, 26 + (1 - x / 275) * rand() * 132, p[9]);
    x = 1035 + rand() * 175;
    pine(x, 443, 25 + (x - 1035) * rand() * 0.86, p[9]);
  }
  for (let [x, h] of [
    [878, 62],
    [895, 81],
    [910, 52],
    [1050, 83],
    [1075, 126],
    [1132, 166],
    [1172, 200],
    [31, 201],
    [100, 138],
    [168, 87],
  ])
    pine(x, 459, h, p[9]);
  poly(
    ctx,
    p[9],
    [0, 419],
    [190, 449],
    [272, 459],
    [344, 472],
    [344, 475],
    [0, 475],
  );
  poly(
    ctx,
    p[9],
    [756, 475],
    [891, 451],
    [1060, 439],
    [1200, 413],
    [1200, 475],
  );
  // Cabin, roof, timber siding and jetty
  box(ctx, p[9], 1004, 380, 9, 35);
  poly(
    ctx,
    "#262336",
    [913, 452],
    [913, 414],
    [945, 380],
    [1035, 410],
    [1035, 446],
  );
  poly(
    ctx,
    "#43303c",
    [915, 449],
    [915, 414],
    [945, 381],
    [975, 415],
    [975, 449],
  );
  for (let i = 0; i < 8; i++) box(ctx, "#160f2544", 916, 417 + i * 4, 118, 1);
  poly(
    ctx,
    p[9],
    [901, 417],
    [944, 370],
    [1004, 371],
    [1049, 416],
    [975, 416],
    [944, 384],
    [911, 417],
  );
  poly(
    ctx,
    p[7],
    [944, 370],
    [1004, 371],
    [1049, 416],
    [1041, 413],
    [1000, 375],
    [949, 375],
  );
  box(ctx, p[9], 938, 422, 14, 29);
  box(ctx, p[9], 812, 458, 125, 4);
  for (let x = 820; x < 920; x += 24) box(ctx, p[9], x, 459, 3, 14);
  // Reflected silhouette broken into horizontal wavelets
  for (let i = 0; i < H - shore; i++) {
    let shift = (rand() - 0.5) * (3 + i * 0.24);
    ctx.drawImage(
      landscape,
      0,
      (shore - 1 - i * 0.91) * 1.5,
      1800,
      1.5,
      shift - 27,
      shore + i,
      W + 54,
      1.5,
    );
  }
  box(
    ctx,
    grad(ctx, shore, H, [
      [0, p[1] + "4d"],
      [0.52, p[0] + "a6"],
      [1, p[9] + "f7"],
    ]),
    0,
    shore,
    W,
    H - shore,
  );
  for (let i = 0; i < 1500; i++)
    box(
      ctx,
      rand() < 0.5 ? "#ffefcf19" : "#08132a26",
      rand() * W,
      shore + rand() * 245,
      rand() * 55,
      0.3 + rand(),
    );
  ripples = Array.from({ length: 110 }, () => [rand(), rand(), rand() * 6]);
  flies = Array.from({ length: 26 }, () => [
    rand() * W,
    395 + rand() * 260,
    rand() * 6,
  ]);
  // Subtle grain keeps the twilight gradients smooth.
  let pixels = ctx.getImageData(0, 0, 1800, 1080),
    a = pixels.data;
  for (let i = 0; i < a.length; i += 4) {
    let n = (rand() - 0.5) * 9;
    a[i] += n;
    a[i + 1] += n;
    a[i + 2] += n;
  }
  ctx.putImageData(pixels, 0, 0);
  draw(0);
}
function draw(t) {
  fx.clearRect(0, 0, W, H);
  for (let [x, y, r, f] of stars) {
    fx.globalAlpha = 0.53 + 0.32 * Math.sin(t * 0.8 + f);
    orb(fx, "#fffbea", x, y, r);
  }
  fx.globalAlpha = 1;
  for (let [x, y, w, h] of [
    [923, 423, 10, 13],
    [959, 423, 10, 13],
    [941, 400, 8, 9],
    [986, 422, 13, 14],
    [1010, 422, 13, 14],
  ]) {
    box(fx, "#13172a", x, y, w, h);
    fx.globalAlpha = power;
    glow(fx, "#ff993ccc", x + w / 2, y + 6, 30);
    box(fx, "#ffda87", x, y, w, h);
    box(fx, "#a45a30", x + w / 2, y, 1, h);
    box(fx, "#a45a30", x, y + h * 0.45, w, 1);
    fx.globalAlpha = 1;
  }
  fx.globalAlpha = power;
  glow(fx, "#ffa4484d", 963, 428, 123);
  fx.globalAlpha = 1;
  for (let [a, b, f] of ripples) {
    let y = 476 + a * 134,
      dx = (b - 0.5) * (43 + a * 119) + Math.sin(t + f) * 6;
    fx.globalAlpha = (0.43 + 0.35 * Math.sin(t * 1.6 + f)) * (1 - a);
    box(fx, "#ffdeb0", 467 + dx * 1.8, y, 4 + 12 * b, 1.25);
    fx.globalAlpha *= power;
    box(fx, "#ffb850", 965 + dx, y, 3 + 18 * b, 1.8);
  }
  for (let [x, y, f] of flies) {
    fx.globalAlpha =
      (0.5 + 0.48 * Math.sin(t * 0.89 + f)) * (0.4 + 0.6 * power);
    let xx = x + Math.sin(t * 0.4 + f) * 16,
      yy = y + Math.cos(t * 0.65 + f) * 9;
    glow(fx, "#ffcd6288", xx, yy, 8);
    orb(fx, "#fff0a0", xx, yy, 1.35);
  }
  fx.globalAlpha = 1;
}
function cycle(now) {
  if (now - last > 40 || still) {
    last = now;
    power = still ? target : power + (target - power) * 0.18;
    draw(still ? 0 : now / 1000);
  }
  frame = still ? 0 : requestAnimationFrame(cycle);
}
export function pauseScene() {
  cancelAnimationFrame(frame);
  frame = 0;
}
export function illuminate(value, reduced) {
  target = value ? 0.28 + (0.72 * value) / 100 : 0;
  still = reduced;
  if (!frame) cycle(performance.now());
}
