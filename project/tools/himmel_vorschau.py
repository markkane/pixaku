#!/usr/bin/env python3
"""Kleine Vorschaubilder der Pixaku-Hintergründe für die Einstellungen: python3 tools/himmel_vorschau.py
Nach Änderungen an einer Szene neu laufen lassen, vorher python3 tools/build_app.py pixaku. Schreibt games/pixaku/himmel/vorschau.js."""
import base64, io, os, re, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ZEIT = {'nebel': '30', 'planet': '40', 'ringmond': '40', 'polar': '33', 'wolken': '40', 'meer': '40', 'herbst': '40', 'zug': '40'}
ids = re.findall(r'himmel/(\w+)\.js', open(os.path.join(ROOT, 'shell', 'index.html.tpl')).read())
zeilen = []
with tempfile.TemporaryDirectory() as tmp:
  for i in ids:
    if i == 'vorschau':
      continue
    t = ZEIT.get(i, '40')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tests', 'visual', 'himmel.py'), i, tmp, t, '0,0', '300x225'], check=True)
    b = io.BytesIO()
    Image.open(f'{tmp}/{i}-{t}-0.png').convert('RGB').resize((192, 144), Image.LANCZOS).crop((0, 20, 192, 124)).save(b, 'WEBP', quality=62, method=6)
    zeilen.append(f"  {i}: 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}',")
with open(os.path.join(ROOT, 'games', 'pixaku', 'himmel', 'vorschau.js'), 'w') as f:
  f.write('/* Erzeugt von tools/himmel_vorschau.py, nicht von Hand ändern */\nconst PIXAKU_HIMMEL_BILD = {\n' + '\n'.join(zeilen) + '\n}\n')
print(sum(map(len, zeilen)) // 1024, 'kB')
