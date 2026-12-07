// Zero-dependency server: serves ./src and accepts image uploads at POST /upload
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "src");
const IMG_DIR = path.join(ROOT, "images");
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".css": "text/css",
  ".jpg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp"
};

// Detect the real image type from the file's first bytes (ignore the client's claim). SVG is refused on purpose.
function detectExt(b) {
  if (b.length > 12) {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ".jpg";
    if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ".png";
    if (b.slice(0, 4).toString() === "GIF8") return ".gif";
    if (b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP") return ".webp";
  }
  return null;
}

function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}

function handleUpload(req, res) {
  const chunks = [];
  let size = 0, aborted = false;
  req.on("data", (c) => {
    size += c.length;
    if (size > MAX_BYTES) {
      aborted = true;
      json(res, 413, { error: "Image too large (max 2 MB)" });
      req.destroy();
      return;
    }
    chunks.push(c);
  });
  req.on("end", () => {
    if (aborted) return;
    const buf = Buffer.concat(chunks);
    const ext = detectExt(buf);
    if (!ext) return json(res, 400, { error: "Only JPG, PNG, GIF or WEBP images are allowed" });
    fs.mkdirSync(IMG_DIR, { recursive: true });
    const name = crypto.randomBytes(8).toString("hex") + ext;
    fs.writeFileSync(path.join(IMG_DIR, name), buf);
    json(res, 200, { url: "images/" + name });
  });
  req.on("error", () => {});
}

function serveStatic(req, res) {
  let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (rel === "/") rel = "/index.html";
  const file = path.normalize(path.join(ROOT, rel));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(data);
  });
}

http.createServer((req, res) => {
  try {
    const p = new URL(req.url, "http://x").pathname;
    if (req.method === "POST" && p === "/upload") return handleUpload(req, res);
    if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res);
    res.writeHead(405); res.end("Method not allowed");
  } catch (e) { res.writeHead(400); res.end("Bad request"); }
}).listen(PORT, "0.0.0.0", () => {
  console.log("FoodTrace running:");
  console.log("  http://localhost:" + PORT + "/index.html");
  console.log("  (phone on same Wi-Fi: http://YOUR_PC_IP:" + PORT + "/consumer.html?id=1)");
});
