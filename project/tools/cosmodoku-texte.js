#!/usr/bin/env node
/* Texteditor für Cosmodoku: npm run texte, danach http://localhost:4747 im Browser.
   Zeigt alle Texte aus games/cosmodoku/i18n/de.json in drei Bereichen: Erzählung (in der Reihenfolge des Buchs, nach Kapitel und Auftrag),
   Rätsel (Regeln, Aussagen, Räume, Objekte) und Oberfläche. Gespeichert wird zurück in dieselbe Datei, sortiert und mit zwei Leerzeichen eingerückt,
   genau so, wie die App sie liest. Keine Abhängigkeiten außer Node; für "Buch" braucht es Python mit Playwright wie bei npm run buch.
   Die Oberfläche liegt in tools/cosmodoku-texte.html. Umgebungsvariablen: PORT ändert den Port, NO_OPEN=1 öffnet keinen Browser.

   Dauerhaft gespeichert wird dreierlei:
   - de.json selbst, atomar (erst in eine Nebendatei, dann umbenannt), damit ein Absturz beim Schreiben nichts zerstört;
   - vor jedem Speichern eine Sicherung des alten Stands in dist/texte-sicherung/ (die letzten 30);
   - der Lektoratsstand in texte-lektorat.json: welcher Text in welcher Fassung als geprüft abgehakt ist. Ändert sich ein Text später,
     gilt er von selbst wieder als offen. Die Datei gehört ins Repository, damit der Stand auf jedem Rechner derselbe ist. */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFile, spawn } = require('child_process')
const ROOT = path.join(__dirname, '..'), G = path.join(ROOT, 'games', 'cosmodoku'), DE = path.join(G, 'i18n', 'de.json')
const FONTS = path.join(G, 'book', 'fonts'), PDF = path.join(ROOT, 'dist', 'cosmodoku-buch.pdf')
const LEKTORAT = path.join(ROOT, 'texte-lektorat.json'), SICHERUNG = path.join(ROOT, 'dist', 'texte-sicherung')
const PORT = +process.env.PORT || 4747, PREFIX = 'cosmodoku.'

/* ---------- Dateien ---------- */
const readJson = (f, leer) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : leer
const writeAtomic = (f, text) => { const tmp = f + '.tmp-' + process.pid; fs.writeFileSync(tmp, text); fs.renameSync(tmp, f) }
const sorted = d => Object.fromEntries(Object.keys(d).sort().map(k => [k, d[k]]))
const readTexts = () => readJson(DE, {})
const stand = () => fs.statSync(DE).mtimeMs
function writeTexts(d) {
  fs.mkdirSync(SICHERUNG, { recursive: true })
  fs.copyFileSync(DE, path.join(SICHERUNG, 'de-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json'))
  const alt = fs.readdirSync(SICHERUNG).filter(f => f.startsWith('de-')).sort()
  for (const f of alt.slice(0, -30)) fs.unlinkSync(path.join(SICHERUNG, f))
  writeAtomic(DE, JSON.stringify(sorted(d), null, 2) + '\n')
}
/* Fingerabdruck eines Textes: so weiß der Lektoratsstand, ob der abgehakte Text noch derselbe ist */
const hash = s => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 10)
/* Schlüssel, deren Haken noch zum heutigen Text passt */
const geprueft = (d = readTexts(), L = readJson(LEKTORAT, {})) => Object.keys(L).filter(k => k in d && L[k] === hash(d[k]))

/* ---------- Gliederung aus dem Spiel ----------
   Reihenfolge der Orte und Aufträge, Crew, Sternbilder, dazu Kennzahlen jedes Auftrags.
   Wird bei jeder Anfrage frisch geladen, damit Änderungen an missions.js sofort sichtbar sind. */
