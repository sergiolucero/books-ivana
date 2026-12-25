# Performance mortuoria — Compañero de lectura

Compañero web de *Performance mortuoria: Colección de esquelas cinematográficas*, de **Ivana Peric Maluk** (Pólvora Editorial). Una sala de proyección y dossier estático, ordenado por las páginas del libro: once esquelas, diez cineastas y las películas que sus muertes dejan abiertas.

<img src="public/images/plaques/gerhard-friedl.jpg" alt="Esquela de Gerhard Friedl: página negra con su nombre en letra gótica desgastada y las fechas 1967–2009" width="300" align="right" />

La portada reúne las esquelas como tarjetas tipo polaroid. Al abrir una ficha se ve la página del libro tratada como placa editorial, junto a su transcripción, traducción, reseña, filmografía y enlaces de proyección. Las esquelas que aún no se han fotografiado se muestran como marcadores tipográficos en espera de su imagen.

Construido con **Vite + React**, sin backend: un build estático que puede publicarse en GitHub Pages o DigitalOcean bajo un subdominio de `quant.cl`.

<br clear="right" />

## Inicio rápido

Requisitos: **Node.js 20+** y npm.

```bash
# Git Bash / macOS / Linux
./start.sh
```

```bat
:: Windows (cmd o PowerShell)
start.bat
```

El script instala las dependencias la primera vez (si falta `node_modules`) y levanta el servidor de desarrollo con el navegador abierto. Por defecto queda en `http://localhost:5173`.

Alternativa manual:

```bash
npm install
npm run dev      # desarrollo
npm run build    # build de producción en dist/
npm run preview  # previsualizar el build
```

Para levantar el servidor sin abrir el navegador: `NO_OPEN=1 ./start.sh`.

## Qué incluye

- **Portada (`/`)**: índice de las 11 entradas (págs. 11–157) en tarjetas polaroid, con efecto de revelado al pasar el cursor.
- **Apertura (`/apertura`)**: nota editorial, instrucciones de uso y tira con las ocho esquelas ya procesadas.
- **Ficha de cineasta (`/chapter/:slug`)**: placa en visor ampliable, transcripción en su idioma original (con soporte RTL para el persa), traducción, reseña, breve nota de Wikipedia con enlaces a Wikipedia e IMDb, filmografía, sala de proyección con extractos de YouTube (carga diferida) y navegación por página anterior/siguiente.
- **Cronología (`/timeline`)**: orden cronológico por año de muerte; cada autor figura sólo con su año de muerte, respetando las marcas tipográficas del libro (`“1890”`, `¿?`).
- **Mapa (`/mapa`)**: mapa mundial interactivo (SVG con datos Natural Earth) con nacimientos, muertes, exilios y rodajes; los puntos llevan el nombre de cada cineasta (con líneas guía cuando el mapa está muy poblado) y enlazan a cada esquela.
- **Radio (`/radio`)**: nombres de las canciones y temas de las bandas sonoras de las diez cineastas y cineastas, agrupados por autora y película, con un espacio reservado para la playlist de Spotify.
- **Cineastas relacionados**: cada ficha propone realizadores afines y una película de referencia (p. ej. Abbas Kiarostami, *El viento nos llevará*, 1999, para Forugh Farrokhzad).
- **Esquelas relacionadas**: cada ficha sugiere otros capítulos del libro con una breve razón editorial del vínculo.
- **Subir fotos (`/subir`)**: formulario para subir fotografías de páginas del libro; requiere el servidor Node incluido, que expone `POST /api/upload` y guarda los archivos en `source-images/`.

## Radio (`/radio`)

Cada cineasta tiene su «emisora» con las canciones o temas de sus bandas sonoras (por ahora sólo los nombres, sin reproducción). Los datos viven en `radio` / `radioNote` dentro de `src/data/chapters.json`.

La playlist de Spotify aún no está conectada: la columna lateral muestra un espacio reservado. Cuando esté lista, basta definir `VITE_SPOTIFY_EMBED_URL=https://open.spotify.com/embed/playlist/<id>` al compilar (o editar la constante `SPOTIFY_EMBED_URL` en `src/pages/RadioPage.jsx`) para que el reproductor aparezca en ese hueco.

- **Marcadores tipográficos** para las esquelas pendientes: Chantal Akerman, Larisa Shepitko y Sumiko Haneda.
- **Accesibilidad**: HTML semántico, textos alternativos por placa, foco visible, `prefers-reduced-motion` y transcripciones con `lang`/`dir`.

### Esquelas procesadas

