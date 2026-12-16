# Sahara Matubbar — Watercolour Portfolio

A responsive React, TypeScript, and Vite portfolio with original botanical artwork, a playful watercolour corner companion, an accessible photo carousel, a filterable experience timeline, and an illustrated river footer.

Live website: [web.cs.dal.ca/~matubbar](https://web.cs.dal.ca/~matubbar/)

## Development

```sh
npm install
npm run check:media-tools
npm run dev
```

The vinyl player requires `yt-dlp` and FFmpeg on the server. During local
development Vite handles `/api/audio/extract`; the production build includes a
PHP endpoint for Timberlea at `api/audio/extract.php`. Both implementations
stream audio without creating a persistent server file. The finished MP3 is
cached in the visitor's browser, and only exact ID/URL pairs from
`src/music/catalogue.json` are accepted.

## Verification and production build

```sh
npm run build
npm run validate:catalogue
npx playwright test
```

The deployable static site is generated in `dist/`. Vite uses relative asset URLs so the build works in Timberlea's `~matubbar` subdirectory.

## Smiski companion

The companion lives above route content, so it remains mounted across Home, Jobs, Projects, and About. Smiski occasionally shares a thought and can be clicked whenever the visitor wants another one.

## Artwork and fonts

All botanical, cloud, and river artwork is original SVG/CSS created for this site. The personal photographs and social icons were supplied with the existing portfolio. Fraunces, Outfit, and Caveat are loaded from Google Fonts and distributed under their respective SIL Open Font Licenses.
