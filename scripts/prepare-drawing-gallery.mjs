import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

const source = new URL("../photos/drawings/", import.meta.url);
const destination = new URL("../public/assets/photos/drawings/", import.meta.url);
const manifest = new URL("../src/drawing-gallery.json", import.meta.url);
const accounts = ["ft_sahara.m", "sahara_sowya"];
const featured = new Map(Object.entries({
  "2026-08-09_02-57-45_3959626354262143552.jpg": "Ink patterns and floral designs",
  "2026-06-24_17-56-56_3926739245314709055.jpg": "Tiny ink studies beside a pen",
  "2026-05-23_18-10-13_3903552862538028775.jpg": "Pink lotus flowers on a pond",
  "2026-05-07_00-42-52_3891429431961004192.jpg": "Illustrated landmarks on paper",
  "2026-04-18_01-43-36_3877688919303727965.jpg": "Hanging blue flowers",
  "2025-02-18_01-57-54_3570391665669138255.jpg": "Gold lettering on black paper",
  "2024-07-24_04-19-40_3418984903410733364.jpg": "Winged dragon studies",
  "2023-02-20_17-39-48_3042504240619064476.jpg": "Fashion sketches in pencil",
  "2023-02-20_17-39-24_3042504049031705463.jpg": "Portrait with glasses and patterned panels",
  "2023-02-13_13-57-10_3037318766892101970.jpg": "Multicoloured circular mandala",
  "2023-02-13_13-53-50_3037317087366909777.jpg": "Cartoon character studies",
  "2023-02-13_13-52-21_3037316336267795055.jpg": "Colourful architectural illustration",
  "2023-02-13_13-52-10_3037316250594900469.jpg": "Blue trees beneath falling rain",
  "2023-02-13_13-52-05_3037316202469416090.jpg": "Tower surrounded by curling clouds",
  "2023-02-13_13-51-38_3037315979835790333.jpg": "Sailboat and sunset landscapes",
  "2023-02-13_13-51-18_3037315806023723797.jpg": "Desert moon and blue seascape",
  "2023-02-13_13-51-09_3037315732069777042.jpg": "Figure framed by green feathers",
  "2023-02-13_13-50-21_3037315334651189770.jpg": "Four blue character illustrations",
  "2023-02-13_13-50-16_3037315293077262273.jpg": "Four colourful cartoon panels",
  "2023-02-13_13-49-55_3037315114123075161.jpg": "Lettering framed by intricate blue patterns",
  "2023-02-13_13-49-43_3037315009592628284.jpg": "Blue book and flying dove",
  "2023-02-13_13-49-36_3037314957482504886.jpg": "Colourful cartoon sketches",
  "2023-02-13_13-47-25_3037313851604070611.jpg": "Black and gold calligraphy",
  "2023-02-13_13-44-48_3037312535515167253.jpg": "Six colourful cartoon portraits"
}));
const drawings = [];

for (const account of accounts) {
  const accountSource = new URL(`${account}/`, source);
  const stillSource = new URL(`stills/${account}/`, source);
  const accountDestination = new URL(`${account}/`, destination);
  let originalImages = [];
  let convertedStills = [];
  try {
    originalImages = (await readdir(accountSource)).filter((name) => /\.(jpe?g|png|webp)$/i.test(name));
  } catch {}
  try {
    convertedStills = (await readdir(stillSource)).filter((name) => /\.(jpe?g|png|webp)$/i.test(name));
  } catch {}
  await mkdir(accountDestination, { recursive: true });
  for (const { file, directory } of [
    ...originalImages.map((file) => ({ file, directory: accountSource })),
    ...convertedStills.map((file) => ({ file, directory: stillSource })),
  ]) {
    if (!featured.has(file)) continue;
    const match = file.match(/^(\d{4}-\d{2}-\d{2})_(\d{2})-(\d{2})-(\d{2})_/);
    const capturedAt = match
      ? `${match[1]}T${match[2]}:${match[3]}:${match[4]}`
      : (await stat(join(directory.pathname, file))).birthtime.toISOString();
    await cp(join(directory.pathname, file), join(accountDestination.pathname, file));
    drawings.push({ account, file, capturedAt, alt: featured.get(file) });
  }
}

drawings.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt) || b.file.localeCompare(a.file));
if (drawings.length) await writeFile(manifest, `${JSON.stringify(drawings, null, 2)}\n`);
console.log(`Prepared ${drawings.length} drawing Highlight items in reverse chronological order.`);
