#!/usr/bin/env python3
"""Schreibt die Capacitor-Konfiguration einer App: konfig.py <kennung> <test|store> <ordner>. Gilt für Android und iOS."""
import json,os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));G,ART,ZIEL=sys.argv[1:4]
A=json.load(open(f'{ROOT}/games/{G}/app/app.json',encoding='utf-8'));test=ART=='test'
json.dump({'appId':A['appId']+('.test' if test else ''),'appName':A['name']+(' Test' if test else ''),'webDir':'../app-'+G,'backgroundColor':A['farbe'],
    'loggingBehavior':'production' if test else 'none','webContentsDebuggingEnabled':test,
    'plugins':{'SystemBars':{'insetsHandling':'native','initialViewportFitValueHint':'cover','style':'DARK'}}},open(ZIEL+'/capacitor.config.json','w'),ensure_ascii=False,indent=2)
