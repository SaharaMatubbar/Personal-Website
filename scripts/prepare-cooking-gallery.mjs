import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

const source = new URL("../photos/cooking/", import.meta.url);
const destination = new URL("../public/assets/photos/cooking/", import.meta.url);
const manifest = new URL("../src/cooking-gallery.json", import.meta.url);

let files;
try {
  files = (await readdir(source)).filter((name) => /\.(jpe?g|png|webp|heic)$/i.test(name));
} catch {
  console.log("No private cooking photos found; keeping the existing gallery manifest.");
  process.exit(0);
}

await mkdir(destination, { recursive: true });
const photos = [];
for (const file of files) {
  const input = join(source.pathname, file);
  let capturedAt;
  try {
    const raw = execFileSync("mdls", ["-name", "kMDItemContentCreationDate", "-raw", input], { encoding: "utf8" }).trim();
    capturedAt = new Date(raw).toISOString();
  } catch {
    capturedAt = (await stat(input)).birthtime.toISOString();
  }
  await cp(input, join(destination.pathname, file));
  photos.push({ file, capturedAt });
}

photos.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt) || b.file.localeCompare(a.file));
await writeFile(manifest, `${JSON.stringify(photos, null, 2)}\n`);
console.log(`Prepared ${photos.length} cooking photos in reverse chronological order.`);
