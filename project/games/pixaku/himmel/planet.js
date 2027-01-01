/* Hintergrund „Blauer Planet“ */
pixakuHimmel({
  id: 'planet', name: 'Blauer Planet', stimmung: 'sterne', farbe: ['#05070f', '#123050'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
