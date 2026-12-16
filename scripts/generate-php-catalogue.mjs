import { readFile, mkdir, writeFile } from "node:fs/promises";

const tracks = JSON.parse(
  await readFile(new URL("../src/music/catalogue.json", import.meta.url), "utf8"),
);
const entries = tracks
  .filter(({ verified }) => verified === true)
  .map(
    ({ id, officialUrl }) =>
      `    ${JSON.stringify(id)} => ${JSON.stringify(officialUrl)},`,
  )
  .join("\n");
const output = `<?php\n// This file is generated. Edit src/music/catalogue.json instead.\nreturn [\n${entries}\n];\n`;

const directory = new URL("../public/api/audio/", import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(new URL("catalogue.php", directory), output);
