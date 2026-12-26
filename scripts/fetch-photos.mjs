/**
 * Downloads the site's scenery from Unsplash's CDN into public/photos. Photos of
 * the stays aren't here: they come from the properties and live in Supabase
 * Storage.
 *
 * Photos are fetched once and committed rather than hot-linked: the pages hit
 * the CDN on every view otherwise, Unsplash can rate-limit or move an asset,
 * and a booking site with broken hero images looks abandoned. Local files also
 * mean the site works with no internet.
 *
 * Every file is verified after download (HTTP 200, image/jpeg, JPEG magic
 * bytes, sane size) so a redirect to an HTML error page can't masquerade as a
 * photo — which is exactly what Unsplash's /download endpoint returns.
 *
 * Run: node scripts/fetch-photos.mjs
 */
import { writeFile, mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "photos");

/** name -> [Unsplash photo id (the images.unsplash.com/photo-<id> segment), width, quality]. */
const PHOTOS = {
  // Landing page. The first photo is what a visitor waits for, so it's packed
  // tighter (its leaves hide it) and phones get their own smaller copy.
  "hero-hills": ["1742106856193-5cc3424ac450", 1600, 45],
  "hero-hills-small": ["1742106856193-5cc3424ac450", 900, 45],
  "hero-mist": ["1711192702535-eac61a78ecb0", 1900],
  "hero-road": ["1720591658325-90372cc7da02", 1900],
  "texture-tea-leaves": ["1617266982722-28a0deb420c4", 1400],

  // Banners for the other pages
  "place-kurisumala": ["1620737785233-6a848369d002", 1400],
  "place-vagamon-meadows": ["1719831738921-972e0ec76337", 1400],
  "act-paraglide-over-the-meadows": ["1694811401894-59f6a0f5237e", 1400],
  "act-sunrise-trek-kolahalamedu": ["1586022045497-31fcf76fa6cc", 1400],
  "taxi-road": ["1709749377610-c91fc5fea3f6", 1400],
};

async function fetchOne(name, [id, width, quality = 60]) {
  const url = `https://images.unsplash.com/photo-${id}?w=${width}&q=${quality}&fm=jpg&fit=crop`;
  const res = await fetch(url, { redirect: "follow" });

  if (!res.ok) return { name, ok: false, why: `HTTP ${res.status}` };
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) return { name, ok: false, why: `content-type ${type}` };

  const buf = Buffer.from(await res.arrayBuffer());
  // A gated endpoint returns an HTML page with a 200; the magic bytes catch it.
  if (!(buf[0] === 0xff && buf[1] === 0xd8)) return { name, ok: false, why: "not a JPEG" };
  if (buf.length < 20_000) return { name, ok: false, why: `only ${buf.length} bytes` };

  await writeFile(path.join(OUT, `${name}.jpg`), buf);
  return { name, ok: true, bytes: buf.length };
}

async function main() {
  if (!existsSync(OUT)) await mkdir(OUT, { recursive: true });

  const entries = Object.entries(PHOTOS);
  const results = [];
  // Small concurrency: polite to the CDN, still finishes quickly.
  const queue = [...entries];
  const workers = Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const [name, photo] = queue.shift();
      try {
        results.push(await fetchOne(name, photo));
      } catch (err) {
        results.push({ name, ok: false, why: err.message });
      }
    }
  });
  await Promise.all(workers);

  const good = results.filter((r) => r.ok);
  const bad = results.filter((r) => !r.ok);
  const mb = good.reduce((s, r) => s + r.bytes, 0) / 1e6;

  console.log(`downloaded ${good.length}/${entries.length}  (${mb.toFixed(1)} MB)`);
  for (const b of bad) console.log(`  FAILED ${b.name}: ${b.why}`);

  // Credits file — Unsplash's licence doesn't require attribution, but the
  // photographers deserve it and it records where each file came from.
  const credits = entries
    .map(([name, [id]]) => `${name}.jpg  https://unsplash.com/photos/${id.split("-")[0]}  (unsplash photo-${id})`)
    .join("\n");
  await writeFile(path.join(OUT, "CREDITS.txt"),
    `Photography sourced from Unsplash (https://unsplash.com/license).\nEach line maps a local file to its Unsplash photo id.\n\n${credits}\n`);

  const files = await readdir(OUT);
  const jpgs = files.filter((f) => f.endsWith(".jpg"));
  console.log(`public/photos now holds ${jpgs.length} images`);
  if (bad.length) process.exitCode = 1;
}

main();
