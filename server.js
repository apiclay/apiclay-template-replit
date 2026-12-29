"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PUBLIC_DIR = path.join(__dirname, "public");
const APP_ID_RE = /^app_[A-Za-z0-9_-]{1,60}$/;

function readPublicConfig(env = process.env) {
  const rawAppId = String(env.APICLAY_APP_ID || "").trim();
  if (rawAppId.toLowerCase().startsWith("apiclay_")) {
    throw new Error(
      "Refusing to expose a secret apiclay_* API key to browsers. Set APICLAY_APP_ID to a public Client App ID (app_...) from https://apiclay.com/dashboard/client-apps."
    );
  }
  const appId = APP_ID_RE.test(rawAppId) ? rawAppId : "";
  const defaultRoute = String(env.APICLAY_DEFAULT_ROUTE || "vendor/search").trim();
  return { appId, defaultRoute };
}

function isRegularFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function resolveSdkFile() {
  const installed = path.join(__dirname, "node_modules", "@apiclay", "web", "index.js");
  if (isRegularFile(installed)) return installed;
  return null;
}

function resolvePublicFile(pathname, publicDir = PUBLIC_DIR) {
  const rootDir = path.resolve(publicDir);
  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const safePath = path.resolve(rootDir, rel);
  if (!safePath.startsWith(rootDir + path.sep) || !isRegularFile(safePath)) {
    return null;
  }
  return safePath;
}

function handleRequest(req, res, config, publicDir = PUBLIC_DIR) {
  const reqUrl = new URL(req.url || "/", "http://localhost");
  const pathname = reqUrl.pathname;

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  if (pathname === "/config.json") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(config));
    return;
  }

  if (pathname === "/vendor/apiclay-web.js") {
    const sdkFile = resolveSdkFile();
    if (!sdkFile) {
      res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Run `npm install` to install @apiclay/web.");
      return;
    }
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    const stream = fs.createReadStream(sdkFile);
    stream.on("error", () => {
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error");
    });
    stream.pipe(res);
    return;
  }

  const safePath = resolvePublicFile(pathname, publicDir);
  if (!safePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(safePath);
  const contentType =
    ext === ".html"
      ? "text/html; charset=utf-8"
      : ext === ".js"
        ? "application/javascript; charset=utf-8"
        : "text/plain; charset=utf-8";

  res.writeHead(200, { "Content-Type": contentType });
  const stream = fs.createReadStream(safePath);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  });
  stream.pipe(res);
}

function createServer(env = process.env) {
  const config = readPublicConfig(env);
  return http.createServer((req, res) => handleRequest(req, res, config));
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const server = createServer(process.env);
  server.listen(port, "0.0.0.0", () => {
    console.log(`ApiClay Replit starter listening on http://0.0.0.0:${port}`);
  });
}

module.exports = {
  readPublicConfig,
  isRegularFile,
  resolvePublicFile,
  handleRequest,
  createServer,
};
