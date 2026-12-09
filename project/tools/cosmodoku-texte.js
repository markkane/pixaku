#!/usr/bin/env node
/* Texteditor für Cosmodoku: npm run texte, danach http://localhost:4747 im Browser.
   Zeigt alle Texte aus games/cosmodoku/i18n/de.json in drei Bereichen: Erzählung (in der Reihenfolge des Buchs, nach Kapitel und Auftrag),
   Rätsel (Regeln, Aussagen, Räume, Objekte) und Oberfläche. Gespeichert wird zurück in dieselbe Datei, sortiert und mit zwei Leerzeichen eingerückt,
   genau so, wie die App sie liest. Keine Abhängigkeiten außer Node; für "Buch erzeugen" braucht es Python mit Playwright wie bei npm run buch.
   Die Oberfläche liegt in tools/cosmodoku-texte.html. Umgebungsvariable PORT ändert den Port. */
const http = require('http'), fs = require('fs'), path = require('path'), { execFile, spawn } = require('child_process')
const ROOT = path.join(__dirname, '..'), G = path.join(ROOT, 'games', 'cosmodoku'), DE = path.join(G, 'i18n', 'de.json')
const FONTS = path.join(G, 'book', 'fonts'), PDF = path.join(ROOT, 'dist', 'cosmodoku-buch.pdf')
const PORT = +process.env.PORT || 4747

const readTexts = () => JSON.parse(fs.readFileSync(DE, 'utf8'))
const writeTexts = d => {
  const out = {}
  for (const k of Object.keys(d).sort()) out[k] = d[k]
  fs.writeFileSync(DE, JSON.stringify(out, null, 2) + '\n')
}

/* Gliederung aus dem Spiel: Reihenfolge der Orte und Aufträge, Crew, Sternbilder, dazu Kennzahlen jedes Auftrags.
   Wird bei jeder Anfrage frisch geladen, damit Änderungen an missions.js sofort sichtbar sind. */
function outline() {
  for (const k of Object.keys(require.cache)) if (k.startsWith(G)) delete require.cache[k]
  const C = require(path.join(G, 'core.js')), { COSMODOKU_PLACES: P } = require(path.join(G, 'missions.js'))
  const mission = m => {
    const d = m.def, c = C.cosmodokuCheck(d)
    return {
      id: m.id, N: d.N, crew: d.crew.length, diff: d.diff || null, par: d.par || null,
      rules: [d.decks && 'zwei Decks', d.two && 'Komplizen', (d.cap || 1) > 1 && 'volle Besatzung', d.fog && 'Eisnebel', d.shade && 'Funkschatten',
        d.liar && 'Lügner Stufe ' + d.liar, d.ask === 'luege' && 'Frage nach der Lüge', d.tracks && d.tracks.length && 'Spuren', d.garden && 'Garten'].filter(Boolean),
      answer: c.unique ? (c.culprits || [c.culprit]).filter(Boolean) : [],
    }
  }
  return {
    places: P.map(p => ({ id: p.id, missions: p.missions.map(mission) })),
    crew: C.COSMODOKU_CREW.map(c => ({ id: c.id.toLowerCase(), col: c.col })),
    sky: C.COSMODOKU_SKY.map(s => s.id),
  }
}

const send = (res, code, type, body) => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body) }
const json = (res, o, code = 200) => send(res, code, 'application/json; charset=utf-8', JSON.stringify(o))
const body = req => new Promise((ok, no) => { let s = ''; req.on('data', c => s += c); req.on('end', () => { try { ok(JSON.parse(s || '{}')) } catch (e) { no(e) } }) })
const run = (cmd, args) => new Promise(ok => execFile(cmd, args, { cwd: ROOT, maxBuffer: 1 << 24 }, (err, out, er) => ok({ ok: !err, out: String(out) + String(er) })))

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname
  try {
    if (p === '/') return send(res, 200, 'text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'cosmodoku-texte.html')))
    if (p.startsWith('/fonts/')) {
      const f = path.basename(p)
      if (!/^[\w-]+\.woff2$/.test(f) || !fs.existsSync(path.join(FONTS, f))) return send(res, 404, 'text/plain', 'fehlt')
      return send(res, 200, 'font/woff2', fs.readFileSync(path.join(FONTS, f)))
    }
    if (p === '/art.js') return send(res, 200, 'text/javascript; charset=utf-8', fs.readFileSync(path.join(G, 'js', 'art.js')))
    if (p === '/api/daten') return json(res, { texts: readTexts(), outline: outline(), stand: fs.statSync(DE).mtimeMs })
    if (p === '/api/stand') return json(res, { stand: fs.statSync(DE).mtimeMs })
    /* Speichern: jede Änderung bringt den alten Wert mit. Hat jemand die Datei inzwischen anders geändert, bleibt dieser Schlüssel liegen. */
    if (p === '/api/speichern' && req.method === 'POST') {
      const { changes } = await body(req), d = readTexts(), saved = [], conflicts = []
      for (const [k, { from, to }] of Object.entries(changes || {})) {
        if (typeof to !== 'string' || !k.startsWith('cosmodoku.')) continue
        if (d[k] !== from) { conflicts.push(k); continue }
        d[k] = to; saved.push(k)
      }
      if (saved.length) writeTexts(d)
      return json(res, { saved, conflicts, stand: fs.statSync(DE).mtimeMs })
    }
    if (p === '/api/pruefen' && req.method === 'POST') {
      const r = await run(process.execPath, ['--test', 'tests/unit/cosmodoku-texts.test.js', 'tests/unit/cosmodoku-campaign.test.js'])
      const fails = [...r.out.matchAll(/^not ok \d+ - (.+)$/gm)].map(m => m[1]), errs = [...r.out.matchAll(/^\s+error: '?(.+?)'?$/gm)].map(m => m[1])
      return json(res, { ok: r.ok, pass: +(r.out.match(/^# pass (\d+)/m) || [0, 0])[1], fails, errs: errs.slice(0, 8) })
    }
    if (p === '/api/buch' && req.method === 'POST') {
      let r = await run('python3', ['tools/build.py'])
      if (r.ok) r = await run('python3', ['tools/cosmodoku-book.py', PDF])
      return json(res, { ok: r.ok && fs.existsSync(PDF), out: r.out.slice(-1500) })
    }
    if (p === '/buch.pdf' && fs.existsSync(PDF)) return send(res, 200, 'application/pdf', fs.readFileSync(PDF))
    send(res, 404, 'text/plain', 'nicht gefunden')
  } catch (e) { json(res, { error: String(e && e.stack || e) }, 500) }
})

server.listen(PORT, '127.0.0.1', () => {
  const u = 'http://localhost:' + PORT
  console.log('Cosmodoku-Texte: ' + u + '  (beenden mit Strg+C)')
  if (process.env.NO_OPEN) return
  const opener = process.platform === 'darwin' ? ['open', [u]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', u]] : ['xdg-open', [u]]
  try { spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }).on('error', () => {}).unref() } catch (e) {}
})
