# Plan: *Performance mortuoria* — Transmedia Companion

A minimal, archival web companion for ***Performance mortuoria: Colección de esquelas cinematográficas*** by **Ivana Peric Maluk** (Pólvora Editorial), built with **Vite + React** as a static digital screening room and dossier.

---

## 1. Concept & Aesthetic Direction

- **Visual language:** Derived from the book itself. The esquela pages photographed in `public/images/` establish the system: heavy ink plates (black page / white distressed type), grainy paper stocks, engraved plaque lettering in several languages, torn-paper collage, and thin white bands that interrupt the image. The site should feel like a printed dossier that happens to be clickable, not a streaming UI.
- **Palette:** Archival off-white paper `#f7f5f0`, plate paper `#f4f1ea`, warm charcoal ink `#1a1714`, muted graphite for rules `#8c877e`, and a single muted accent (wax-seal / esquela red `#7a2f2a`) used sparingly for dates, page numbers and active states.
- **Typography:** High-contrast editorial serif for names and titles (e.g. Playfair Display / Cormorant Garamond); typewriter / monospace for dates, page numbers, plate captions and file references (e.g. IBM Plex Mono / Courier Prime). Chapter-specific display treatments (gothic, nastaliq, engraved caps) are carried by the plate images themselves, not by web fonts.
- **The plate is the hero:** Each chapter's esquela photograph is presented as a framed plate (3:4, warm duotone) inside a Polaroid-style card. On hover/focus the card "develops": the plate lifts, the caption types in, and a subtle grain overlay animates. Clicking opens the full plate and the chapter dossier.
- **Role:** Not a replacement for the book, but a **page-indexed screening room**. Readers can jump directly to companion clips, transcriptions/translations, filmographies, essays and audio cues matching the chapter they are reading.
- **Deployment:** Static build deployable to GitHub Pages or DigitalOcean App Platform / Droplet under a `quant.cl` subdomain (e.g. `performance.quant.cl`).

---

## 2. Content Architecture (Book Index)

| Page | Chapter / Filmmaker | Lifespan | Slug | Plate photo | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 11 | Apertura | — | `/apertura` | — | Missing photo — typographic placeholder |
| 19 | Forugh Farrokhzad | 1935–1967 | `/forugh-farrokhzad` | Persian calligraphy page | ✅ Processed |
| 39 | Jorge Cedrón | 1942–1980 | `/jorge-cedron` | French plaque | ✅ Processed |
| 53 | Larisa Shepitko | 1938–1979 | `/larisa-shepitko` | — | Missing photo — typographic placeholder |
| 71 | Gerhard Friedl | 1967–2009 | `/gerhard-friedl` | Gothic distressed page | ✅ Processed |
| 77 | Maya Deren | 1917–1961 | `/maya-deren` | Mirrored/ghosted type page | ✅ Processed |
| 95 | Louis Le Prince | 1841–“1890” | `/louis-le-prince` | Black page, English text | ✅ Processed |
| 107 | Jean Epstein | 1897–1953 | `/jean-epstein` | — | Missing photo — typographic placeholder |
| 121 | Chantal Akerman | 1950–2015 | `/chantal-akerman` | Notebook collage + face | ⚠️ Processed, identification to confirm |
| 133 | Jocelyne Saab | 1948–2019 | `/jocelyne-saab` | — | Missing photo — typographic placeholder |
| 157 | Sumiko Haneda | 1926–¿? | `/sumiko-haneda` | — | Missing photo — typographic placeholder |

*(Preserve original typographical markers: quotes around `“1890”` for Louis Le Prince and `¿?` for Sumiko Haneda. Keep Spanish chapter titles/UI copy; plates remain in their original languages.)*

---

## 3. Plates & Visual Assets

The six source photos (`source-images/*.jpg`, 1338×1929) have been straightened, de-lit, denoised, duotoned and exported as 3:4 web plates. See the review contact sheet at `docs/plates-contact-sheet.jpg`.

### 3.1 Plate inventory

