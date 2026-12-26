"""Printable picture cards, one topic per row, and a one-page video-call guide (A4 PDF).

Usage: python3 tools/tarjetas.py [salida.pdf]
Needs reportlab, fonttools, pillow and cairosvg (pip install reportlab fonttools pillow cairosvg).
Print two copies: one for each home, so that both sides of a video call hold the same cards.
"""
import io, sys, tempfile, re
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import cairosvg
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont
from reportlab.pdfgen import canvas

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / "First-Words-Tarjetas.pdf"

# Words, topics, levels and sounds come from content.js, so the cards match the app.
src = (root / "content.js").read_text(encoding="utf-8")
block = src.split("const cards = [")[1].split("].map")[0]
rows = re.findall(r"\['(\w+)','\w+','([^']+)','([^']+)','[^']*','[^']*'\]", block)
words = {k: (es, ru) for k, es, ru in rows}
assert len(words) == len(rows) >= 91, len(words)
# Printed Spanish follows the way the family speaks (Monterrey). The app's recording says «coche».
words["car"] = ("carro", words["car"][1])
tblock = src.split("const topics = [")[1].split("];")[0]
topics = re.findall(r"\['([^']+)','([^']+)','(\w+ \w+ \w+)','[^']*','[^']*',(\d)\]", tblock)
assert len(topics) >= 32 and all(k in words for t in topics for k in t[2].split()), len(topics)
levels = re.findall(r"\['(Nivel [^']+)','([^']+)'\]", src.split("const levels = [")[1].split("];")[0])
sounds = {k: (es, ru) for k, es, ru in re.findall(r"(\w+):\['([^']+)','([^']+)'\]", src.split("const sounds = {")[1].split("};")[0])}
assert len(levels) == 3 and len(sounds) >= 26
# Level 1 first; inside a level, the order of content.js.
topics = sorted(topics, key=lambda t: int(t[3]))
pages = [topics[i:i + 3] for i in range(0, len(topics), 3)]

tmp = Path(tempfile.mkdtemp())
for name, weight in (("Nunito-Bold", 850), ("Nunito-Text", 600)):
    font = TTFont(root / "font" / "nunito.woff")
    font.flavor = None
    font = instantiateVariableFont(font, {"wght": weight})
    font.save(tmp / f"{name}.ttf")
    pdfmetrics.registerFont(RLFont(name, str(tmp / f"{name}.ttf")))

_pictures = {}
def picture(key):
    """Each drawing once, on white, at most 420 px and as JPEG: a light file that still prints sharp at card size."""
    if key not in _pictures:
        svg = root / "media" / "art" / f"{key}.svg"
        if svg.exists():
            im = Image.open(io.BytesIO(cairosvg.svg2png(url=str(svg), output_width=420, output_height=420)))
        else:
            im = Image.open(root / "media" / "art" / f"{key}.webp")
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[3])
        bg.thumbnail((420, 420), Image.LANCZOS)
        buf = io.BytesIO(); bg.save(buf, "JPEG", quality=84); buf.seek(0)
        _pictures[key] = ImageReader(buf)
    return _pictures[key]

INK, GREEN, MUTED, LINE = (0.145, 0.243, 0.227), (0.125, 0.388, 0.329), (0.32, 0.41, 0.37), (0.55, 0.62, 0.58)
W, H = A4
M = 36
CREDIT = "Dibujos © 2012 Art4Apps.org · © 2022 Timothée Giet / CC BY-SA 4.0. Leche, lluvia, nieve y nube: dibujos de First-Words, CC BY-SA 4.0."

def header(c, n, total, es, ru):
    c.setFillColorRGB(*INK); c.setFont("Nunito-Bold", 15)
    c.drawString(M, H - M - 8, "Primeras palabras   /   Первые слова")
    c.setFont("Nunito-Bold", 10); c.drawRightString(W - M, H - M - 8, f"{n} / {total}")
    c.setFont("Nunito-Text", 9.5); c.setFillColorRGB(*INK); c.drawString(M, H - M - 26, es)
    c.setFillColorRGB(*MUTED); c.drawString(M, H - M - 39, ru)

def footer(c, text):
    c.setFont("Nunito-Text", 7); c.setFillColorRGB(*MUTED); c.drawString(M, M - 14, text)

def fit(c, text, font, size, width):
    while size > 9 and c.stringWidth(text, font, size) > width:
        size -= 0.5
    return size

