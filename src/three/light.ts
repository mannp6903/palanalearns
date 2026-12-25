// The light on the models of the lessons (scripts/models/lesson.py): their colours carry no light, so the sun stays where it is while they turn.
import { Vector3 } from 'three';
export const LIT_V = `
attribute vec4 color; varying vec4 tint; varying vec3 n, w;
void main() { tint = color; n = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
/** Sun, sky and grass light, a soft edge, and for shining things a little mirror of sky and sun. The same tone as the village (kit.py). */
export const LIGHT = `
varying vec4 tint; varying vec3 n, w; uniform vec3 sun, sunlight;
vec3 tone(vec3 c) { c = max(c, 0.) * .92; c = clamp(c * (1. + c * .16) / (1. + c * .62), 0., 1.); return pow(c, vec3(.4545)); }
vec3 lit(out float edge) {
  vec3 N = normalize(gl_FrontFacing ? n : -n), E = normalize(cameraPosition - w), base = pow(tint.rgb, vec3(2.2)), R = reflect(-E, N);
  float day = clamp(sun.y * 4., .25, 1.), facing = max(dot(N, E), 0.); edge = 1. - facing;
  vec3 light = sunlight * max((dot(N, sun) + .22) / 1.22, 0.) + mix(vec3(.50, .52, .38), vec3(.80, .98, 1.22), N.y * .5 + .5) * day;
  vec3 mirror = mix(vec3(.34, .40, .26), vec3(.85, 1., 1.15), smoothstep(-.15, .4, R.y)) * day + sunlight * pow(max(dot(R, sun), 0.), 42.) * 1.6;
  float shine = tint.a, metal = smoothstep(.8, .88, shine);
  if (tint.a > .97) return base * 1.35 * (1. - .25 * edge);
  vec3 c = mix(base * light, base * mirror * 2.1 + base * light * .25, metal * .8);
  return mix(c, mirror, shine * (.07 + .5 * pow(edge, 4.)) * (1. - metal * .6));
}`;
export const LIT_F = `${LIGHT} void main() { float e; vec3 c = lit(e); gl_FragColor = vec4(tone(c), 1.); }`;
/** The same sun as in the village (scripts/models/kit.py), and how bright it is. */
export const SUN = new Vector3(-0.72, 0.8, 0.5).normalize(), SUNLIGHT = new Vector3(2.75, 2.45, 1.95);
