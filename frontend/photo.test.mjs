import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const { seed, renderSite } = await vite.ssrLoadModule("/src/site.js");
  const { illustrate, vary } = await vite.ssrLoadModule("/src/direction.js");
  const cafe = {
    ...seed("Restaurant"),
    brief: "A coffee shop",
    items: [
      "Autumn Spiced Latte",
      "Single-Origin Pour Over",
      "Chocolate Cake",
    ].map((title) => ({ title })),
  };
  const page = await browser.newPage();
  for (let n = 0; n < 6; n++) {
    const site = illustrate(vary(cafe, n));
    await page.setContent(renderSite(site), { timeout: 25000 });
    for (const width of [375, 705, 1300]) {
      await page.setViewportSize({ width, height: 800 });
      const result = await page.evaluate(() => ({
        photos: [...document.querySelectorAll("section img")].filter(
          (i) => i.naturalWidth > 0,
        ).length,
        overflow: document.documentElement.scrollWidth - innerWidth,
      }));
      assert.deepEqual(
        result,
        { photos: 4, overflow: 0 },
        site.layout + " " + width + " " + JSON.stringify(result),
      );
    }
    console.log(site.layout, site.accent, "4 photos, 3 widths OK");
  }
} finally {
  await browser.close();
  await vite.close();
}
