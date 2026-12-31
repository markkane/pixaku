"""Symbole eines Spiels laden. Fehlt eines, entsteht ein einfacher Platzhalter mit dem Anfangsbuchstaben, damit die App trotzdem baut. Der Store-Bau bricht dann ab."""
import os,sys
from PIL import Image,ImageDraw,ImageFont
def laden(G,A,ART):
    d=f'games/{G}/app/';voll=[f for f in('symbol-1024.png','symbol-512.png') if os.path.exists(d+f)];vg=d+'vordergrund-432.png'
    if voll and os.path.exists(vg):return Image.open(d+voll[0]).convert('RGBA'),Image.open(vg).convert('RGBA')
    if ART=='store':sys.exit(f'Für den Store fehlen die Symbole in {d}')
    print('Platzhalter statt Symbol für',G);b=Image.new('RGBA',(432,432),(0,0,0,0))
    ImageDraw.Draw(b).text((216,216),A['name'][0],font=ImageFont.load_default(170),fill='white',anchor='mm')
    s=Image.new('RGBA',(432,432),A.get('symbolGrund',A['farbe']));s.alpha_composite(b);return s,b
