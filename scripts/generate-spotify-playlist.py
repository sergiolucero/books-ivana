#!/usr/bin/env python3
"""
Genera (o actualiza) una playlist de Spotify con las canciones listadas en
src/data/chapters.json (campo "radio" de cada capítulo).

Uso:
    python scripts/generate-spotify-playlist.py --dry-run
    python scripts/generate-spotify-playlist.py
    python scripts/generate-spotify-playlist.py --playlist-id <id>
    python scripts/generate-spotify-playlist.py --list

Las credenciales se leen de variables de entorno o de un archivo local
.env.spotify (ver .env.spotify.example). El token OAuth se guarda en
.spotify-token.json (ignorado por git).
"""

import argparse
import base64
import difflib
import json
import os
import re
import secrets
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_FILE = ROOT / "src" / "data" / "chapters.json"
TOKEN_FILE = ROOT / ".spotify-token.json"
OVERRIDES_FILE = ROOT / "scripts" / "spotify-overrides.json"

API_BASE = "https://api.spotify.com/v1"
AUTH_URL = "https://accounts.spotify.com/authorize"
TOKEN_URL = "https://accounts.spotify.com/api/token"
SCOPES = "playlist-modify-public playlist-modify-private"
DEFAULT_REDIRECT = "http://127.0.0.1:8888/callback"
DEFAULT_NAME = "Radio — Performance mortuoria"
DEFAULT_DESCRIPTION = (
    "Canciones y temas de las esquelas cinematográficas de "
    "«Performance mortuoria: Colección de esquelas cinematográficas». "
    "Ivana Peric Maluk · Pólvora Editorial."
)


class SpotifyError(Exception):
    def __init__(self, status, message):
        super().__init__(f"HTTP {status}: {message}")
        self.status = status
        self.message = message


def load_env_files():
    """Carga .env.spotify y .env sin pisar variables ya definidas."""
    for filename in (".env.spotify", ".env"):
        path = ROOT / filename
        if not path.exists():
            continue
        for raw in path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


def read_json(path, default=None):
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def write_json(path, data):
    with path.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass


def load_tracks():
    chapters = read_json(CHAPTERS_FILE, [])
    tracks = []
    for chapter in chapters:
        if chapter.get("id") == "apertura":
            continue
        for track in chapter.get("radio") or []:
            tracks.append(
                {
                    "slug": chapter["id"],
                    "chapter": chapter.get("name", chapter["id"]),
                    "title": track["title"],
                    "artist": track.get("artist", ""),
                    "film": track.get("film", ""),
                    "year": track.get("year"),
                }
            )
    return tracks


def normalize(text):
    text = unicodedata.normalize("NFKD", (text or "").lower())
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return " ".join(text.split())


def primary_artist(artist):
    return (artist or "").split("·")[0].strip()


def http_json(method, url, headers=None, data=None, form=None, timeout=30):
    headers = dict(headers or {})
    body = None
    if form is not None:
        body = urllib.parse.urlencode(form).encode("utf-8")
        headers.setdefault("Content-Type", "application/x-www-form-urlencoded")
    elif data is not None:
        body = json.dumps(data).encode("utf-8")
        headers.setdefault("Content-Type", "application/json")

    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
            if not raw:
                return None
            return json.loads(raw.decode("utf-8"))
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8", "replace")
        message = raw
        try:
            payload = json.loads(raw)
            message = (
                payload.get("error_description")
                or (payload.get("error") or {}).get("message")
                or payload.get("error")
                or raw
            )
        except Exception:
            pass
        raise SpotifyError(err.code, str(message)) from None
    except urllib.error.URLError as err:
        raise SpotifyError(0, f"Error de red: {err.reason}") from None


