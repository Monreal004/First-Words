"""Printable picture cards and a one-page video-call guide (A4 PDF).

Usage: python3 tools/tarjetas.py [salida.pdf]
Needs reportlab, fonttools and cairosvg (pip install reportlab fonttools cairosvg).
Print two copies: one for each home, so that both sides of a video call hold the same cards.
"""
import io, sys, tempfile, json, re, subprocess
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import cairosvg
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont
from reportlab.pdfgen import canvas

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / "First-Words-Tarjetas.pdf"

# Words and pictures come from content.js, so the cards match the app.
src = (root / "content.js").read_text(encoding="utf-8")
rows = re.findall(r"\['(\w+)','\w+','([^']+)','([^']+)','[^']*','[^']*'\]", src.split("const cards")[1].split("].map")[0])
words = {k: (es, ru) for k, es, ru in rows}
assert len(words) == 30, len(words)
# Printed Spanish follows the way the family speaks (Monterrey). The app's recording says «coche».
words["car"] = ("carro", words["car"][1])

pages = [
    ("dog cat car train house book", "Señala una imagen, nómbrala y espera su respuesta.", "Покажите картинку, назовите её и подождите ответа."),
    ("head nose bed chair table door", "Toquen su nariz y después busquen una silla de verdad.", "Покажите свой нос, а потом найдите настоящий стул."),
    ("apple lemon bread cheese milk egg", "Ofrece dos opciones. Si señala una, di su nombre.", "Предложите два варианта. Назовите то, что малыш покажет."),
    ("spoon soup water cake pencil lamp", "Si dice «agua», añade una palabra. Prueba con «más agua».", "Если малыш говорит «вода», добавьте слово. Скажите «ещё воды»."),
    ("sun cloud snow rain umbrella window", "Imiten con los dedos el sonido de la lluvia. Luego escuchen.", "Изобразите пальцами шум дождя. Потом послушайте."),
]

tmp = Path(tempfile.mkdtemp())
for name, weight in (("Nunito-Bold", 850), ("Nunito-Text", 600)):
    font = TTFont(root / "font" / "nunito.woff")
    font.flavor = None
    font = instantiateVariableFont(font, {"wght": weight})
    font.save(tmp / f"{name}.ttf")
    pdfmetrics.registerFont(RLFont(name, str(tmp / f"{name}.ttf")))

def picture(key):
    svg = root / "media" / "art" / f"{key}.svg"
    if svg.exists():
        return ImageReader(io.BytesIO(cairosvg.svg2png(url=str(svg), output_width=600, output_height=600)))
    return ImageReader(str(root / "media" / "art" / f"{key}.webp"))

INK, GREEN, MUTED, LINE = (0.145, 0.243, 0.227), (0.125, 0.388, 0.329), (0.32, 0.41, 0.37), (0.55, 0.62, 0.58)
W, H = A4
M = 36
CREDIT = "© 2012 Art4Apps.org · © 2022 Timothée Giet / CC BY-SA 4.0. Leche, lluvia, nieve y nube: dibujos de First-Words, CC BY-SA 4.0."

def header(c, n, total, es, ru):
    c.setFillColorRGB(*INK); c.setFont("Nunito-Bold", 15)
    c.drawString(M, H - M - 8, "Primeras palabras   /   Первые слова")
    c.setFont("Nunito-Bold", 10); c.drawRightString(W - M, H - M - 8, f"{n} / {total}")
    c.setFont("Nunito-Text", 9.5); c.setFillColorRGB(*INK); c.drawString(M, H - M - 26, es)
    c.setFillColorRGB(*MUTED); c.drawString(M, H - M - 39, ru)

def footer(c, text):
    c.setFont("Nunito-Text", 7); c.setFillColorRGB(*MUTED); c.drawString(M, M - 14, text)

total = len(pages) + 1
c = canvas.Canvas(str(out), pagesize=A4)
c.setTitle("Primeras palabras / Первые слова · Tarjetas"); c.setAuthor("First-Words")
for n, (keys, es, ru) in enumerate(pages, 1):
    header(c, n, total, es, ru)
    top, bottom = H - M - 52, M
    cw, ch = (W - 2 * M) / 2, (top - bottom) / 3
    c.setStrokeColorRGB(*LINE); c.setLineWidth(0.6); c.setDash(3, 3)
    c.rect(M, bottom, W - 2 * M, top - bottom)
    c.setDash()
    c.line(M + cw, bottom, M + cw, top)
    for r in (1, 2): c.line(M, bottom + r * ch, W - M, bottom + r * ch)
    for i, key in enumerate(keys.split()):
        x, y = M + (i % 2) * cw, top - (i // 2 + 1) * ch
        size = ch * 0.56
        c.drawImage(picture(key), x + (cw - size) / 2, y + ch - size - 12, size, size, mask="auto", preserveAspectRatio=True)
        w_es, w_ru = words[key]
        c.setFillColorRGB(*INK); c.setFont("Nunito-Bold", 21); c.drawCentredString(x + cw / 2, y + ch * 0.2, w_es)
        c.setFillColorRGB(*GREEN); c.setFont("Nunito-Bold", 18); c.drawCentredString(x + cw / 2, y + ch * 0.07, w_ru)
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
