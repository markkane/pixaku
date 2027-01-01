/* Hintergrund „Sternennebel“ */
pixakuHimmel({
  id: 'nebel', name: 'Sternennebel', stimmung: 'sterne', farbe: ['#0b1030', '#1b1038'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