class SpotifyClient:
    def __init__(self, client_id, client_secret, redirect_uri, relogin=False):
        self.client_id = client_id
        self.client_secret = client_secret
        self.redirect_uri = redirect_uri
        self.relogin = relogin
        self.token_data = {} if relogin else (read_json(TOKEN_FILE, {}) or {})

    # ---------- OAuth ----------

    def _basic_auth(self):
        raw = f"{self.client_id}:{self.client_secret}".encode("utf-8")
        return "Basic " + base64.b64encode(raw).decode("ascii")

    def _save_tokens(self, payload):
        data = {
            "access_token": payload["access_token"],
            "token_type": payload.get("token_type", "Bearer"),
            "expires_at": time.time() + int(payload.get("expires_in", 3600)) - 60,
            "scope": payload.get("scope", ""),
        }
        if payload.get("refresh_token"):
            data["refresh_token"] = payload["refresh_token"]
        elif self.token_data.get("refresh_token"):
            data["refresh_token"] = self.token_data["refresh_token"]
        self.token_data = data
        write_json(TOKEN_FILE, data)

    def _oauth_login(self):
        parsed = urllib.parse.urlparse(self.redirect_uri)
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or 8888
        callback_path = parsed.path or "/callback"
        state = secrets.token_urlsafe(24)
        result = {"code": None, "error": None, "state": None}

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                req = urllib.parse.urlparse(self.path)
                if req.path != callback_path:
                    self.send_response(404)
                    self.end_headers()
                    return
                params = urllib.parse.parse_qs(req.query)
                result["state"] = (params.get("state") or [None])[0]
                if "error" in params:
                    result["error"] = params["error"][0]
                    message = f"<h1>Error de autorización</h1><p>{result['error']}</p>"
                elif "code" in params:
                    result["code"] = params["code"][0]
                    message = "<h1>Listo</h1><p>Ya puedes cerrar esta pestaña y volver a la terminal.</p>"
                else:
                    result["error"] = "Sin código en la respuesta"
                    message = "<h1>Respuesta inesperada</h1>"
                body = (
                    "<!doctype html><meta charset='utf-8'>"
                    "<body style='font-family:Georgia,serif;padding:3rem;background:#f7f5f0;color:#1a1714'>"
                    f"{message}</body>"
                ).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *args):
                pass

        auth_params = {
            "client_id": self.client_id,
            "response_type": "code",
            "redirect_uri": self.redirect_uri,
            "scope": SCOPES,
            "state": state,
            "show_dialog": "true",
        }
        auth_url = AUTH_URL + "?" + urllib.parse.urlencode(auth_params)

        try:
            server = HTTPServer((host, port), Handler)
        except OSError as err:
            raise SpotifyError(0, f"No se pudo abrir el puerto {port} para el callback: {err}") from None

        server.timeout = 1
        print("\nAbriendo el inicio de sesión de Spotify en el navegador…")
        print("Si no se abre solo, visita esta URL:\n")
        print(auth_url)
        print("\nEsperando la autorización en", self.redirect_uri, "…")
        try:
            webbrowser.open(auth_url)
        except Exception:
            pass

        deadline = time.time() + 300
        try:
            while result["code"] is None and result["error"] is None and time.time() < deadline:
                server.handle_request()
        finally:
            server.server_close()

        if result["error"]:
            raise SpotifyError(0, f"Autorización cancelada/denegada: {result['error']}")
        if result["code"] is None:
            raise SpotifyError(0, "Tiempo de espera agotado para la autorización")
        if result["state"] != state:
            raise SpotifyError(0, "El parámetro state no coincide; vuelve a intentarlo")

        payload = http_json(
            "POST",
            TOKEN_URL,
            headers={"Authorization": self._basic_auth()},
            form={
                "grant_type": "authorization_code",
                "code": result["code"],
                "redirect_uri": self.redirect_uri,
            },
        )
        self._save_tokens(payload)
        print("Autorización completada.\n")

    def _refresh(self):
        refresh_token = self.token_data.get("refresh_token")
        if not refresh_token:
            self._oauth_login()
            return
        try:
            payload = http_json(
                "POST",
                TOKEN_URL,
                headers={"Authorization": self._basic_auth()},
                form={"grant_type": "refresh_token", "refresh_token": refresh_token},
            )
            self._save_tokens(payload)
        except SpotifyError as err:
            if err.status in (400, 401):
                print("El token guardado caducó; hay que iniciar sesión de nuevo.")
                self.token_data = {}
                try:
                    TOKEN_FILE.unlink()
                except OSError:
                    pass
                self._oauth_login()
            else:
                raise

    def get_access_token(self, force=False):
        if force:
            self.token_data = {}
        if not self.token_data.get("access_token"):
            if self.token_data.get("refresh_token") and not self.relogin:
                self._refresh()
            else:
                self._oauth_login()
        elif self.token_data.get("expires_at", 0) <= time.time():
            self._refresh()
        return self.token_data["access_token"]

    # ---------- API ----------

    def api(self, method, path, data=None, params=None, retry=True):
        token = self.get_access_token()
        url = path if path.startswith("http") else API_BASE + path
        if params:
            url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
        headers = {"Authorization": f"Bearer {token}"}
        try:
            return http_json(method, url, headers=headers, data=data)
        except SpotifyError as err:
            if err.status == 401 and retry:
                self.get_access_token(force=True)
                return self.api(method, path, data=data, params=params, retry=False)
            raise

    def me(self):
        return self.api("GET", "/me")


