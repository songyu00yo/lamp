const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

test("clock, dimmer and offline wallpaper picker", async (t) => {
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--allow-file-access-from-files"],
  });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1024, height: 600 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(8000);
  await page.addInitScript(() => {
    localStorage.lamp2 ||= JSON.stringify({ theme: 0, rotate: false });
    localStorage.brightness ||= "42";
    // Simulate the image service resolving each random request to a stable path.
    const fetchImage = window.fetch.bind(window);
    window.fetch = (url, options) => {
      const target = url.replace(
        /^https:\/\/t\.alcy\.cc\/(fj|moe)\?t=(.+)$/,
        "https://t.alcy.cc/pic/$1/$2.png",
      );
      return fetchImage(target, options);
    };
    window.sent = [];
    window.__TAURI__ = {
      core: { invoke: async (_, args) => window.sent.push(args.brightness) },
    };
  });
  let requests = 0;
  await page.route("https://t.alcy.cc/**", (route) => {
    requests++;
    if (requests === 1)
      return route.fulfill({
        status: 503,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    return route.fulfill({
      path: path.join(__dirname, "../src-tauri/icons/128x128.png"),
      contentType: "image/png",
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await page.goto(
    pathToFileURL(path.join(__dirname, "../src/index.html")).href,
  );
  const slider = page.locator("#brightness");
  const clock = page.locator("#clock");
  const time = await clock.getAttribute("aria-label");
  assert.match(time, /^\d\d:\d\d:\d\d$/);
  await page.waitForFunction(
    (t) => document.querySelector("#clock").ariaLabel !== t,
    time,
  );
  await slider.press("ArrowRight");
  await page.click("#power");
  assert.equal(await slider.inputValue(), "0");
  await page.click("#power");
  assert.equal(await slider.inputValue(), "43");
  const before = await page.evaluate(() => window.sent.length);
  await page.mouse.move(390, 498);
  await page.mouse.down();
  await page.mouse.move(620, 498, { steps: 10 });
  assert.equal(await page.evaluate(() => window.sent.length), before);
  await page.mouse.up();
  assert.equal(await page.evaluate(() => window.sent.length), before + 1);
  const last = await slider.inputValue();
  const right = () => page.mouse.click(200, 140, { button: "right" });
  const full = () =>
    page.waitForFunction(
      () =>
        document.querySelectorAll("#choices button img:last-child").length ===
        4,
    );
  await right();
  await full();
  assert.deepEqual(
    await page
      .locator("#choices button img:last-child")
      .evaluateAll((images) => images.map((i) => i.alt)),
    ["风景 1", "二次元 1", "二次元 2", "本地"],
  );
  await right();
  await page.waitForSelector("#panel", { state: "hidden" });
  const previous = requests;
  await right();
  await page.waitForFunction(
    () =>
      document.querySelectorAll('#choices button[aria-busy="false"]').length ===
      4,
  );
  assert.equal(requests - previous, 3);
  await page.locator("#choices button").first().click();
  await page.waitForSelector("#wall img");
  await page.unrouteAll({ behavior: "wait" });
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector("#wall img");
  assert.equal(await slider.inputValue(), last);
  await clock.click({ delay: 800 });
  await full();
  assert.deepEqual(errors, []);
});
