/* Hintergrund „Mond am Ringplaneten“ */
pixakuHimmel({
  id: 'ringmond', name: 'Mond am Ringplaneten', stimmung: 'abend', farbe: ['#2a1540', '#c0603c'], motive: [],
  glsl: `vec3 szene(vec2 p, vec2 s, float t) { return vec3(.1, .15, .2) + .1 * wolke(p * 3. + t * .05); }`,
})