| Página | Cineasta | Slug | Estado |
| :--- | :--- | :--- | :--- |
| 11 | Apertura (portada del libro) | `apertura` | Lista |
| 19 | Forugh Farrokhzad | `forugh-farrokhzad` | Lista |
| 39 | Jorge Cedrón | `jorge-cedron` | Lista |
| 71 | Gerhard Friedl | `gerhard-friedl` | Lista |
| 77 | Maya Deren | `maya-deren` | Lista |
| 95 | Louis Le Prince | `louis-le-prince` | Lista |
| 107 | Jean Epstein | `jean-epstein` | Lista |
| 133 | Jocelyne Saab | `jocelyne-saab` | Lista |

Las ocho placas están en `public/images/plaques/` (1000×1333) con miniaturas en `plaques/thumbs/` (400×533). La hoja de contacto para revisión está en [`docs/plates-contact-sheet.jpg`](docs/plates-contact-sheet.jpg).

## Subida de fotografías (endpoint)

El servidor Node (`server/index.js`, Express) sirve la app y expone un endpoint de subida:

```bash
# En la app: http://localhost:5173/#/subir
# O por curl (campo "photos", hasta 20 imágenes de 30 MB):
curl -X POST http://localhost:5173/api/upload \
  -F "photos=@ruta/a/pagina1.jpg" \
  -F "photos=@ruta/a/pagina2.jpg"

# Salud del servicio:
curl http://localhost:5173/api/health
```

- Las fotos se guardan en `source-images/` con nombre UUID y se devuelve su ruta.
- Formatos admitidos: JPEG, PNG, WebP, HEIC/HEIF y TIFF.
- Opcional: definir `UPLOAD_TOKEN=...` antes de iniciar el servidor para exigir la cabecera `x-upload-token` (o el campo «Token» del formulario).
- En producción con backend (`npm run build && npm run serve` o DigitalOcean) el endpoint sigue disponible; en GitHub Pages (estático puro) no hay backend de subida.
- Tras subir, añadir cada archivo a `PLATES` en `scripts/process-plates.py` y ejecutar el pipeline (la corrección de perspectiva es manual por ahora).

### Revisar las fotografías subidas

El servidor expone también:

```bash
# Listado JSON de fotografías en source-images/ + esquelas que faltan por cubrir:
curl http://localhost:5173/api/uploads
curl http://localhost:5173/api/uploads?unused=1   # sólo las que aún no tienen placa asignada

# Ver una fotografía concreta:
curl -O http://localhost:5173/api/uploads/<filename>
```

Cada elemento de `uploads` incluye `filename`, `originalName`, `size`, `uploadedAt`, `url`, `usedAs` (slug de la placa si ya está referenciada en `scripts/process-plates.py`, o `null`) y el listado `missing` con las esquelas pendientes. La página `/#/subir` muestra una galería **«Fotografías para revisar»** con las fotos servidas desde este endpoint, ordenadas con las no asignadas primero.

## Audio: «La voz»

Cada ficha incluye una sección **La voz** con grabaciones para escuchar a la cineasta:

- Reproductor HTML5 local para fragmentos alojados en `public/audio/<slug>/` (Forugh Farrokhzad leyendo su poesía; Chantal Akerman en BAMPFA, 1976).
- Recurso de voz en video de YouTube (carga diferida al pulsar) para Larisa Shepitko, Maya Deren, Jocelyne Saab y Sumiko Haneda.
- Nota editorial cuando no existe grabación localizada (Louis Le Prince, Jean Epstein, Jorge Cedrón, Gerhard Friedl).

Los datos viven en `chapters.json` como `audio` (array de pistas con `file` o `youtubeId`, descripción, duración y fuente) y `audioNote`.

## Despliegue

- **DigitalOcean / servidor Node:** `npm run build && npm run serve` sirve `dist/` y expone `/api/upload` y `/api/credits`.
- **GitHub Pages (copia estática):** `npm run deploy:pages` compila con `VITE_STATIC_DEMO=1` y publica `dist/` en la rama `gh-pages` (Pages configurado con Source = rama `gh-pages`, carpeta `/`). En esa copia se oculta «Subir fotos» y se desactiva el formulario (no hay backend); el resto de la app funciona completo.
  - URL: https://sergiolucero.github.io/books-ivana/
  - Tras cambios en `main`, ejecutar `npm run deploy:pages` para actualizar Pages.

## Créditos (endpoint e ilustración)

- `GET /api/credits` devuelve el texto de créditos en JSON; con `?format=text` responde texto plano.
- La ilustración del lector matemático con goatee está en `public/images/credits-reader.svg` y aparece en el pie de página.