total = len(pages) + 1
c = canvas.Canvas(str(out), pagesize=A4)
c.setTitle("Primeras palabras / Первые слова · Tarjetas"); c.setAuthor("First-Words")
for n, group in enumerate(pages, 1):
    lv = sorted({int(t[3]) for t in group})
    names = [levels[i - 1] for i in lv]
    header(c, n, total, " · ".join(x[0] for x in names) + ". Recorta por la línea. El sonido va bajo el nombre: dilo antes o después de la palabra.",
           " · ".join(x[1] for x in names) + ". Вырежьте по линии. Звук написан под словом: скажите его до или после слова.")
    top, bottom = H - M - 52, M
    cw, rh = (W - 2 * M) / 3, (top - bottom) / 3
    for r, (tes, tru, keys, level) in enumerate(group):
        y0 = top - (r + 1) * rh
        c.setFillColorRGB(*GREEN); c.setFont("Nunito-Bold", 11)
        c.drawString(M + 4, y0 + rh - 15, f"{tes}  /  {tru}")
        c.setStrokeColorRGB(*LINE); c.setLineWidth(0.6); c.setDash(3, 3)
        ch = rh - 22
        c.rect(M, y0 + 2, W - 2 * M, ch)
        c.line(M + cw, y0 + 2, M + cw, y0 + 2 + ch); c.line(M + 2 * cw, y0 + 2, M + 2 * cw, y0 + 2 + ch)
        c.setDash()
        for i, key in enumerate(keys.split()):
            x = M + i * cw
            size = ch * 0.56
            c.drawImage(picture(key), x + (cw - size) / 2, y0 + 2 + ch - size - 8, size, size, preserveAspectRatio=True)
            w_es, w_ru = words[key]
            fs = fit(c, w_es, "Nunito-Bold", 19, cw - 12)
            c.setFillColorRGB(*INK); c.setFont("Nunito-Bold", fs); c.drawCentredString(x + cw / 2, y0 + 2 + ch * 0.27, w_es)
            fs = fit(c, w_ru, "Nunito-Bold", 16, cw - 12)
            c.setFillColorRGB(*GREEN); c.setFont("Nunito-Bold", fs); c.drawCentredString(x + cw / 2, y0 + 2 + ch * 0.15, w_ru)
            if key in sounds:
                s_es, s_ru = sounds[key]
                c.setFillColorRGB(*MUTED); c.setFont("Nunito-Text", 10.5)
                c.drawCentredString(x + cw / 2, y0 + 2 + ch * 0.05, f"¡{s_es[0].upper() + s_es[1:]}!   ·   {s_ru[0].upper() + s_ru[1:]}!")
    footer(c, CREDIT)
    c.showPage()

# Last page: the guided video call, for the adult next to the child and for the caller.
steps = [
    ("Hola y ¡cucú!", "Привет и ку-ку!", "Saluda por su nombre, tápate la cara, espera a que te busque y aparece.", "Поздоровайтесь по имени, закройте лицо, подождите, пока малыш ищет, и появитесь."),
    ("Muestra la primera tarjeta", "Покажите первую карточку", "Dila dos veces, despacio, y espera. Una mirada o un sonido es su turno.", "Скажите слово два раза, медленно, и подождите. Взгляд или звук — это его ход."),
    ("¿Dónde está…?", "Где…?", "Allá ponen dos tarjetas frente a él. Pregunta una vez; nombra la que señale.", "Положите перед малышом две карточки. Спросите один раз; назовите ту, что он покажет."),
    ("Con el objeto real", "С настоящим предметом", "Cada casa con el suyo. Imita lo que él haga y añade una palabra.", "В каждом доме свой предмет. Повторите то, что делает малыш, и добавьте слово."),
    ("Canción con pausa", "Песенка с паузой", "Canten con gestos y paren antes de la última palabra. Esperen.", "Пойте с движениями и остановитесь перед последним словом. Подождите."),
    ("Adiós", "До свидания", "Despídanse siempre igual y repitan las palabras de hoy.", "Прощайтесь всегда одинаково и повторите слова дня."),
]
c.setFillColorRGB(*INK); c.setFont("Nunito-Bold", 22)
c.drawString(M, H - M - 14, "Videollamada guiada   /   Видеозвонок по шагам")
c.setFont("Nunito-Text", 10); c.setFillColorRGB(*MUTED)
notes = [
    ("Las mismas tarjetas o juguetes en las dos casas. Un adulto junto al niño, que señale y repita.", "Одинаковые карточки или игрушки в обоих домах. Взрослый рядом с малышом показывает и повторяет."),
    ("Teléfono fijo, a la altura de sus ojos, con luz de frente. De 5 a 10 minutos, o menos si se cansa.", "Телефон неподвижно на уровне глаз, свет на лице. 5–10 минут или меньше, если малыш устал."),
]
y = H - M - 40
for es, ru in notes:
    c.setFillColorRGB(*INK); c.drawString(M, y, es); y -= 13
    c.setFillColorRGB(*MUTED); c.drawString(M, y, ru); y -= 19
y -= 6
for i, (tes, tru, des, dru) in enumerate(steps, 1):
    c.setFillColorRGB(*GREEN); c.circle(M + 13, y - 8, 13, stroke=0, fill=1)
    c.setFillColorRGB(1, 1, 1); c.setFont("Nunito-Bold", 13); c.drawCentredString(M + 13, y - 12.5, str(i))
    c.setFillColorRGB(*INK); c.setFont("Nunito-Bold", 14); c.drawString(M + 38, y - 4, tes)
    c.setFillColorRGB(*GREEN); c.drawString(M + 38, y - 21, tru)
    c.setFont("Nunito-Text", 10); c.setFillColorRGB(*INK); c.drawString(M + 38, y - 38, des)
    c.setFillColorRGB(*MUTED); c.drawString(M + 38, y - 52, dru)
    y -= 84
footer(c, "Basado en estudios de videollamada con niños pequeños: Myers 2017, Roseberry 2014, McClure 2018. Detalles en EVIDENCIA.md.")
c.showPage()
c.save()
print(out)
