// ABOUTME: Local preview server with the extensionless .html URLs GitHub Pages serves.
// ABOUTME: Unknown paths get 404.html, like production.
const { createServer } = require("node:http");
const { existsSync, readFileSync, statSync } = require("node:fs");
const { resolve, extname, sep } = require("node:path");
const root = resolve(__dirname, "..");
const types = { ".html": "text/html", ".txt": "text/plain", ".xml": "application/xml", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2" };
createServer((req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = resolve(root, `.${path === "/" ? "/index.html" : path}`);
    if (!file.startsWith(root + sep)) throw new Error("Invalid path");
    if (!extname(file)) file += ".html";
    const year = path.match(/^\/(\d{4})(?:\.html)?$/)?.[1];
    if (year && !existsSync(file)) file = resolve(root, `years/${year}.html`);
    if (!statSync(file).isFile()) throw new Error("Not a file");
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end(readFileSync(resolve(root, "404.html")));
  }
}).listen(8000, "127.0.0.1", () => console.log("Preview: http://127.0.0.1:8000"));
