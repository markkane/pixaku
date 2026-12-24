/* Zeichnet alle Szenen und schreibt sie als JSON nach stdout: {name:{w,h,layers:[[Art,Tiefe,Wert,SVG-Inhalt]]}}.
   Aufruf: node bauen.mjs [name,name] */
import { readdirSync } from 'node:fs'
import { neueEbene, holeDefs } from './pinsel.mjs'
import { kurzSvg } from './kurz.mjs'

const ordner = new URL('./szenen/', import.meta.url), wahl = process.argv[2] && process.argv[2].split(','), aus = {}
for (const f of readdirSync(ordner).filter(f => f.endsWith('.mjs')).sort()) {
  const name = f.slice(0, -4)
  if (wahl && !wahl.includes(name)) continue
  const { default: zeichne, groesse = [1200, 800] } = await import(new URL(f, ordner))
  const layers = []
  let nr = 0
  neueEbene(name + '0-')
  zeichne({
    ebene: (art, tiefe, wert, ...inhalt) => {
      const svg = inhalt.length ? kurzSvg(holeDefs() + inhalt.flat(9).join('')) : '', davor = layers.at(-1)
      /* Ruhende Nachbarn gleicher Tiefe werden eine Ebene, das spart der App Speicher und Zeichenarbeit */
      if (art === 'static' && davor && davor[0] === 'static' && davor[1] === tiefe) davor[3] += svg
      else layers.push([art, tiefe, String(wert), svg])
      neueEbene(name + ++nr + '-')
    },
  })
  aus[name] = { w: groesse[0], h: groesse[1], layers }
}
process.stdout.write(JSON.stringify(aus))
