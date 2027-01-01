/* Hintergrund „Über den Wolken“ */
pixakuHimmel({
  id: 'wolken', name: 'Über den Wolken', stimmung: 'himmel', farbe: ['#5a9fd8', '#cfe6f2'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