| Source photo | Slug | What the plate shows (visual reading) | Language / letterforms | Notes for the site |
| :--- | :--- | :--- | :--- | :--- |
| `162d30be-…jpg` | `louis-le-prince` | Black ink page with white slab/typewriter text about August Le Prince, a one-lens camera, Leeds Bridge and Wharf; lines deliberately bled off the page. | English, distressed slab serif | Use full-bleed dark card; caption can transcribe visible lines as "found text". |
| `2c50084c-…jpg` | `forugh-farrokhzad` | Speckled light paper with Persian calligraphy: a short poem line-set above the large name فروغ فرخزاد and a second signature line; Persian year ۱۳۴۲ at the foot. | Persian (nastaliq-inspired), ink on grey stock | Card background picks up the speckled paper tone; provide Spanish translation excerpt as caption, not overlaid on the script. |
| `a9c86a06-…jpg` | `jorge-cedron` | Granite plaque in engraved French capitals: "JORGE CEDRÓN / CINÉASTE ARGENTIN / EXILÉ EN FRANCE / … / MORT À PARIS / LE 1ER JUIN 1980". Matches the existing `chapters.json` stub. | French, engraved caps on speckled stone | Transcription + Spanish translation in the dossier; plate stays unaltered. |
| `55d40855-…jpg` | `gerhard-friedl` | Black page, white distressed blackletter/fraktur "Gerhard Friedl" (cropped to "erhard Friedl") with stencil numerals "1967 – 2009" at the base. | German name, fraktur + stencil numerals | Highest-contrast plate; good hero for the home grid. |
| `fe8d78cd-…jpg` | `maya-deren` | Grey page with white outlined, mirrored/experimental lettering of "Maya Deren" and reversed dates (1917–1961), soft focus and grain. | English, reversed display serif | Keep the reversal; annotate in caption that the lettering is mirrored by design. |
| `f26e4aff-…jpg` | `chantal-akerman` * | Grayscale collage: halftone film-notebook pages with handwritten French notes and numbered scenes, white bands, a fragmented portrait, and chalk-white handwriting ("Je… elle" motif, letter references) on dark panels. | French handwriting, collage/halftone | **Identification to confirm with the author** (French notes + portrait + "Je…elle" suggest Akerman; could alternatively be Jocelyne Saab). |

### 3.2 Processing pipeline (already implemented)

`scripts/process-plates.py` (Python 3 + OpenCV + NumPy):

1. Perspective-correct the printed page with a per-image 4-point quad (normalized coordinates in `PLATES`).
2. Greyscale → 60/40 flat-field blend to even out spine shadow and lamp falloff.
3. Mild non-local-means denoise → CLAHE (clip 1.4) → percentile level stretch → unsharp mask.
4. Duotone mapping: ink `#1a1714` → paper `#f4f1ea`.
5. Export `public/images/plaques/<slug>.jpg` (1000×1333, progressive JPEG q78) and `public/images/plaques/thumbs/<slug>.jpg` (400×533, q72).
6. Review sheet regenerated at `docs/plates-contact-sheet.jpg`.

Run with `python scripts/process-plates.py`. Raw originals live in `source-images/` (outside `public/`) so only optimized plates ship.

### 3.3 Missing plates & placeholder strategy

No photos yet for **Apertura, Larisa Shepitko, Jean Epstein, Jocelyne Saab, Sumiko Haneda**. Until photographed:

- Render a **typographic "esquela" placeholder** in CSS/SVG using the same duotone system: black or paper field, the filmmaker's name in an appropriate display style (Cyrillic-styled gothic for Shepitko; Didone/French cinema titles for Epstein; Arabic-influenced French titling for Saab; kanji/kana + romanisation for Haneda), dates in stencil monospace, page number bottom-left.
- Mark them `"plateStatus": "placeholder"` in `chapters.json` so they are easy to swap later.
- When real photos arrive, add them to `source-images/`, add an entry to `PLATES` in the script, rerun.

### 3.4 Alt text & captions

Each plate needs descriptive alt text in Spanish, e.g.:

- `louis-le-prince`: "Página negra con texto en inglés sobre Louis Le Prince, su cámara de una lente y Leeds Bridge."
- `forugh-farrokhzad`: "Caligrafía persa con el nombre de Forugh Farrokhzad sobre papel gris."
- `jorge-cedron`: "Placa de granito con inscripción francesa: Jorge Cedrón, cineasta argentino, muerto en París el 1 de junio de 1980."
- `gerhard-friedl`: "Página negra con el nombre Gerhard Friedl en letra gótica desgastada y las fechas 1967–2009."
- `maya-deren`: "Página gris con el nombre Maya Deren y sus fechas en tipografía especular."
- `chantal-akerman`: "Collage en blanco y negro de cuadernos de rodaje manuscritos, bandas blancas y un rostro fragmentado."

---

## 4. Repository Structure

