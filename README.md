# Sahara Matubbar — Watercolour Portfolio

A responsive React, TypeScript, and Vite portfolio with original botanical artwork, a persistent YouTube-powered vinyl club, an autonomous corner companion, an accessible photo carousel, a filterable experience timeline, and an illustrated river footer.

Live website: [web.cs.dal.ca/~matubbar](https://web.cs.dal.ca/~matubbar/)

## Development

```sh
npm install
npm run dev
```

## Verification and production build

```sh
npm run build
npm run validate:catalogue
npx playwright test
```

The deployable static site is generated in `dist/`. Vite uses relative asset URLs so the build works in Timberlea's `~matubbar` subdirectory.

## Vinyl Club

The music provider and companion live above route content, while internal links use the History API. This keeps one playback engine and one behaviour controller mounted across Home, Jobs, Projects, and About. The catalogue is in `src/music/catalogue.json`; only provider-confirmed records should be marked verified. YouTube playback is user-initiated and its official player remains visible while music plays.

## Artwork and fonts

All botanical, cloud, and river artwork is original SVG/CSS created for this site. The personal photographs and social icons were supplied with the existing portfolio. Fraunces, Outfit, and Caveat are loaded from Google Fonts and distributed under their respective SIL Open Font Licenses.
