import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4198, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1380, height: 860 },
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.route("https://images.unsplash.com/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60"/>',
    }),
  );
  await page.goto("http://127.0.0.1:4198");
  const layers = page.getByLabel("Expand design layers");
  await layers.click();
  assert.equal(await layers.getAttribute("aria-pressed"), "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await layers
      .locator("span")
      .evaluate((el) => getComputedStyle(el).transitionDuration),
    "0s",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".tile").first().click();
  await click("Open editable template →");
  const frame = page.frameLocator("iframe");
  await frame.locator("h1").waitFor();
  console.log("Preview:", await frame.locator("h1").innerText());
  async function menu(id) {
    await frame.locator("summary").click();
    await frame.locator('.popup a[href="#' + id + '"]').click();
    await frame.locator("details:not([open])").waitFor({ state: "attached" });
    await frame.locator("#" + id).waitFor();
    assert.equal(await frame.locator("iframe").count(), 0);
  }
  for (const id of ["items", "about", "contact", "hero"]) await menu(id);
  await frame.locator("h1").click();
  await page.getByLabel("Headline", { exact: true }).fill("Example dining");
  await page.getByLabel("Headline", { exact: true }).blur();
  await frame.getByText("Example dining", { exact: true }).waitFor();
  await click("Undo");
  await frame.getByText("Gather around our table.").waitFor();
  await click("Redo");
  await click("Mobile");
  await click("Design");
  await page.getByLabel("Composition").selectOption("Bento");
  const separate = page.getByText("Separate page views", { exact: true });
  await separate.click();
  await frame.locator("#items[hidden]").waitFor({ state: "attached" });
  for (const id of ["items", "about", "contact", "hero"]) {
    await menu(id);
    assert.equal(await frame.locator("section:visible").count(), 1);
  }
  await frame.locator(".hero a.primary").click();
  await frame.locator("#contact").waitFor();
  await frame.locator('footer a[href="#entry-1"]').click();
  await frame.locator("#entry-1").waitFor();
  await frame.locator("footer .baseline a").click();
  await frame.locator("#hero").waitFor();
  await separate.click();
  await click("Connect");
  await page.getByLabel("WhatsApp with country code").fill("123456789");
  const event = page.waitForEvent("download");
  await click("ZIP");
  const download = await event;
  const files = unzipSync(fs.readFileSync(await download.path()));
  const html = strFromU8(files["index.html"]);
  assert.ok(html.includes("Example dining") && html.includes("canvas-site"));
  const output = await browser.newPage({
    viewport: { width: 375, height: 760 },
  });
  output.setDefaultTimeout(5000);
  output.on("pageerror", (e) => errors.push(e.message));
  await output.route("**/*", (route) =>
    route.request().isNavigationRequest()
      ? route.fulfill({ contentType: "text/html", body: html })
      : route.abort(),
  );
  await output.goto("http://localhost:4198/site");
  console.log("Runtime errors:", errors);
  await output.locator(".heart").first().click();
  await output.getByText("Saved", { exact: true }).click();
  assert.equal(await output.locator("article:visible").count(), 1);
  await output.locator('[data-step="1"]').first().click();
  assert.ok(
    (await output.locator("#cart a").getAttribute("href")).includes(
      "wa.me/123456789",
    ),
  );
  await output.locator("#cart [data-hold]").click({ delay: 1100 });
  assert.equal(await output.locator("#cart").innerText(), "");
  await output.locator(".clearSaved").click({ delay: 1100 });
  assert.equal(await output.locator("article:visible").count(), 0);
  await output.locator(".toggle").click();
  assert.ok(await output.locator("body.dark").count());
  const fits = (target) =>
    target.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.ok(await fits(output), "generated mobile overflow");
  await page.setViewportSize({ width: 375, height: 800 });
  assert.ok(await fits(page), "studio mobile overflow");
  await page.reload();
  await page.locator(".cover").first().waitFor();
  assert.ok(await fits(page), "home mobile overflow");
  await page.getByLabel("Favorite").click();
  await click("Saved");
  await page.locator(".cover").first().click();
  await frame.getByText("Example dining", { exact: true }).waitFor();
  await page.screenshot({
    path: path.join(os.tmpdir(), "canvas-mobile-check.png"),
  });
  assert.deepEqual(errors, []);
  console.log("PASSED");
} finally {
  await browser.close();
  await server.close();
}
