/* ================= Pixaku: Klang =================
   Klänge beim Setzen, das Pixaku-Thema im Fluss und die Musik. Platzhalter mit den bisherigen Tönen. */
const PixakuKlang = {
  /* Ein Block liegt richtig. flaeche: Felder, serie: wievielter richtiger Block ohne Fehler, abstand: Sekunden seit dem letzten */
  richtig({ flaeche, }) { sfx.ok(flaeche) },
  falsch() { sfx.bad() },
  offen() { sfx.tick() },
  weg() { sfx.pop() },
  sieg() { sfx.win() },
  /* ort: 'menue', 'spiel' oder null (still). stimmung wie in js/himmel.js, im Menü 'glas' */
  musik(ort, stimmung) {},
  zeilen: () => '',
  binden(s) {},
}