```text
IVANA/
├── Plan.md                       # This document
├── IVANA.txt                     # Author's raw notes (source material)
├── source-images/                # Raw phone photos (originals, not deployed)
│   └── *.jpg
├── scripts/
│   └── process-plates.py         # Image pipeline (quads → duotone plates)
├── docs/
│   └── plates-contact-sheet.jpg  # Review sheet of the six processed plates
├── public/
│   ├── images/
│   │   ├── cover.jpg             # Book cover (TODO: add)
│   │   └── plaques/
│   │       ├── <slug>.jpg        # 1000×1333 duotone plates
│   │       └── thumbs/<slug>.jpg # 400×533 card thumbnails
│   └── audio/                    # Optional ambient loops / excerpts
├── src/
│   ├── data/
│   │   └── chapters.json         # 11 chapter records (currently a Cedrón stub)
│   ├── components/
│   │   ├── PolaroidCard.jsx      # Cover-inspired grid card with hover "develop" effect
│   │   ├── PlateViewer.jsx       # Full-screen plate + transcription/translation
│   │   ├── ScreeningRoom.jsx     # Responsive video embed wrapper (YouTube/Vimeo/Archive.org)
│   │   ├── TimelineView.jsx      # Chronological view (1841–2019+)
│   │   ├── WorldMapView.jsx      # Optional geographic index
│   │   └── NavHeader.jsx         # Minimalist index + page-number jump bar
│   ├── pages/
│   │   ├── Home.jsx              # Polaroid gallery grid
│   │   ├── Apertura.jsx          # Editorial intro & book context
│   │   └── FilmmakerPage.jsx     # Individual dossier view
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                 # Typography & archival palette variables
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

> **Current state:** only `Plan.md`, `IVANA.txt`, `src/data/chapters.json` (single Jorge Cedrón object), the raw photos, and the processed plates exist. The Vite app is not scaffolded yet.

---

## 5. Data Model (`src/data/chapters.json`)

Migrate the current single-object stub to a top-level array (or `{ "chapters": [...] }`) with one record per index row:

```json
{
  "id": "jorge-cedron",
  "order": 2,
  "page": 39,
  "name": "Jorge Cedrón",
  "dates": "1942–1980",
  "birthYear": 1942,
  "deathYear": 1980,
  "country": "Argentina / France",
  "coordinates": [48.8566, 2.3522],
  "plate": {
    "image": "/images/plaques/jorge-cedron.jpg",
    "thumb": "/images/plaques/thumbs/jorge-cedron.jpg",
    "alt": "Placa de granito con inscripción francesa…",
    "status": "ready",
    "language": "fr",
    "originalText": "JORGE CEDRÓN / CINÉASTE ARGENTIN / … / MORT À PARIS / LE 1ER JUIN 1980",
    "translation": "Jorge Cedrón / cineasta argentino / … / murió en París el 1 de junio de 1980",
    "caption": "Placa conmemorativa, París."
  },
  "esquela": "Short editorial note complementing the chapter.",
  "media": [
    {
      "type": "video",
      "title": "Operación Masacre (1973)",
      "provider": "youtube",
      "url": "https://…",
      "note": "Key film referenced in the esquela."
    }
  ],
  "filmography": [],
  "links": []
}
```

Keep `plaqueImage` as a legacy alias or replace it with `plate.image`; the path `/images/plaques/jorge-cedron.jpg` now resolves.

Chapter-specific notes recorded from the plates:

- `louis-le-prince`: dates must render as `1841–“1890”`; plate text is English.
- `forugh-farrokhzad`: Persian `originalText` (RTL, `dir="rtl"` for the transcription block) + Spanish translation.
- `jorge-cedron`: French plaque transcription as above.
- `gerhard-friedl`: dates `1967–2009`; fraktur name plate.
- `maya-deren`: dates `1917–1961`; note mirrored lettering.
- `chantal-akerman`: confirm before publishing caption/translation.
- `sumiko-haneda`: dates must render as `1926–¿?`.

---

## 6. Routes, Pages & Components

- **`/` Home:** Polaroid gallery grid of all 11 entries, shuffled only visually, always ordered by book page beneath. Each card = plate thumb, page number, name, dates. Header carries the title and a page-number jump bar.
- **`/apertura`:** Editorial intro: book context, author note, how to use the companion, plate credits, and a strip of all processed plates.
- **`/:slug` (e.g. `/jorge-cedron`):** Dossier view — left column: full plate with captions/transcription/translation; right column: esquela text, filmography, screening room embeds, links, prev/next by book page.
- **`/timeline`:** Chronological spine 1841–2019+, each marker links to a chapter; uses birth/death years (render `“1890”` and `¿?` verbatim).
- **`/map` (optional):** Geographic index from `coordinates` (Paris, Buenos Aires, Tehran, etc.).
- **`PolaroidCard`:** 3:4 frame with paper border (`#f4f1ea`), tape/plate shadow, `loading="lazy"`, thumb → full plate on hover/focus ("develop" transition: grayscale→duotone, slight scale 1.02, caption type-on).
- **`PlateViewer`:** Dialog/lightbox with the full 1000×1333 plate, zoom, download link, alt text and transcription panel.
- **`ScreeningRoom`:** 16:9 lazy iframe facade (poster + play button) supporting YouTube, Vimeo, Archive.org; no third-party requests until click.
- **`NavHeader`:** Sticky minimal bar: title, index toggle, page-number jump (`11 · 19 · 39 · 53 · 71 · 77 · 95 · 107 · 121 · 133 · 157`).
- **`TimelineView` / `WorldMapView`:** Secondary views toggled from Home.

