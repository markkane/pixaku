/* Die kleine Ares für die Karte, Bug nach rechts */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
export const groesse = [220, 80]
export default ({ ebene }) => {
  ebene('static', 100, '', Z.G('translate(126 40) scale(.41)', Z.schein(-240, 0, 200, '#ff9a4c', .7, 70), D.ares({ hell: '#fff3da', mittel: '#e6cdb4', dunkel: '#98809c', kern: '#3d2f60', saum: '#ffffff', wider: '#6fb8e8' }), D.aresGlut(), D.aresStrahl(104, 58)))
}
