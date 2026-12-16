import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

const source = new URL("../photos/drawings/", import.meta.url);
const destination = new URL("../public/assets/photos/drawings/", import.meta.url);
const manifest = new URL("../src/drawing-gallery.json", import.meta.url);
const accounts = ["ft_sahara.m", "sahara_sowya"];
const excluded = new Set([
  "2023-02-20_17-42-53_3042505802653431004.jpg",
  "2023-02-20_17-43-27_3042506076742845791.jpg",
  "2023-02-20_17-43-38_3042506179973070711.jpg",
]);
const drawings = [];

for (const account of accounts) {
  const accountSource = new URL(`${account}/`, source);
  const stillSource = new URL(`stills/${account}/`, source);
  const accountDestination = new URL(`${account}/`, destination);
  let originalImages = [];
  let convertedStills = [];
  try {
    originalImages = (await readdir(accountSource)).filter((name) => /\.(jpe?g|png|webp)$/i.test(name) && !excluded.has(name));
  } catch {}
  try {
    convertedStills = (await readdir(stillSource)).filter((name) => /\.(jpe?g|png|webp)$/i.test(name));
  } catch {}
  await mkdir(accountDestination, { recursive: true });
  for (const { file, directory } of [
    ...originalImages.map((file) => ({ file, directory: accountSource })),
    ...convertedStills.map((file) => ({ file, directory: stillSource })),
  ]) {
    const match = file.match(/^(\d{4}-\d{2}-\d{2})_(\d{2})-(\d{2})-(\d{2})_/);
    const capturedAt = match
      ? `${match[1]}T${match[2]}:${match[3]}:${match[4]}`
      : (await stat(join(directory.pathname, file))).birthtime.toISOString();
    await cp(join(directory.pathname, file), join(accountDestination.pathname, file));
    drawings.push({ account, file, capturedAt });
  }
}

drawings.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt) || b.file.localeCompare(a.file));
if (drawings.length) await writeFile(manifest, `${JSON.stringify(drawings, null, 2)}\n`);
console.log(`Prepared ${drawings.length} drawing Highlight items in reverse chronological order.`);