const RULES = d => [d.decks && 'zwei Decks', d.two && 'Komplizen', (d.cap || 1) > 1 && 'volle Besatzung', d.fog && 'Eisnebel', d.shade && 'Funkschatten',
  d.liar && 'Lügner Stufe ' + d.liar, d.ask === 'luege' && 'Frage nach der Lüge', d.tracks && d.tracks.length && 'Spuren', d.garden && 'Garten',
  d.q && ({ obj: 'Frage nach einem Objekt', leer: 'Frage nach dem leeren Raum', zeuge: 'Frage nach dem Zeugen', zahl: 'Frage nach einer Anzahl' })[d.q.k]].filter(Boolean)
function outline() {
  for (const k of Object.keys(require.cache)) if (k.startsWith(G)) delete require.cache[k]
  const C = require(path.join(G, 'core.js')), { COSMODOKU_PLACES: P } = require(path.join(G, 'missions.js'))
  const mission = m => {
    const d = m.def, c = C.cosmodokuCheck(d)
    return { id: m.id, N: d.N, crew: d.crew.length, diff: d.diff || null, par: d.par || null, rules: RULES(d),
      /* Antwort je nach Frage: Personen, ein Raum (mit Namen) oder eine Zahl */
      answer: !c.unique || !c.answer ? [] : c.answer.k === 'person' ? c.answer.v : c.answer.k === 'room' ? [d.mods[c.answer.v]] : [String(c.answer.v)] }
  }
  return {
    places: P.map(p => ({ id: p.id, missions: p.missions.map(mission) })),
    crew: C.COSMODOKU_CREW.map(c => ({ id: c.id.toLowerCase(), col: c.col })),
    sky: C.COSMODOKU_SKY.map(s => s.id),
  }
}

/* ---------- HTTP ---------- */
const send = (res, code, type, body) => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(body) }
const json = (res, o, code = 200) => send(res, code, 'application/json; charset=utf-8', JSON.stringify(o))
const body = req => new Promise((ok, no) => {
  let s = ''
  req.on('data', c => { s += c; if (s.length > 4e6) { no(new Error('Anfrage zu groß')); req.destroy() } })
  req.on('end', () => { try { ok(JSON.parse(s || '{}')) } catch (e) { no(new Error('Anfrage ist kein gültiges JSON')) } })
})
const run = (cmd, args) => new Promise(ok => execFile(cmd, args, { cwd: ROOT, maxBuffer: 1 << 24 }, (err, out, er) => ok({ ok: !err, out: String(out) + String(er) })))
/* Nur die eigene Seite darf schreiben: richtiger Host (schützt vor DNS-Rebinding), keine fremde Herkunft, JSON als Inhalt.
   Ohne diese Prüfung könnte jede Webseite, die man nebenher offen hat, per einfachem POST in de.json schreiben. */
