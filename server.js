const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const UPLOADS_DIR = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(ROOT, "uploads");
const CONFIG_FILE = path.join(DATA_DIR, "site-config.json");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");

const MAX_BODY_BYTES = 12 * 1024 * 1024; // 12 MB max
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const LOGIN_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const MAX_LOGIN_FAILURES = 5;

const sessions = new Map(); // token -> { username, csrfToken, expiresAt }
const loginAttempts = new Map(); // ip -> { count, resetAt }

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin"
};

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const actual = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function safeTokenEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  return bufA.length > 0 && bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function loadOrCreateAuth() {
  ensureDirs();
  if (fs.existsSync(AUTH_FILE)) {
    return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8"));
  }
  const initialUser = process.env.ADMIN_USER || "admin";
  const initialPass = process.env.ADMIN_PASS || "Balloon@2026";
  const { salt, hash } = hashPassword(initialPass);
  const record = { username: initialUser, salt, hash };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), "utf8");
  return record;
}

function readJsonFile(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  ensureDirs();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function getSession(req) {
  const cookies = parseCookies(req);
  const token = cookies.bm_admin_session;
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { token, ...session };
}

function getRequestHost(req) {
  const fwdHost = req.headers["x-forwarded-host"];
  if (fwdHost) return String(fwdHost).split(",")[0].trim();
  return req.headers.host || "";
}

function isHttpsRequest(req) {
  const proto = req.headers["x-forwarded-proto"];
  return Boolean(req.socket.encrypted || (proto && String(proto).split(",")[0].trim() === "https"));
}

function buildSessionCookie(req, token, maxAgeSec) {
  const secureFlag = isHttpsRequest(req) ? "; Secure" : "";
  return `bm_admin_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}${secureFlag}`;
}

function isSameOrigin(req) {
  const host = getRequestHost(req);
  const origin = req.headers.origin;
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  const referer = req.headers.referer;
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  return true;
}

function sanitizeUrl(url, fallback = "") {
  const raw = String(url || "").trim();
  if (!raw) return fallback;
  if (/^(https?:\/\/|\.\/|\/)/i.test(raw)) return raw;
  return fallback;
}

function validateAndSanitizeConfig(cfg) {
  if (!cfg || typeof cfg !== "object" || !cfg.brand) {
    throw new Error("Invalid configuration structure");
  }
  const digits = String(cfg.brand.phoneRaw || "").replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) {
    throw new Error("Phone digits must be between 8 and 15 digits");
  }
  cfg.brand.phoneRaw = digits;
  cfg.brand.name = String(cfg.brand.name || "Vigu Celebration").slice(0, 80);
  cfg.brand.tagline = String(cfg.brand.tagline || "").slice(0, 120);
  cfg.brand.logoMonogram = String(cfg.brand.logoMonogram || "VC").slice(0, 4);
  cfg.brand.logoUrl = sanitizeUrl(cfg.brand.logoUrl, "");
  cfg.brand.instagramUrl = sanitizeUrl(cfg.brand.instagramUrl, "");

  if (Array.isArray(cfg.theatreSuites)) {
    cfg.theatreSuites.forEach((s) => {
      s.img = sanitizeUrl(s.img, "./assets/theatre-celebration.jpg");
    });
  }
  if (Array.isArray(cfg.offers)) {
    cfg.offers.forEach((o) => {
      o.img = sanitizeUrl(o.img, "./assets/theatre-celebration.jpg");
    });
  }
  if (Array.isArray(cfg.categories)) {
    cfg.categories.forEach((cat) => {
      if (Array.isArray(cat.items)) {
        cat.items.forEach((item) => {
          item.img = sanitizeUrl(item.img, "./assets/theatre-celebration.jpg");
        });
      }
    });
  }
  if (Array.isArray(cfg.portfolio)) {
    cfg.portfolio.forEach((p) => {
      p.img = sanitizeUrl(p.img, "./assets/theatre-celebration.jpg");
    });
  }
  return cfg;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

async function handleApi(req, res, cleanUrl) {
  if (req.method === "GET" && cleanUrl === "/api/config") {
    const saved = readJsonFile(CONFIG_FILE, null);
    return sendJson(res, 200, { config: saved });
  }

  if (req.method === "POST" && cleanUrl === "/api/inquiries") {
    try {
      const body = await readJsonBody(req);
      const list = readJsonFile(INQUIRIES_FILE, []);
      const entry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        status: "New",
        source: String(body.source || "Website").slice(0, 60),
        packageTitle: String(body.packageTitle || "Custom Event").slice(0, 160),
        name: String(body.name || "").slice(0, 120),
        phone: String(body.phone || "").slice(0, 80),
        eventDate: String(body.eventDate || "").slice(0, 40),
        venue: String(body.venue || "").slice(0, 120),
        notes: String(body.notes || "").slice(0, 1000)
      };
      list.unshift(entry);
      writeJsonFile(INQUIRIES_FILE, list.slice(0, 500));
      return sendJson(res, 201, { ok: true, inquiry: entry });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "GET" && cleanUrl === "/api/admin/session") {
    const session = getSession(req);
    if (!session) return sendJson(res, 200, { authenticated: false });
    return sendJson(res, 200, {
      authenticated: true,
      username: session.username,
      csrfToken: session.csrfToken
    });
  }

  if (req.method === "POST" && cleanUrl === "/api/admin/login") {
    if (!isSameOrigin(req)) {
      return sendJson(res, 403, { error: "Cross-origin login blocked" });
    }
    const clientIp = req.socket.remoteAddress || "unknown";
    const attempt = loginAttempts.get(clientIp);
    if (attempt && Date.now() < attempt.resetAt && attempt.count >= MAX_LOGIN_FAILURES) {
      const minsLeft = Math.ceil((attempt.resetAt - Date.now()) / 60000);
      return sendJson(res, 429, {
        error: `Too many failed attempts. Try again in ${minsLeft} minute(s).`
      });
    }

    try {
      const { username, password } = await readJsonBody(req);
      const auth = loadOrCreateAuth();
      if (
        String(username || "").trim() === auth.username &&
        verifyPassword(String(password || ""), auth.salt, auth.hash)
      ) {
        loginAttempts.delete(clientIp);
        const token = crypto.randomBytes(32).toString("hex");
        const csrfToken = crypto.randomBytes(24).toString("hex");
        sessions.set(token, {
          username: auth.username,
          csrfToken,
          expiresAt: Date.now() + SESSION_TTL_MS
        });
        return sendJson(
          res,
          200,
          { ok: true, username: auth.username, csrfToken },
          {
            "Set-Cookie": buildSessionCookie(req, token, SESSION_TTL_MS / 1000)
          }
        );
      }

      const prevCount = attempt && Date.now() < attempt.resetAt ? attempt.count : 0;
      loginAttempts.set(clientIp, {
        count: prevCount + 1,
        resetAt: attempt && Date.now() < attempt.resetAt ? attempt.resetAt : Date.now() + LOGIN_WINDOW_MS
      });
      return sendJson(res, 401, { error: "Invalid username or password" });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && cleanUrl === "/api/admin/logout") {
    const session = getSession(req);
    if (session) sessions.delete(session.token);
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": buildSessionCookie(req, "", 0) }
    );
  }

  // Protected Admin Routes
  const session = getSession(req);
  if (!session) {
    return sendJson(res, 401, { error: "Authentication required" });
  }

  // Enforce CSRF + Same-Origin on all mutating admin endpoints
  if (req.method !== "GET") {
    if (!isSameOrigin(req) || !safeTokenEqual(req.headers["x-csrf-token"], session.csrfToken)) {
      return sendJson(res, 403, { error: "Invalid security token (CSRF check failed)" });
    }
  }

  if (req.method === "POST" && cleanUrl === "/api/admin/config") {
    try {
      const { config } = await readJsonBody(req);
      const sanitized = validateAndSanitizeConfig(config);
      writeJsonFile(CONFIG_FILE, sanitized);
      return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && cleanUrl === "/api/admin/upload") {
    try {
      const { filename, dataUrl } = await readJsonBody(req);
      const match = String(dataUrl || "").match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
      if (!match) {
        return sendJson(res, 400, { error: "Unsupported image format. Use PNG, JPG, or WEBP." });
      }
      const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
      const baseSlug = String(filename || "photo")
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-z0-9_-]/gi, "-")
        .slice(0, 40);
      const outName = `${Date.now()}-${baseSlug || "photo"}.${ext}`;
      ensureDirs();
      fs.writeFileSync(path.join(UPLOADS_DIR, outName), Buffer.from(match[2], "base64"));
      return sendJson(res, 201, { ok: true, url: `./uploads/${outName}` });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "GET" && cleanUrl === "/api/admin/inquiries") {
    const list = readJsonFile(INQUIRIES_FILE, []);
    return sendJson(res, 200, { inquiries: list });
  }

  if (req.method === "PATCH" && cleanUrl === "/api/admin/inquiries") {
    try {
      const { id, status } = await readJsonBody(req);
      const list = readJsonFile(INQUIRIES_FILE, []);
      const item = list.find((row) => row.id === id);
      if (!item) return sendJson(res, 404, { error: "Inquiry not found" });
      item.status = String(status || "New").slice(0, 40);
      writeJsonFile(INQUIRIES_FILE, list);
      return sendJson(res, 200, { ok: true, inquiry: item });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && cleanUrl === "/api/admin/credentials") {
    try {
      const { currentPassword, newUsername, newPassword } = await readJsonBody(req);
      const auth = loadOrCreateAuth();
      if (!verifyPassword(String(currentPassword || ""), auth.salt, auth.hash)) {
        return sendJson(res, 403, { error: "Current password is incorrect" });
      }
      const updatedUser = String(newUsername || auth.username).trim() || auth.username;
      const passToHash = newPassword && String(newPassword).length >= 8 ? String(newPassword) : null;
      if (newPassword && !passToHash) {
        return sendJson(res, 400, { error: "New password must be at least 8 characters" });
      }
      const nextAuth = passToHash
        ? { username: updatedUser, ...hashPassword(passToHash) }
        : { ...auth, username: updatedUser };
      writeJsonFile(AUTH_FILE, nextAuth);
      // Invalidate old sessions and issue a fresh token for the current admin
      sessions.clear();
      const newToken = crypto.randomBytes(32).toString("hex");
      const newCsrf = crypto.randomBytes(24).toString("hex");
      sessions.set(newToken, {
        username: nextAuth.username,
        csrfToken: newCsrf,
        expiresAt: Date.now() + SESSION_TTL_MS
      });
      return sendJson(
        res,
        200,
        { ok: true, username: nextAuth.username, csrfToken: newCsrf },
        {
          "Set-Cookie": buildSessionCookie(req, newToken, SESSION_TTL_MS / 1000)
        }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: "API route not found" });
}

loadOrCreateAuth();

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || "/").split("?")[0];

  if (cleanUrl === "/health") {
    return sendJson(res, 200, { ok: true });
  }

  if (cleanUrl.startsWith("/api/")) {
    handleApi(req, res, cleanUrl);
    return;
  }

  const relPath = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
  const safePath = path.normalize(path.join(ROOT, relPath));
  const baseName = path.basename(safePath);

  if (
    !safePath.startsWith(ROOT) ||
    safePath.startsWith(DATA_DIR) ||
    baseName === "server.js" ||
    baseName === "package.json" ||
    baseName.startsWith(".")
  ) {
    res.writeHead(403, SECURITY_HEADERS);
    res.end("Forbidden");
    return;
  }

  // Also serve uploaded assets when UPLOADS_DIR is customized outside ROOT
  const fileToRead = cleanUrl.startsWith("/uploads/")
    ? path.normalize(path.join(UPLOADS_DIR, cleanUrl.slice("/uploads/".length)))
    : safePath;
  if (cleanUrl.startsWith("/uploads/") && !fileToRead.startsWith(UPLOADS_DIR + path.sep)) {
    res.writeHead(403, SECURITY_HEADERS);
    res.end("Forbidden");
    return;
  }

  fs.readFile(fileToRead, (err, content) => {
    if (err) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Not Found");
      return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream"
    });
    res.end(content);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Vigu Celebration server running at http://${HOST}:${PORT}/`);
});
