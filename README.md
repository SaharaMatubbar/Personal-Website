# Sahara Matubbar — Watercolour Portfolio

A static React, TypeScript, and Vite portfolio with an original SVG botanical system, accessible photo carousel, filtered experience timeline, project gallery, and a scroll/drag-synchronised painting journey on the homepage.

## Development

```sh
npm install
npm run dev
```

## Verification and production build

```sh
npm run build
npx playwright test
```

The deployable static site is generated in `dist/`. Vite uses relative asset URLs so the build works in Timberlea's `~matubbar` subdirectory.

## Artwork and fonts

All botanical, waterfall, stream, brush, boat, cloud, and river artwork is original SVG/CSS created for this site. The personal photographs and social icons were supplied with the existing portfolio. Fraunces, Outfit, and Caveat are loaded from Google Fonts and distributed under their respective SIL Open Font Licenses.
