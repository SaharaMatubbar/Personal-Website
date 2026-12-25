import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const source = join(root, "photos/cooking");
const destination = join(root, "src/cooking-previews");
const manifest = join(root, "src/cooking-gallery.json");

async function prepareGallery() {
  const photos = JSON.parse(await readFile(manifest, "utf8"));
  await mkdir(destination, { recursive: true });
  let updated = 0;
  for (const { file } of photos) {
    if (basename(file) !== file) throw new Error("Expected a cooking photo filename");
    const input = join(source, file);
    const output = join(destination, file + ".webp");
    const [original, preview] = await Promise.all([
      stat(input, { throwIfNoEntry: false }),
      stat(output, { throwIfNoEntry: false }),
    ]);
    if (preview?.size && (!original || preview.mtimeMs >= original.mtimeMs)) continue;
    if (!original) throw new Error("Missing cooking photo and preview for " + file);
    // Match the square gallery tiles and respect phone camera orientation.
    const image = await sharp(input).autoOrient()
      .resize(640, 640, { fit: "cover", withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer();
    await writeFile(output, image);
    updated++;
  }
  console.log(`Cooking gallery: updated ${updated} of ${photos.length} previews.`);
}

export function cookingGalleryPlugin() {
  return {
    name: "cooking-gallery",
    apply: "serve",
    async configureServer(server) {
      await prepareGallery();
      server.watcher.add(source);
      let pending = Promise.resolve();
      let timer;
      server.watcher.on("all", (event, path) => {
        if (path !== manifest && !path.startsWith(source + "/")) return;
        if (event !== "add" && event !== "change") return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          pending = pending.then(prepareGallery).catch(error => {
            server.config.logger.error(error.message);
          });
        }, 150);
      });
      server.httpServer?.once("close", () => clearTimeout(timer));
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await prepareGallery();
}
