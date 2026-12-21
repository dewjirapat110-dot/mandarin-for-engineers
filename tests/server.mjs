import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
export default async function setup() {
  const server = createServer(async (req, res) => {
    const file =
      req.url.split("?")[0].slice("/mandarin-for-engineers/".length) ||
      "index.html";
    if (!/^[\w./-]+$/.test(file) || file.includes(".."))
      return res.writeHead(400).end();
    try {
      const b = await readFile("dist/" + file);
      res.setHeader(
        "Content-Type",
        {
          ".html": "text/html",
          ".js": "text/javascript",
          ".css": "text/css",
          ".svg": "image/svg+xml",
          ".png": "image/png",
          ".webmanifest": "application/manifest+json",
        }[extname(file)] || "application/octet-stream",
      );
      res.end(b);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(4193, "127.0.0.1", resolve));
  return async () => {
    server.closeAllConnections();
    server.close();
  };
}