```json
{
  "ok": true,
  "credits": "hecho con cariño por Sergio Lucero para Ivana, con mucha ayuda de sus asistentes Gemini y 3.14149265",
  "illustration": "/images/credits-reader.svg"
}
```

## Pipeline de imágenes

Los originales fotografiados viven en `source-images/` (fuera de `public/`). El script `scripts/process-plates.py` corrige la perspectiva de cada página, elimina sombras, aplica un duotono de archivo (`#1a1714` → `#f4f1ea`) y exporta las placas web.

```bash
python scripts/process-plates.py
```

Requiere Python 3 con OpenCV y NumPy. Para añadir una esquela nueva: colocar la foto en `source-images/`, agregar su slug y coordenadas en `PLATES` dentro del script y volver a ejecutarlo.

## Estructura

```text
├── Plan.md                  # Plan editorial, técnico y de diseño
├── IVANA.txt                # Notas de la autora
├── README.md
├── start.sh / start.bat     # Scripts de lanzamiento (levantan server/index.js)
├── server/index.js          # Servidor Express: app + POST /api/upload
├── source-images/           # Fotos originales y fotos subidas
├── scripts/process-plates.py
├── scripts/generate-spotify-playlist.py  # Genera la playlist de Spotify
├── spotify_pending.md       # Checklist y pistas pendientes de Spotify
├── docs/plates-contact-sheet.jpg
├── public/images/plaques/   # Placas procesadas + thumbs/
└── src/
    ├── data/chapters.json   # 11 capítulos: metadatos, placas, transcripciones
    ├── data/worldLand.js    # Silueta mundial (Natural Earth 110m, dominio público)
    ├── components/          # NavHeader, PolaroidCard, PlateViewer, ScreeningRoom
    ├── pages/               # Home, Apertura, FilmmakerPage, TimelineView, MapView, RadioPage, UploadPage
    ├── App.jsx, main.jsx, index.css, assets.js
```

El contenido se edita en `src/data/chapters.json`. Cada capítulo incluye su página, fechas, país, coordenadas, objeto `plate` (`image`, `thumb`, `alt`, `language`, `dir`, `originalText`, `translation`, `caption`) y `filmography`/`media`/`links`.

## Generar la playlist de Spotify

El script `scripts/generate-spotify-playlist.py` lee las pistas del campo `radio` de `src/data/chapters.json`, las busca en Spotify y crea la playlist (o añade las pistas a una existente).

1. Crea una app en [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard).
2. En la configuración de la app añade el Redirect URI `http://127.0.0.1:8888/callback`.
3. Copia `.env.spotify.example` a `.env.spotify` y rellena `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`.
4. Ejecuta:

```bash
python scripts/generate-spotify-playlist.py --dry-run   # revisar coincidencias sin crear nada
python scripts/generate-spotify-playlist.py            # crear la playlist (abre el login en el navegador)
python scripts/generate-spotify-playlist.py --playlist-id <id>  # añadir a una playlist existente
python scripts/generate-spotify-playlist.py --list      # solo listar las pistas locales
```

Opciones útiles: `--interactive` para elegir a mano entre los resultados, `--private` para crearla privada, `--relogin` para ignorar el token guardado (`.spotify-token.json`, ignorado por git). Si alguna canción no aparece en el catálogo de Spotify, añádela manualmente a `scripts/spotify-overrides.json` con la forma:

```json
{
  "maya-deren::Ghede Nimbo (Mahi)": "spotify:track:<id>"
}
```

## Publicación

`vite.config.js` usa `base: './'` y el enrutado es por hash (`HashRouter`), de modo que el build de `dist/` funciona tanto en la raíz de un dominio como en un subdirectorio de GitHub Pages (`performance.quant.cl`, `sergiolucero.github.io/books-ivana/`).

```bash
npm run build
# publicar el contenido de dist/
```

## Estado y pendientes

- Confirmar con la autora que el collage `f26e4aff…` corresponde a Chantal Akerman (y no a Jocelyne Saab).
- Fotografiar las esquelas faltantes (Akerman, Shepitko, Haneda) y añadirlas al pipeline.
- Añadir portada del libro (`public/images/cover.jpg`) y audio si se decide incluir en v1.
- Revisar enlaces y licencias de las películas antes de activar la sala de proyección.

Ver [`Plan.md`](Plan.md) para el detalle completo de diseño, modelo de datos y hoja de ruta.

## Créditos

Libro y textos © Ivana Peric Maluk / Pólvora Editorial. Este sitio es un compañero de lectura independiente; las placas provienen de fotografías del ejemplar físico.