const HOSTS = new Set(['localhost:' + PORT, '127.0.0.1:' + PORT])
const eigen = req => HOSTS.has(req.headers.host) && (!req.headers.origin || HOSTS.has(req.headers.origin.replace(/^https?:\/\//, '')))
const schreibErlaubt = req => eigen(req) && /^application\/json\b/.test(req.headers['content-type'] || '')
/* Tests und Buch laufen nie doppelt, auch nicht aus zwei Fenstern */
const busy = new Set()
const einzeln = async (name, res, fn) => {
  if (busy.has(name)) return json(res, { ok: false, busy: true }, 409)
  busy.add(name); try { return await fn() } finally { busy.delete(name) }
}

const routes = {
  'GET /': (req, res) => send(res, 200, 'text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'cosmodoku-texte.html'))),
  'GET /art.js': (req, res) => send(res, 200, 'text/javascript; charset=utf-8', fs.readFileSync(path.join(G, 'js', 'art.js'))),
  'GET /api/daten': (req, res) => { const d = readTexts(); json(res, { texts: d, outline: outline(), stand: stand(), geprueft: geprueft(d) }) },
  'GET /api/stand': (req, res) => json(res, { stand: stand() }),
  /* Speichern: jede Änderung bringt den alten Wert mit. Hat jemand die Datei inzwischen anders geändert, bleibt dieser Schlüssel liegen
     und kommt mit dem neuen Wert aus der Datei zurück, damit die Oberfläche beide Fassungen zeigen kann. */
  'POST /api/speichern': async (req, res) => {
    const { changes } = await body(req), d = readTexts(), saved = [], conflicts = {}
    for (const [k, c] of Object.entries(changes || {})) {
      if (!c || typeof c.to !== 'string' || !k.startsWith(PREFIX) || !(k in d)) continue
      if (d[k] !== c.from) { conflicts[k] = d[k]; continue }
      d[k] = c.to; saved.push(k)
    }
    if (saved.length) writeTexts(d)
    json(res, { saved, conflicts, stand: stand(), geprueft: geprueft(d) })
  },
  /* Lektorat: { schlüssel: true } hakt den aktuellen Text ab, { schlüssel: false } nimmt den Haken weg */
  'POST /api/lektorat': async (req, res) => {
    const { marks } = await body(req), d = readTexts(), L = readJson(LEKTORAT, {})
    for (const [k, on] of Object.entries(marks || {})) {
      if (!(k in d)) continue
      if (on) L[k] = hash(d[k]); else delete L[k]
    }
    writeAtomic(LEKTORAT, JSON.stringify(sorted(L), null, 1) + '\n')
    json(res, { geprueft: geprueft(d, L) })
  },
  'POST /api/pruefen': (req, res) => einzeln('pruefen', res, async () => {
    const r = await run(process.execPath, ['--test', 'tests/unit/cosmodoku-texts.test.js', 'tests/unit/cosmodoku-campaign.test.js'])
    const fails = [...r.out.matchAll(/^not ok \d+ - (.+)$/gm)].map(m => m[1]), errs = [...r.out.matchAll(/^\s+error: '?(.+?)'?$/gm)].map(m => m[1])
    json(res, { ok: r.ok, pass: +(r.out.match(/^# pass (\d+)/m) || [0, 0])[1], fails, errs: errs.slice(0, 8) })
  }),
  'POST /api/buch': (req, res) => einzeln('buch', res, async () => {
    let r = await run('python3', ['tools/build.py'])
    if (r.ok) r = await run('python3', ['tools/cosmodoku-book.py', PDF])
    json(res, { ok: r.ok && fs.existsSync(PDF), out: r.out.slice(-1500) })
  }),
  'GET /buch.pdf': (req, res) => fs.existsSync(PDF) ? send(res, 200, 'application/pdf', fs.readFileSync(PDF)) : send(res, 404, 'text/plain', 'Noch kein Buch gesetzt'),
}

const server = http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname
  try {
    if (!eigen(req)) return send(res, 403, 'text/plain', 'Nur über http://localhost:' + PORT)
    if (req.method === 'GET' && p.startsWith('/fonts/')) {
      const f = path.basename(p)
      if (!/^[\w-]+\.woff2$/.test(f) || !fs.existsSync(path.join(FONTS, f))) return send(res, 404, 'text/plain', 'fehlt')
      return send(res, 200, 'font/woff2', fs.readFileSync(path.join(FONTS, f)))
    }
    const r = routes[req.method + ' ' + p]
    if (!r) return send(res, 404, 'text/plain', 'nicht gefunden')
    if (req.method === 'POST' && !schreibErlaubt(req)) return json(res, { error: 'Nur die Seite des Editors darf schreiben' }, 403)
    await r(req, res)
  } catch (e) { if (!res.headersSent) json(res, { error: String(e && e.message || e) }, 500) }
})

module.exports = { hash, geprueft, writeAtomic }
if (require.main === module) server.listen(PORT, '127.0.0.1', () => {
  const u = 'http://localhost:' + PORT
  console.log('Cosmodoku-Texte: ' + u + '  (beenden mit Strg+C)')
  if (process.env.NO_OPEN) return
  const opener = process.platform === 'darwin' ? ['open', [u]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', u]] : ['xdg-open', [u]]
  try { spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }).on('error', () => {}).unref() } catch (e) {}
})
