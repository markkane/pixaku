#!/usr/bin/env python3
"""Zählt, welche Seiten eines PDFs Farbe brauchen, für die Druckkalkulation.
Aufruf: python3 tools/cosmodoku-farbseiten.py buch.pdf [--liste]
Jede Seite wird mit pdftoppm (poppler) grob gerastert. Eine Seite gilt als farbig, wenn mehr als 0,05 Prozent ihrer
Bildpunkte deutlich bunt sind (Abstand zwischen stärkstem und schwächstem Farbkanal über 24). Graustufen zählen als Schwarz-Weiß.
Seite 1 ist eine rechte Seite, gerade Seiten liegen links."""
import os, subprocess, sys, tempfile
from PIL import Image

def colour_share(path):
    im = Image.open(path).convert('RGB')
    px = im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata()
    n = sum(1 for r, g, b in px if max(r, g, b) - min(r, g, b) > 24)
    return n / (im.width * im.height)

def main():
    pdf = sys.argv[1]
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', '30', '-png', pdf, os.path.join(d, 's')], check=True)
        files = sorted(os.listdir(d), key=lambda f: int(f.split('-')[1].split('.')[0]))
        shares = [colour_share(os.path.join(d, f)) for f in files]
    colour = [i + 1 for i, s in enumerate(shares) if s > .0005]
    left = [p for p in colour if p % 2 == 0]
    print(f'{len(shares)} Seiten, davon {len(colour)} farbig und {len(shares) - len(colour)} schwarz-weiß')
    print(f'farbig links: {len(left)}, farbig rechts: {len(colour) - len(left)}')
    # Blätter: Vorder- und Rückseite eines Blatts sind Seite 2k-1 und 2k
    sheets = (len(shares) + 1) // 2
    print(f'{sheets} Blätter, davon {len({(p + 1) // 2 for p in colour})} mit mindestens einer farbigen Seite')
    if '--liste' in sys.argv:
        print('farbige Seiten:', ' '.join(map(str, colour)))

main()
