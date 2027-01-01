/* Hintergrund „Polarlicht“ */
pixakuHimmel({
  id: 'polar', name: 'Polarlicht', stimmung: 'polar', farbe: ['#06142a', '#12384a'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
