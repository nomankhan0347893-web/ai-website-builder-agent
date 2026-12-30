import assert from "node:assert/strict";
import { createServer } from "vite";
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { seed, merge, contrast, renderSite, themes, safe } =
    await vite.ssrLoadModule("/src/site.js");
  assert.equal(safe("javascript:alert(1)"), "");
  assert.equal(contrast("#ffffff"), "#111");
  assert.equal(contrast("#000000"), "white");
  for (const kind of Object.keys(themes)) {
    const base = seed(kind);
    const next = merge(base, {
      headline: "<script>alert(1)</script>",
      accent: "red",
      sections: ["hero"],
      layout: "bad",
    });
    assert.equal(next.accent, base.accent);
    assert.deepEqual(next.sections, base.sections);
    assert.equal(next.layout, base.layout);
    for (const language of ["English", "Urdu", "Roman Urdu"]) {
      const html = renderSite({ ...next, language });
      assert.ok(!html.includes("<script>alert(1)"));
      assert.equal(html.includes('dir="rtl"'), language === "Urdu");
      assert.equal((html.match(/<section id=/g) || []).length, 4);
      assert.ok(html.includes("data-tilt"));
    }
  }
  console.log("Unit checks passed for all six templates and three languages");
} finally {
  await vite.close();
}
