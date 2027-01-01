/* Hintergrund „Endloses Meer“ */
pixakuHimmel({
  id: 'meer', name: 'Endloses Meer', stimmung: 'meer', farbe: ['#9fc8d8', '#1d5a78'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
