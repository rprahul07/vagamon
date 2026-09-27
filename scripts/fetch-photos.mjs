/**
 * Downloads the site's photography from Unsplash's CDN into public/photos.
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
import { writeFile, mkdir, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "photos");

/** name -> Unsplash photo id (the images.unsplash.com/photo-<id> segment). */
const PHOTOS = {
  // Hero / landing
  "hero-hills": "1742106856193-5cc3424ac450",
  "hero-mist": "1711192702535-eac61a78ecb0",
  "hero-road": "1720591658325-90372cc7da02",

  // Stays (keyed by the hotel slug in the API)
  "stay-the-tea-cottage": "1631630259742-c0f0b17c6c10",
  "stay-misthaven-treehouse": "1550934482-7904d33d1b54",
  "stay-cardamom-and-co": "1612696733380-c718d12fe504",
  "stay-skyline-estate": "1600123262390-b10bbfcb1ab1",
  "stay-cloudsong-villa": "1618767689136-057b06a24dda",
  "stay-pinewhisper-homestay": "1693921940684-9ba2e70bc33b",

  // Room / interior gallery
  "room-1": "1727706572437-4fcda0cbd66f",
  "room-2": "1551927411-95e412943b58",
  "room-3": "1591825729269-caeb344f6df2",
  "room-4": "1698933787134-af2d451985c7",

  // Destinations (keyed by destination slug)
  "place-vagamon-meadows": "1719831738921-972e0ec76337",
  "place-pine-forest": "1550699148-3667307b6f54",
  "place-thangalpara": "1631061622162-3e7a10990a08",
  "place-kurisumala": "1620737785233-6a848369d002",
  "place-vagamon-lake": "1657099544372-20a9f51dde75",
  "place-suicide-point": "1615472767332-e5615c7e617a",
  "place-murugan-mala": "1684403531417-3db3f333b552",
  "place-ulipooni-sanctuary": "1568685002040-5e77626f7680",

  // Activities (keyed by activity slug)
  "act-paraglide-over-the-meadows": "1694811401894-59f6a0f5237e",
  "act-silent-walk-pine-forest": "1627661469718-5774126c879d",
  "act-coffee-crawl-in-the-hills": "1682979358243-816a75830f77",
  "act-sunrise-trek-kolahalamedu": "1586022045497-31fcf76fa6cc",
  "act-off-road-jeep-safari": "1723709431768-d749b0d814b9",

  // Taxi + texture
  "taxi-road": "1709749377610-c91fc5fea3f6",
  "taxi-car": "1723709411309-f56adb08d1c4",
  "texture-tea-leaves": "1617266982722-28a0deb420c4",
  "texture-tea-picker": "1533268722164-c7323ba5690c",
};

const WIDE = new Set(["hero-hills", "hero-mist", "hero-road"]);

async function fetchOne(name, id) {
  const w = WIDE.has(name) ? 2200 : 1400;
  const url = `https://images.unsplash.com/photo-${id}?w=${w}&q=80&fm=jpg&fit=crop&auto=format`;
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
      const [name, id] = queue.shift();
      try {
        results.push(await fetchOne(name, id));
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
    .map(([name, id]) => `${name}.jpg  https://unsplash.com/photos/${id.split("-")[0]}  (unsplash photo-${id})`)
    .join("\n");
  await writeFile(path.join(OUT, "CREDITS.txt"),
    `Photography sourced from Unsplash (https://unsplash.com/license).\nEach line maps a local file to its Unsplash photo id.\n\n${credits}\n`);

  const files = await readdir(OUT);
  const jpgs = files.filter((f) => f.endsWith(".jpg"));
  console.log(`public/photos now holds ${jpgs.length} images`);
  if (bad.length) process.exitCode = 1;
}

main();
