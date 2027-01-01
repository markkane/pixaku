/* Hintergrund „Zugfahrt“ */
pixakuHimmel({
  id: 'zug', name: 'Zugfahrt', stimmung: 'reise', farbe: ['#8fb8d8', '#3f5f4a'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
