#!/usr/bin/env python3
"""Hilfsschritte von app/android.sh: Capacitor-Konfiguration schreiben und das erzeugte Android-Projekt anpassen."""
import glob,json,os,re,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT)
G,ART,SCHRITT=sys.argv[1:4];A=json.load(open(f'games/{G}/app/app.json',encoding='utf-8'))
appid=A['appId']+('.test' if ART=='test' else '');name=A['name']+(' Test' if ART=='test' else '')
if SCHRITT=='konfig':
    json.dump({'appId':appid,'appName':name,'webDir':'../app-'+G,'backgroundColor':A['farbe'],
        'plugins':{'SystemBars':{'insetsHandling':'native','initialViewportFitValueHint':'cover','style':'DARK'}}},open('dist/android/capacitor.config.json','w'),ensure_ascii=False,indent=2)
    sys.exit()
from PIL import Image
P='dist/android/android/app';RES=P+'/src/main/res'
def aendern(f,*paare):
    s=open(f,encoding='utf-8').read()
    for a,b in paare:
        assert a in s,(f,a);s=s.replace(a,b,1)
    open(f,'w',encoding='utf-8').write(s)
# Version und Unterschrift
gr=[('versionCode 1','versionCode '+os.environ.get('GITHUB_RUN_NUMBER','1')),('versionName "1.0"',f'versionName "{A["version"]}"')]
if ART=='test':
    gr+=[('    buildTypes {','    signingConfigs {\n        test {\n            storeFile file("'+ROOT+'/app/test.keystore")\n            storePassword "testversion"\n            keyAlias "test"\n            keyPassword "testversion"\n        }\n    }\n    buildTypes {'),
        ('        release {','        release {\n            signingConfig signingConfigs.test')]
aendern(P+'/build.gradle',*gr)
aendern(P+'/src/main/AndroidManifest.xml',('    <uses-permission android:name="android.permission.INTERNET" />','    <uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.VIBRATE" />'))
# Startbild: dunkler Grund mit dem Symbol, kein weißes Aufblitzen
for f in glob.glob(RES+'/drawable*/splash.png'):os.remove(f)
aendern(RES+'/values/styles.xml',('<item name="android:background">@null</item>','<item name="android:background">@null</item>\n        <item name="android:windowBackground">@color/app_grund</item>'),
    ('<item name="android:background">@drawable/splash</item>','<item name="windowSplashScreenBackground">@color/app_grund</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>'))
open(RES+'/values/app_farben.xml','w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="app_grund">{A["farbe"]}</color>\n</resources>\n')
f=RES+'/values/ic_launcher_background.xml';s=open(f).read();open(f,'w').write(re.sub(r'>#[0-9A-Fa-f]+<','>'+A.get('symbolGrund',A['farbe'])+'<',s))
# Symbole
vg=Image.open(f'games/{G}/app/vordergrund-432.png').convert('RGBA');voll=Image.open(f'games/{G}/app/symbol-512.png').convert('RGBA')
from PIL import ImageDraw
def rund(im):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).ellipse([0,0,im.width-1,im.height-1],fill=255);r=im.copy();r.putalpha(m);return r
for d,k in(('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
    z=f'{RES}/mipmap-{d}/ic_launcher';n=int(48*k);v=int(108*k)
    vg.resize((v,v),Image.LANCZOS).save(z+'_foreground.png');i=voll.resize((n,n),Image.LANCZOS);i.save(z+'.png');rund(i).save(z+'_round.png')
print('Android-Projekt angepasst:',appid,name,A['version'])
