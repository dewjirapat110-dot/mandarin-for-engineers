import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile())
  .map((x) =>
    (x.parentPath + "/" + x.name).replaceAll("\\", "/").split("dist/").at(-1),
  )
  .filter((x) => x !== "sw.js");
const hash = createHash("sha256");
for (const f of files) hash.update(readFileSync("dist/" + f));
writeFileSync(
  "dist/sw.js",
  `const cache='mfe-${hash.digest("hex").slice(0, 12)}'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(${JSON.stringify(["./", ...files])})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mfe-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
`,
);