def spotify_track_id_from_override(value):
    value = (value or "").strip()
    if value.startswith("spotify:track:"):
        return value.split(":")[-1]
    if "open.spotify.com/track/" in value:
        tail = value.split("open.spotify.com/track/")[1]
        return tail.split("?")[0].split("/")[0]
    return value


def load_overrides():
    data = read_json(OVERRIDES_FILE, {}) or {}
    return {str(k): str(v) for k, v in data.items()}


def get_override(overrides, track):
    keys = [
        f"{track['slug']}::{track['title']}",
        track["title"],
    ]
    for key in keys:
        if key in overrides:
            return overrides[key]
    return None


def search_candidates(client, track):
    title = track["title"].replace('"', " ").strip()
    artist = primary_artist(track["artist"]).replace('"', " ").strip()
    queries = []
    if artist:
        queries.append(f'track:"{title}" artist:"{artist}"')
    queries.append(f'track:"{title}"')
    if artist:
        queries.append(f"{title} {artist}")
    queries.append(title)

    seen = set()
    candidates = []
    for query in queries:
        try:
            payload = client.api(
                "GET",
                "/search",
                params={"q": query, "type": "track", "limit": 8},
            )
        except SpotifyError:
            continue
        for item in ((payload or {}).get("tracks") or {}).get("items") or []:
            if item["id"] not in seen:
                seen.add(item["id"])
                candidates.append(item)
        if candidates:
            break
    return candidates


def match_score(track, candidate):
    title_score = difflib.SequenceMatcher(
        None, normalize(track["title"]), normalize(candidate.get("name", ""))
    ).ratio()
    targets = [primary_artist(track["artist"])]
    if "·" in track.get("artist", ""):
        targets += [p.strip() for p in track["artist"].split("·") if p.strip()]
    artist_names = [a.get("name", "") for a in candidate.get("artists", [])]
    artist_score = 0.0
    for target in targets:
        if not target:
            continue
        for name in artist_names:
            artist_score = max(
                artist_score,
                difflib.SequenceMatcher(None, normalize(target), normalize(name)).ratio(),
            )
    score = title_score * (0.8 if artist_score > 0.35 else 0.9) + artist_score * (
        0.2 if artist_score > 0.35 else 0.1
    )
    return score, title_score


