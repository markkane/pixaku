/* Hintergrund „Herbstnebel“ */
pixakuHimmel({
  id: 'herbst', name: 'Herbstnebel', stimmung: 'nebel', farbe: ['#b9b2a6', '#6b5444'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
