import assert from "node:assert/strict";

// Run against the production Nginx container, not Astro's dev/preview server.
// Usage: node scripts/check-404.mjs http://127.0.0.1:18449
const base = process.argv[2] || "http://127.0.0.1:18449";
const missing = [
  "/die-seite-existiert-nicht",
  "/bla-bla-bla",
  "/blog/missing-probe-404",
  "/missing-probe-404.css",
  "/404",
  "/404/",
  "/404.html",
  "/de/die-seite-existiert-nicht",
  "/de/bla-bla-bla/",
  "/de/blog/missing-probe-404",
  "/de/missing-probe-404.css",
  "/de/404",
  "/de/404/",
  "/de/404/index.html",
];

for (const path of missing) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const html = await response.text();
  const german = path.startsWith("/de/");
  assert.equal(response.status, 404, path);
  assert.equal(response.headers.get("location"), null, path);
  assert.ok(
    html.includes(german ? "Der Hund war’s." : "The dog did it."),
    path,
  );
  assert.ok(html.includes(`lang="${german ? "de" : "en"}"`), path);
  assert.ok(html.includes('src="/images/illustrations/page-eaten.svg"'), path);
  for (const href of [
    german ? "/de/" : "/",
    `${german ? "/de" : ""}/products`,
    `${german ? "/de" : ""}/blog`,
  ]) {
    assert.ok(html.includes(`href="${href}"`), `${path}: link ${href}`);
  }
  assert.ok(
    html.includes("<nav") && html.includes("<footer"),
    `${path}: site layout`,
  );
  const head = await fetch(new URL(path, base), {
    method: "HEAD",
    redirect: "manual",
  });
  assert.equal(head.status, 404, `HEAD ${path}`);
  console.log(`PASS GET/HEAD 404 ${path} (${german ? "de" : "en"})`);
}

for (const path of [
  "/",
  "/de",
  "/de/",
  "/about",
  "/about/",
  "/de/about",
  "/products",
  "/de/products",
  "/blog/",
  "/de/blog/",
  "/images/logo.png",
  "/images/illustrations/page-eaten.svg",
]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  assert.equal(response.status, 200, path);
  console.log(`PASS 200 ${path}`);
}

for (const [path, target] of [
  ["/tags/all", "/tags/"],
  ["/tags/all/", "/tags/"],
  ["/de/tags/all", "/de/tags/"],
  ["/de/tags/all/", "/de/tags/"],
]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  assert.equal(response.status, 301, path);
  assert.equal(response.headers.get("location"), target, path);
  console.log(`PASS 301 ${path} → ${target}`);
}

const svg = await (
  await fetch(new URL("/images/illustrations/page-eaten.svg", base))
).text();
assert.ok(
  svg.includes("#cd002b") && !svg.includes("#6c63ff"),
  "logo red illustration",
);
const errorHtml = await (await fetch(new URL("/bla-bla-bla", base))).text();
const stylesheets = [
  ...errorHtml.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g),
];
assert.ok(stylesheets.length > 0, "error page includes site styles");
for (const [, href] of stylesheets) {
  const response = await fetch(new URL(href, base));
  assert.equal(response.status, 200, href);
  assert.ok(response.headers.get("content-type")?.includes("text/css"), href);
}
const sitemap = await (await fetch(new URL("/sitemap-0.xml", base))).text();
assert.ok(
  !/<loc>[^<]*\/(?:de\/)?404(?:\/|\.html)?<\/loc>/.test(sitemap),
  "404 pages excluded from sitemap",
);
console.log("PASS illustration color, site stylesheets, and sitemap");