def choose_candidate(track, candidates, interactive=False):
    ranked = sorted(
        ((match_score(track, c), c) for c in candidates),
        key=lambda pair: pair[0][0],
        reverse=True,
    )
    if not ranked:
        return None, 0.0

    if interactive:
        print(f"\n  {track['chapter']} · {track['title']} — {track['artist']}")
        options = ranked[:5]
        for i, ((score, title_score), cand) in enumerate(options, start=1):
            artists = ", ".join(a["name"] for a in cand.get("artists", []))
            print(f"    {i}. {cand['name']} — {artists} [{cand.get('album', {}).get('name', '')}] ({score:.2f})")
        print("    0. Omitir")
        try:
            choice = input("    Elige una opción [Enter = 1]: ").strip()
        except EOFError:
            choice = "1"
        if choice == "0":
            return None, 0.0
        try:
            index = int(choice or "1") - 1
        except ValueError:
            index = 0
        if index < 0 or index >= len(options):
            index = 0
        (score, _), candidate = options[index]
        return candidate, score

    (score, _), candidate = ranked[0]
    return candidate, score


def format_track(track):
    year = f" ({track['year']})" if track.get("year") else ""
    return (
        f"{track['chapter']} · {track['title']}"
        f" — {track['artist']} · {track['film']}{year}"
    )


def find_track(client, track, overrides, interactive=False):
    override = get_override(overrides, track)
    if override:
        track_id = spotify_track_id_from_override(override)
        if not track_id:
            return None, 0.0, "override vacío"
        return (
            {"id": track_id, "uri": f"spotify:track:{track_id}", "name": track["title"], "artists": [{"name": track.get("artist", "")}], "album": {"name": track.get("film", "")}},
            1.0,
            "override",
        )

    candidates = search_candidates(client, track)
    candidate, score = choose_candidate(track, candidates, interactive=interactive)
    if not candidate:
        return None, 0.0, "sin resultados"
    return candidate, score, "búsqueda"


def create_playlist(client, name, description, public):
    me = client.me()
    body = {"name": name, "description": description, "public": public}
    try:
        return client.api("POST", f"/users/{me['id']}/playlists", data=body)
    except SpotifyError as err:
        if err.status in (404, 405):
            return client.api("POST", "/me/playlists", data=body)
        raise


def add_tracks(client, playlist_id, uris):
    for start in range(0, len(uris), 100):
        batch = uris[start : start + 100]
        try:
            client.api("POST", f"/playlists/{playlist_id}/items", data={"uris": batch})
        except SpotifyError as err:
            if err.status in (404, 405):
                client.api("POST", f"/playlists/{playlist_id}/tracks", data={"uris": batch})
            else:
                raise


