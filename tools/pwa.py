"""Writes the pieces that let a phone or tablet install the app and use it offline:
manifest.webmanifest, sw.js (offline copy of every file) and the icons in media/icon/.

Usage: python3 tools/pwa.py   (run it again whenever a file is added or changed)
Needs pillow. The site must be served over https (GitHub Pages, for example).
"""
import hashlib, json
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parent.parent
icons = root / "media" / "icon"
icons.mkdir(parents=True, exist_ok=True)

# Icon: the dog card on the app's cream and green.
dog = Image.open(root / "media" / "art" / "dog.webp").convert("RGBA")
def icon(size, pad, round_):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if round_:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * .22), fill=(224, 240, 227, 255))
    else:
        d.rectangle([0, 0, size, size], fill=(224, 240, 227, 255))
    inner = int(size * (1 - 2 * pad))
    art = dog.copy(); art.thumbnail((inner, inner), Image.LANCZOS)
    im.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    return im
icon(192, .12, True).save(icons / "icon-192.png")
icon(512, .12, True).save(icons / "icon-512.png")
icon(512, .2, False).save(icons / "maskable-512.png")
icon(180, .12, False).convert("RGB").save(icons / "apple-touch-icon.png")

manifest = {
    "name": "Primeras palabras · Первые слова",
    "short_name": "Primeras palabras",
    "description": "Juegos de palabras en español y ruso para jugar con un adulto.",
    "lang": "es", "start_url": "./", "scope": "./", "display": "standalone",
    "orientation": "any", "background_color": "#fcfaf4", "theme_color": "#fcfaf4",
    "icons": [
        {"src": "media/icon/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "media/icon/icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "media/icon/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}
(root / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

files = ["./", "index.html", "manifest.webmanifest", "styles.css", "icons.js", "content.js", "sources.js", "app.js"]
files += sorted(str(p.relative_to(root)) for d in ("font", "media") for p in (root / d).rglob("*") if p.is_file() and not p.name.startswith("."))
h = hashlib.sha256()
for f in files[1:]:
    h.update(f.encode()); h.update((root / f).read_bytes())
h.update(Path(__file__).read_bytes())  # a change to the worker itself also needs a new copy
version = h.hexdigest()[:12]
sw = f"""// Offline copy of the whole app. Written by tools/pwa.py: do not edit by hand.
const CACHE = 'pp-{version}';
const FILES = {json.dumps(files, indent=0)};
self.addEventListener('install', e => {{
  // 'reload' skips the browser's own cache, which may still hold the previous version.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {{cache: 'reload'}})))).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pp-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {{
    const url = new URL(e.request.url); url.search = '';
    const hit = await c.match(url.href) || (e.request.mode === 'navigate' && await c.match('index.html'));
    if (!hit) return fetch(e.request);
    // Safari asks for audio in byte ranges and needs a 206 answer.
    const range = /^bytes=(\\d+)-(\\d*)$/.exec(e.request.headers.get('range') || '');
    if (!range) return hit;
    const body = await hit.arrayBuffer(), size = body.byteLength;
    const from = +range[1], to = range[2] ? Math.min(+range[2], size - 1) : size - 1;
    if (from > to) return new Response(null, {{status: 416, headers: {{'Content-Range': `bytes */${{size}}`}}}});
    return new Response(body.slice(from, to + 1), {{status: 206, headers: {{
      'Content-Type': hit.headers.get('Content-Type') || 'application/octet-stream', 'Accept-Ranges': 'bytes',
      'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${{from}}-${{to}}/${{size}}`}}}});
  }}));
}});
"""
(root / "sw.js").write_text(sw, encoding="utf-8")
print(len(files), "files, cache", version)
