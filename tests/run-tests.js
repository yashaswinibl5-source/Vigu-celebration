const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:4173";
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "Balloon@2026";
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}\n  -> ${err && err.stack ? err.stack : err}`);
    failed++;
  }
}

async function run() {
  console.log(`Running Vigu Celebration Automated Test Suite against ${BASE_URL}\n`);

  // 1. Server Health & Static Asset Integrity
  await test("GET /health returns 200 {ok:true}", async () => {
    const res = await fetch(`${BASE_URL}/health`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.ok, true);
  });

  await test("GET / returns index.html with Vigu Celebration branding and no top Consultation button", async () => {
    const res = await fetch(`${BASE_URL}/`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.headers.get("x-frame-options"), "DENY");
    assert.strictEqual(res.headers.get("x-content-type-options"), "nosniff");
    const html = await res.text();
    assert.ok(html.includes("Vigu Celebration"), "Missing Vigu Celebration title");
    assert.ok(!html.includes('class="btn-primary navbar__cta"'), "Top navbar Consultation button should be removed");
    assert.ok(html.includes('id="private-theatre"'), "Missing #private-theatre section");
    assert.ok(html.includes('id="budget-planner"'), "Missing #budget-planner section");
    assert.ok(html.includes('id="portfolio"'), "Missing #portfolio section");
    assert.ok(html.includes('id="policies"'), "Missing #policies section");
  });

  await test("GET /admin.html, /css/styles.css, /css/admin.css, /js/data.js, /js/app.js, /js/admin.js all return 200", async () => {
    const paths = [
      "/admin.html",
      "/css/styles.css",
      "/css/admin.css",
      "/js/data.js",
      "/js/app.js",
      "/js/admin.js",
      "/assets/theatre-celebration.jpg"
    ];
    for (const p of paths) {
      const res = await fetch(`${BASE_URL}${p}`);
      assert.strictEqual(res.status, 200, `Expected 200 for ${p}, got ${res.status}`);
    }
  });

  // 2. Data Model Validation
  await test("js/data.js defines valid BM_DEFAULT_DATA schema (brand, single theatre suite, offers, 7 categories, signaturePackages, portfolio)", async () => {
    const code = fs.readFileSync(path.join(ROOT, "js", "data.js"), "utf8");
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox);
    const data = sandbox.window.BM_DEFAULT_DATA;
    assert.ok(data, "BM_DEFAULT_DATA missing");
    assert.strictEqual(data.brand.name, "Vigu Celebration");
    assert.strictEqual(data.brand.phoneRaw, "916360411377");
    assert.strictEqual(data.theatreSuites.length, 1);
    assert.strictEqual(data.theatreSuites[0].title, "Vigu Cozy Private Theatre");
    assert.strictEqual(data.categories.length, 7);
    assert.strictEqual(data.signaturePackages.length, 3);
    assert.ok(data.occasions.length >= 12);
    assert.ok(data.portfolio.length >= 25);
  });

  // 3. Public Config & Inquiry Logging
  await test("GET /api/config returns 200 and phone number 916360411377", async () => {
    const res = await fetch(`${BASE_URL}/api/config`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    if (json.config) {
      assert.strictEqual(json.config.brand.phoneRaw, "916360411377");
      assert.strictEqual(json.config.brand.name, "Vigu Celebration");
    }
  });

  // 4. Security Boundaries (Protected Files, Unauth, CSRF)
  await test("Protected files (/data/admin-auth.json, /data/site-config.json, /server.js, /package.json, /.gitignore) return 403", async () => {
    for (const p of ["/data/admin-auth.json", "/data/site-config.json", "/server.js", "/package.json", "/.gitignore"]) {
      const res = await fetch(`${BASE_URL}${p}`);
      assert.strictEqual(res.status, 403, `Expected 403 for ${p}, got ${res.status}`);
    }
  });

  await test("Unauthenticated admin endpoints return 401 and session returns authenticated:false", async () => {
    const sRes = await fetch(`${BASE_URL}/api/admin/session`);
    assert.strictEqual(sRes.status, 200);
    assert.strictEqual((await sRes.json()).authenticated, false);

    const iRes = await fetch(`${BASE_URL}/api/admin/inquiries`);
    assert.strictEqual(iRes.status, 401);

    const cRes = await fetch(`${BASE_URL}/api/admin/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config: {} })
    });
    assert.strictEqual(cRes.status, 401);
  });

  await test("Admin login rejects bad password (401) and accepts valid password (200 + HttpOnly cookie + CSRF token)", async () => {
    const bad = await fetch(`${BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: ADMIN_USER, password: "wrong-password" })
    });
    assert.strictEqual(bad.status, 401);

    const good = await fetch(`${BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: ADMIN_USER, password: ADMIN_PASS })
    });
    assert.strictEqual(good.status, 200);
    const setCookie = good.headers.get("set-cookie") || "";
    assert.ok(setCookie.includes("bm_admin_session="), "Missing session cookie");
    assert.ok(setCookie.includes("HttpOnly"), "Missing HttpOnly flag");
    const body = await good.json();
    assert.ok(body.csrfToken, "Missing csrfToken");

    const cookie = setCookie.split(";")[0];

    // Verify CSRF check blocks missing X-CSRF-Token
    const noCsrf = await fetch(`${BASE_URL}/api/admin/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ config: {} })
    });
    assert.strictEqual(noCsrf.status, 403);

    // Verify logout clears session
    const logout = await fetch(`${BASE_URL}/api/admin/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie, "X-CSRF-Token": body.csrfToken }
    });
    assert.strictEqual(logout.status, 200);
  });

  await test("Validation rejects invalid config phone digits when authenticated with valid CSRF", async () => {
    const login = await fetch(`${BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: ADMIN_USER, password: ADMIN_PASS })
    });
    const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
    const { csrfToken } = await login.json();

    const invalid = await fetch(`${BASE_URL}/api/admin/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie, "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ config: { brand: { phoneRaw: "123" } } })
    });
    assert.strictEqual(invalid.status, 400);
  });

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
