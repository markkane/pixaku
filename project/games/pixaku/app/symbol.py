#!/usr/bin/env python3
"""Zeichnet das App-Symbol von Pixaku: Buntglas aus Rechtecken in Bleifassung. Braucht Playwright.
Ergebnis in games/pixaku/app/: symbol-512.png (Play Store), vordergrund-432.png (Android, mittlere 66 % sind sicher), grafik-1024x500.png (Titelbild im Store)."""
import asyncio,base64,os
from playwright.async_api import async_playwright
HIER=os.path.dirname(os.path.abspath(__file__));SCHRIFT=os.path.join(HIER,'../../../node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-700-normal.woff2')
C={'r':('#ffb08f','#ff6a4d','#c23a2b'),'g':('#ffe6a0','#ffc044','#d1861c'),'t':('#a6fbe2','#3fd9b8','#128672'),'p':('#ffb3cf','#ff5d92','#b52a61'),'b':('#a9d4ff','#4a98f2','#1d52a8')}
# x, y, Breite, Höhe, Farbe im Raster 4 x 4
F=[(0,0,2,1,'r'),(2,0,2,2,'g'),(0,1,1,3,'b'),(1,1,1,2,'t'),(2,2,2,1,'p'),(1,3,3,1,'t')]
F[5]=(1,3,3,1,'r')
def scheiben(x0,y0,c):
    s=f'<rect x="{x0-c*.13}" y="{y0-c*.13}" width="{c*4.26}" height="{c*4.26}" rx="{c*.3}" fill="#02090d" stroke="#2c5a68" stroke-width="{c*.05}"/>'
    for x,y,w,h,k in F:
        g=c*.055;X,Y,W,H=x0+x*c+g,y0+y*c+g,w*c-2*g,h*c-2*g;r=c*.13
        s+=f'<rect x="{X}" y="{Y}" width="{W}" height="{H}" rx="{r}" fill="url(#{k})"/><rect x="{X+c*.05}" y="{Y+c*.05}" width="{W-c*.1}" height="{H-c*.1}" rx="{r*.8}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="{c*.035}"/>'
        s+=f'<path d="M{X+c*.17} {Y+c*.42}V{Y+c*.27}Q{X+c*.17} {Y+c*.17} {X+c*.27} {Y+c*.17}H{X+min(W-c*.3,c*.8)}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="{c*.075}" stroke-linecap="round"/>'
    return s
def svg(w,h,innen,grund=True):
    d=''.join(f'<radialGradient id="{k}" cx=".32" cy=".25" r="1.05"><stop offset="0" stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>' for k,(a,b,c) in C.items())
    g=f'<radialGradient id="bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#15506a"/><stop offset=".55" stop-color="#0a2a39"/><stop offset="1" stop-color="#06131b"/></radialGradient>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{d}{g}</defs>'+(f'<rect width="{w}" height="{h}" fill="url(#bg)"/>' if grund else '')+innen+'</svg>'
async def main():
    f=base64.b64encode(open(SCHRIFT,'rb').read()).decode()
    text='<text x="455" y="262" font-family="P" font-size="148" fill="#fff">Pixaku</text><text x="460" y="322" font-family="P" font-size="37" fill="#8fe9d4">Shikaku trifft Pixel-Art</text>'
    bilder={'symbol-512.png':(512,512,svg(512,512,scheiben(86,86,85))),'vordergrund-432.png':(432,432,svg(432,432,scheiben(120,120,48),False)),'grafik-1024x500.png':(1024,500,svg(1024,500,scheiben(86,96,77)+text))}
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        for n,(w,h,s) in bilder.items():
            await pg.set_viewport_size({'width':w,'height':h});await pg.set_content(f'<style>@font-face{{font-family:P;src:url(data:font/woff2;base64,{f})}}body{{margin:0}}svg{{display:block}}</style>{s}');await pg.evaluate('document.fonts.load("20px P")')
            await pg.screenshot(path=os.path.join(HIER,n),omit_background=n.startswith('vorder'))
        await b.close()
asyncio.run(main())
