#!/usr/bin/env python3
"""Hilfsschritt von app/ios.sh: das von Capacitor erzeugte Xcode-Projekt anpassen."""
import json,os,sys
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT);sys.path.insert(0,'app');from symbole import laden
G,ART=sys.argv[1:3];A=json.load(open(f'games/{G}/app/app.json',encoding='utf-8'));X=f'dist/ios-{G}/ios/App';P=X+'/App'
def aendern(f,*paare):
    s=open(f,encoding='utf-8').read()
    for a,b in paare:
        assert a in s,(f,a);s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
# Deutsch als Sprache, keine ausfuhrpflichtige Verschlüsselung, Kamera nur wo das Spiel eigene Bilder nutzt
extra='\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n'
if A.get('kamera'):extra+=f'\t<key>NSCameraUsageDescription</key>\n\t<string>{A["kamera"]}</string>\n'
aendern(P+'/Info.plist',('<string>en</string>','<string>de</string>'),('<string>armv7</string>','<string>arm64</string>'),('</dict>\n</plist>',extra+'</dict>\n</plist>'))
# Version, Datenschutzangabe für die Dateifunktion von Capacitor
open(P+'/PrivacyInfo.xcprivacy','w').write('''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>NSPrivacyTracking</key>
  <false/>
  <key>NSPrivacyTrackingDomains</key>
  <array/>
  <key>NSPrivacyCollectedDataTypes</key>
  <array/>
  <key>NSPrivacyAccessedAPITypes</key>
  <array>
    <dict>
      <key>NSPrivacyAccessedAPIType</key>
      <string>NSPrivacyAccessedAPICategoryFileTimestamp</string>
      <key>NSPrivacyAccessedAPITypeReasons</key>
      <array>
        <string>C617.1</string>
      </array>
    </dict>
  </array>
</dict>
</plist>
''')
pb=X+'/App.xcodeproj/project.pbxproj';s=open(pb,encoding='utf-8').read();neu=[]
for z in s.split('\n'):
    neu.append(z)
    if 'config.xml' in z:neu.append(z.replace('2FAD9763203C412B000D30F8','5A5A9763203C412B000D30F8').replace('2FAD9762203C412B000D30F8','5A5A9762203C412B000D30F8').replace('config.xml','PrivacyInfo.xcprivacy'))
s='\n'.join(neu);assert s.count('PrivacyInfo.xcprivacy')>=4
open(pb,'w',encoding='utf-8').write(s)
aendern(pb,('CURRENT_PROJECT_VERSION = 1;','CURRENT_PROJECT_VERSION = '+os.environ.get('GITHUB_RUN_NUMBER','1')+';'),('MARKETING_VERSION = 1.0;',f'MARKETING_VERSION = {A["version"]};'),('developmentRegion = en;','developmentRegion = de;'))
# Symbol und Startbild
voll,vg=laden(G,A,ART);voll.convert('RGB').resize((1024,1024),Image.LANCZOS).save(P+'/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
f=A['farbe'].lstrip('#');rgb=tuple(int(f[i:i+2],16) for i in(0,2,4));bild=Image.new('RGB',(2732,2732),rgb);vg=vg.resize((820,820),Image.LANCZOS);bild.paste(vg,(956,956),vg)
for n in('','-1','-2'):bild.save(P+f'/Assets.xcassets/Splash.imageset/splash-2732x2732{n}.png')
farbe=' '.join(f'{k}="{v/255:.4f}"' for k,v in zip(('red','green','blue'),rgb))
aendern(P+'/Base.lproj/LaunchScreen.storyboard',('<color key="backgroundColor" systemColor="systemBackgroundColor"/>',f'<color key="backgroundColor" {farbe} alpha="1" colorSpace="custom" customColorSpace="sRGB"/>'))
print('Xcode-Projekt angepasst:',A['name'],A['version'])