def main():
    parser = argparse.ArgumentParser(
        description="Genera una playlist de Spotify con las canciones de src/data/chapters.json"
    )
    parser.add_argument("--list", action="store_true", help="Solo listar las pistas detectadas y salir")
    parser.add_argument("--dry-run", action="store_true", help="Buscar coincidencias sin crear ni modificar la playlist")
    parser.add_argument("--playlist-id", default=os.environ.get("SPOTIFY_PLAYLIST_ID", ""), help="ID de una playlist existente donde añadir las pistas")
    parser.add_argument("--name", default=os.environ.get("SPOTIFY_PLAYLIST_NAME", DEFAULT_NAME), help="Nombre de la nueva playlist")
    parser.add_argument("--description", default=os.environ.get("SPOTIFY_PLAYLIST_DESCRIPTION", DEFAULT_DESCRIPTION), help="Descripción de la nueva playlist")
    parser.add_argument("--private", action="store_true", help="Crear la playlist como privada")
    parser.add_argument("--interactive", action="store_true", help="Elegir manualmente entre los resultados de búsqueda")
    parser.add_argument("--relogin", action="store_true", help="Ignorar el token guardado y volver a iniciar sesión")
    args = parser.parse_args()

    tracks = load_tracks()
    if args.list:
        for i, track in enumerate(tracks, start=1):
            print(f"{i:02d}. {format_track(track)}")
        print(f"\n{len(tracks)} pistas en {len({t['slug'] for t in tracks})} emisoras.")
        return

    if not tracks:
        sys.exit("No hay pistas en src/data/chapters.json (campo radio).")

    load_env_files()
    client_id = os.environ.get("SPOTIFY_CLIENT_ID", "").strip()
    client_secret = os.environ.get("SPOTIFY_CLIENT_SECRET", "").strip()
    redirect_uri = os.environ.get("SPOTIFY_REDIRECT_URI", DEFAULT_REDIRECT).strip()

    if not client_id or not client_secret:
        sys.exit(
            "Faltan credenciales de Spotify.\n"
            "1. Crea una app en https://developer.spotify.com/dashboard\n"
            f"2. Añade este Redirect URI en la configuración de la app: {redirect_uri}\n"
            "3. Copia .env.spotify.example a .env.spotify y rellena SPOTIFY_CLIENT_ID y SPOTIFY_CLIENT_SECRET\n"
            "(o define esas variables de entorno)."
        )

    overrides = load_overrides()
    client = SpotifyClient(client_id, client_secret, redirect_uri, relogin=args.relogin)

    print(f"Buscando {len(tracks)} pistas en Spotify…")
    matched = []
    missed = []
    low_confidence = []

    for track in tracks:
        try:
            candidate, score, source = find_track(client, track, overrides, interactive=args.interactive)
        except SpotifyError as err:
            print(f"  ! {track['title']}: {err}")
            missed.append((track, str(err)))
            continue

        if not candidate:
            print(f"  [miss] {format_track(track)} — {source}")
            missed.append((track, source))
            continue

        artists = ", ".join(a.get("name", "") for a in candidate.get("artists", []))
        album = (candidate.get("album") or {}).get("name", "")
        flag = ""
        if source != "override" and score < 0.55:
            flag = "  [revisar]"
            low_confidence.append((track, candidate, score))
        print(f"  [ok] {track['title']} -> {candidate.get('name', '?')} — {artists} ({album}) [{source} {score:.2f}]{flag}")
        matched.append((track, candidate, score))

    print(f"\nCoincidencias: {len(matched)}/{len(tracks)} · Sin resultado: {len(missed)}")
    if missed:
        print("\nPistas sin coincidencia (puedes añadirlas a scripts/spotify-overrides.json):")
        for track, _ in missed:
            print(f"  - {track['slug']}::{track['title']}")
    if low_confidence:
        print("\nCoincidencias con poca confianza (revisa o usa --interactive):")
        for track, candidate, score in low_confidence:
            print(f"  - {track['title']} → {candidate.get('name', '?')} ({score:.2f})")

    if args.dry_run:
        print("\n--dry-run: no se ha creado ni modificado ninguna playlist.")
        return

    if not matched:
        sys.exit("No hay ninguna pista para añadir; no se creó la playlist.")

    uris = []
    for _, candidate, _ in matched:
        uri = candidate.get("uri") or f"spotify:track:{candidate['id']}"
        if uri not in uris:
            uris.append(uri)

    if args.playlist_id:
        playlist_id = args.playlist_id
        playlist_url = f"https://open.spotify.com/playlist/{playlist_id}"
        print(f"\nAñadiendo {len(uris)} pistas a la playlist existente {playlist_id}…")
    else:
        print(f"\nCreando playlist «{args.name}»…")
        playlist = create_playlist(client, args.name, args.description, public=not args.private)
        playlist_id = playlist["id"]
        playlist_url = (playlist.get("external_urls") or {}).get(
            "spotify", f"https://open.spotify.com/playlist/{playlist_id}"
        )

    add_tracks(client, playlist_id, uris)
    print(f"Playlist lista con {len(uris)} pistas: {playlist_url}")
    if missed:
        print(f"Quedaron {len(missed)} pistas fuera; revisa el listado de arriba.")


if __name__ == "__main__":
    try:
        main()
    except SpotifyError as err:
        sys.exit(f"Error de Spotify: {err}")
    except KeyboardInterrupt:
        sys.exit("\nCancelado.")
