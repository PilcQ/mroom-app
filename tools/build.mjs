// Builds dist/: stamps a version into file names for cache busting and writes one
// web app manifest per M Room shop, so an installed app always opens the same shop.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isHidden } from "../supabase/functions/mroom/handler.mjs";

const SRC = "app";
const DIST = "dist";
const UPSTREAM = "https://mcloud-backend-suomi.mroompos.com/pobs/";

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, "manifests"), { recursive: true });

const stamped = ["index.html", "app.js", "sw.js", "style.css", "config.js", "users.js", "favorites.js"];
const hash = createHash("sha256");
for (const f of stamped) hash.update(readFileSync(join(SRC, f)));
const version = hash.digest("hex").slice(0, 8);

for (const f of readdirSync(SRC)) {
  if (stamped.includes(f)) {
    writeFileSync(join(DIST, f), readFileSync(join(SRC, f), "utf8").replaceAll("__V__", version));
  } else {
    cpSync(join(SRC, f), join(DIST, f), { recursive: true });
  }
}

const base = JSON.parse(readFileSync(join(SRC, "manifest.webmanifest"), "utf8"));
const res = await fetch(UPSTREAM, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
if (!res.ok) throw new Error(`M Room shop list: HTTP ${res.status}`);
const shops = (await res.json()).filter((s) => !isHidden(s));

const cityCount = new Map();
for (const s of shops) cityCount.set(s.city, (cityCount.get(s.city) || 0) + 1);

for (const s of shops) {
  if (!/^\d+$/.test(String(s.id))) continue;
  const manifest = {
    ...base,
    id: `../?shop=${s.id}`,
    name: `M Room ${s.city}, ${s.name}`,
    // One shop in the city: the city is the clearest label under the icon.
    short_name: cityCount.get(s.city) === 1 ? s.city : s.name,
    start_url: `../?shop=${s.id}`,
    scope: "../",
    icons: base.icons.map((i) => ({ ...i, src: `../${i.src}` })),
  };
  writeFileSync(join(DIST, "manifests", `${s.id}.webmanifest`), JSON.stringify(manifest, null, 2));
}

console.log(`Built ${DIST}/ version ${version}, ${shops.length} shop manifests.`);