---

## 7. Interaction & Motion

- Hover/focus "develop" effect on cards: 240–320 ms ease-out, respects `prefers-reduced-motion`.
- Page transitions: fast cross-fade + 8 px rise; no parallax.
- Typing sound optional/off by default; audio only via explicit play buttons.
- Keyboard: `/` focuses index search, `←/→` steps prev/next chapter, `Esc` closes viewer.

---

## 8. Accessibility, Language & Ethics

- All UI copy in **Spanish (es-CL)**, `<html lang="es">`; plate transcriptions carry their own `lang`/`dir` (`fr`, `fa` with `dir="rtl"`, `en`, `de`).
- Preserve the book's typographic quirks: `“1890”`, `¿?`, page numbers as printed.
- Transcribe and translate only what is legible in the photographs; never invent missing lines (mark `[…]`).
- Alt text for every plate; decorative grain suppressed from screen readers.
- Credits: book © Ivana Peric Maluk / Pólvora Editorial; plates photographed from the physical book; do not expose raw high-res source photos in `public/`.
- Confirm plate identification (Akerman/Saab) and translation wording with the author before launch.

---

## 9. Performance Budget

- Plates: 1000×1333 progressive JPEG ≈ 300–530 KB full; thumbs 400×533 ≈ 45–75 KB. Serve thumbs in the grid (`srcset` with full plate only in `PlateViewer`/hover).
- Total home first load (thumbs + fonts + JS) target < 1.2 MB.
- No JS video embeds until click; fonts subset to Latin + needed punctuation, `display=swap`.
- Static prerender or simple hash/`base` routing configured in `vite.config.js` for subdomain and GitHub Pages compatibility.

---

## 10. Deployment

- `npm run build` → static `dist/`.
- GitHub Pages: set `base: '/performance-mortuoria/'` (or custom domain `performance.quant.cl` with `base: '/'`).
- DigitalOcean App Platform / Droplet: serve `dist/` behind Caddy/Nginx with cache headers (`immutable` for `/images/plaques/*`, long cache for hashed assets).

---

## 11. Roadmap

1. **Assets (done):** process 6 plate photos into `/images/plaques/` + thumbs; keep originals in `source-images/`; review sheet in `docs/`.
2. **Data:** expand `src/data/chapters.json` to all 11 chapters; add plate transcriptions/translations; confirm Akerman/Saab plate; add `cover.jpg`.
3. **Scaffold:** Vite + React app, global CSS variables, fonts, routing, `NavHeader`, `Home` grid with `PolaroidCard` and placeholders for missing plates.
4. **Chapter pages:** `Apertura` + `FilmmakerPage` dossier, `PlateViewer`, transcriptions, filmography, links.
5. **Screening Room:** media embeds + lazy facade; populate verified links (e.g. *Operación Masacre*, *Je, tu, il, elle*, *Meshes of the Afternoon*, *Krylya* / *Voskhozhdenie* for Shepitko).
6. **Secondary views:** timeline and optional map.
7. **Polish:** accessibility pass, reduced motion, SEO/OG images, deployment.
8. **Pending photos:** shoot/scan plates for Apertura, Shepitko, Epstein, Saab, Haneda; rerun `scripts/process-plates.py`.

---

## 12. Open Questions

- Confirm the collage plate `f26e4aff…` is Chantal Akerman and not Jocelyne Saab.
- Obtain `cover.jpg` (book cover) and plates for the five missing entries.
- Decide whether to include audio cues (`public/audio/`) or keep text/image only for v1.
- Confirm licensing for video embeds and any quoted poems (Farrokhzad).

---

## 13. QA Checklist

- [ ] All 11 slugs routable; prev/next follows book page order.
- [ ] `1841–“1890”` and `1926–¿?` render exactly.
- [ ] Every plate has alt text, transcription (where legible), translation and caption.
- [ ] Home grid uses thumbs; lightbox loads full plate only on demand.
- [ ] RTL Persian transcription renders correctly.
- [ ] Reduced-motion mode disables develop/type-on animations.
- [ ] Build passes; images load from `/images/plaques/...` on subdomain deploy.
