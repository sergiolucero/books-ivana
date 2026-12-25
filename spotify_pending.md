# Spotify — pendiente

Estado de la integración de Spotify para la pestaña **Radio** (`/#/radio`).

La app ya muestra las pistas y el hueco reservado para la playlist; falta rellenar las credenciales y generar la playlist real.

## Checklist

- [ ] Crear una app en https://developer.spotify.com/dashboard
- [ ] Añadir el Redirect URI `http://127.0.0.1:8888/callback` en la configuración de la app
- [ ] Copiar `.env.spotify.example` a `.env.spotify` y rellenar `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`
- [ ] Ejecutar `python scripts/generate-spotify-playlist.py --dry-run` y revisar las coincidencias
- [ ] Ejecutar `python scripts/generate-spotify-playlist.py` y guardar la URL de la playlist
- [ ] Definir `VITE_SPOTIFY_EMBED_URL=https://open.spotify.com/embed/playlist/<id>` al compilar (o editar `SPOTIFY_EMBED_URL` en `src/pages/RadioPage.jsx`)
- [ ] Recompilar y volver a desplegar (`npm run build`, `npm run deploy:pages` si aplica)

## Pistas a generar (18)

### Larisa Shepitko (p. 53)

| # | Título | Artista | Película | Año |
| :--- | :--- | :--- | :--- | :--- |
| 1 | The Ascent Suite: I. Sotnikov’s Death | Alfred Schnittke | El ascenso | 1977 |
| 2 | The Ascent Suite: II. On the Sleigh | Alfred Schnittke | El ascenso | 1977 |
| 3 | The Ascent Suite: III. Remorse | Alfred Schnittke | El ascenso | 1977 |

### Maya Deren (p. 77)

| # | Título | Artista | Película | Año |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Ghede Nimbo (Mahi) | Tradición haitiana · grabaciones de Maya Deren | Voices of Haiti | 1953 |
| 2 | Po’ Drapeaux | Tradición haitiana · grabaciones de Maya Deren | Voices of Haiti | 1953 |
| 3 | Creole O Voudoun (Yanvalou) | Tradición haitiana · grabaciones de Maya Deren | Voices of Haiti | 1953 |
| 4 | Ayizan Marche (Zepaules) | Tradición haitiana · grabaciones de Maya Deren | Voices of Haiti | 1953 |
| 5 | Miro Miba (Congo) | Tradición haitiana · grabaciones de Maya Deren | Voices of Haiti | 1953 |
| 6 | Zulie Banda (Banda) | Tradición haitiana · grabaciones de Maya Deren | Voices of Haiti | 1953 |
| 7 | Meshes of the Afternoon | Teiji Ito | Meshes of the Afternoon | 1959 |
| 8 | The Very Eye of Night | Teiji Ito | The Very Eye of Night | 1958 |

### Chantal Akerman (p. 121)

| # | Título | Artista | Película | Año |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Les Amants d’un Jour | Édith Piaf | Les rendez-vous d’Anna | 1978 |
| 2 | Gossip Song | Chantal Akerman | Golden Eighties | 1986 |
| 3 | Cette nuit | Chantal Akerman | Golden Eighties | 1986 |

### Jocelyne Saab (p. 133)

| # | Título | Artista | Película | Año |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Min, Min? | Mohamed Mounir | Dunia | 2005 |
| 2 | Dunia Ya Dunia | Mohamed Mounir | Dunia | 2005 |
| 3 | Etawh fi al-Shaware | Mohamed Mounir | Dunia | 2005 |
| 4 | Eih Howa El Hob? | Mohamed Mounir | Dunia | 2005 |

## Sin canciones con título

- **Forugh Farrokhzad** (p. 19): La casa es negra se sostiene en la recitación poética y el sonido directo; no tiene canciones con título.
- **Jorge Cedrón** (p. 39): No se registran canciones con título en la banda sonora de Operación Masacre.
- **Gerhard Friedl** (p. 71): No se registran canciones con título en Hat Wolff von Amerongen Konkursdelikte begangen?.
- **Louis Le Prince** (p. 95): Cine mudo de 1888, anterior al sonido grabado: no existe banda sonora.
- **Jean Epstein** (p. 107): La música de Le Tempestaire es instrumental (Yves Baudrier); no hay canciones con título registradas.
- **Sumiko Haneda** (p. 157): El sonido de sus documentales es principalmente directo; no se registran canciones con título.

## Si falta alguna coincidencia

El script imprime las pistas que no encuentra y sugiere claves para `scripts/spotify-overrides.json`, por ejemplo:

```json
{
  "maya-deren::Ghede Nimbo (Mahi)": "spotify:track:<id>"
}
```

El token de login queda en `.spotify-token.json` (ignorado por git). Para volver a autenticar: `python scripts/generate-spotify-playlist.py --relogin`.
