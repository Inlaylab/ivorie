// One fragment shader per drawing. Each `draw` gets the point and the size in CSS pixels, origin bottom left, and
// returns a color with its alpha already multiplied in. `u_tone` and `u_tone2` are the theme's two lights.

export type IvBackgroundVariant = 'water' | 'curves' | 'halftone' | 'dots' | 'pixels' | 'tiles' | 'horizon' | 'points'

const HEAD = `
uniform float u_time;
uniform vec2 u_pointer;
vec2 hash(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}
vec4 ink(vec3 color, float alpha) {
  float a = clamp(alpha, 0.0, 1.0);
  return vec4(color * a, a);
}
`

const MAIN = `
void main() {
  gl_FragColor = draw(gl_FragCoord.xy / u_scale, u_size / u_scale);
}
`

/**
 * Light on the floor of moving water. Waves bend the rays; where neighbours cross, light gathers into thin lines.
 * `bend` is how far a ray moves, `turn` how that changes in x, in y and across.
 */
const WATER = `
vec4 draw(vec2 p, vec2 s) {
  vec2 q = p / 25.0 + u_pointer * 1.4;
  vec2 bend = vec2(0.0);
  vec3 turn;
  for (int pass = 0; pass < 2; pass++) {
    vec2 at = q - bend;
    bend = vec2(0.0);
    turn = vec3(0.0);
    for (float i = 0.0; i < 11.0; i++) {
      float a = i * 2.4, k = 0.62 + 0.17 * i;
      vec2 d = vec2(cos(a), sin(a)) * k;
      float phase = dot(d, at) + u_time * (0.34 + 0.05 * i) + i * i;
      float h = 0.45 / (k * k);
      bend += d * h * cos(phase);
      turn -= vec3(d.x * d.x, d.y * d.y, d.x * d.y) * h * sin(phase);
    }
  }
  float area = abs((1.0 + turn.x) * (1.0 + turn.y) - turn.z * turn.z);
  float light = clamp(0.2 / (area + 0.12) - 0.12, 0.0, 1.0);
  float mood = 0.5 + 0.5 * sin(q.x * 0.12 + q.y * 0.09 + u_time * 0.12);
  vec3 wash = mix(u_tone, u_tone2, mood * mood * 0.7);
  return ink(mix(wash, vec3(1.0), 0.88 * smoothstep(0.05, 0.8, light)), 0.24 + 0.16 * (1.0 - smoothstep(0.0, 0.9, area)) + 0.42 * light);
}`

/** Quarter circles on a square net, turned at random, so the lines join into loops. A slow wave lights them. */
const CURVES = `
vec4 draw(vec2 p, vec2 s) {
  vec2 q = p / 56.0, f = fract(q);
  if (hash(floor(q)).x > 0.5) f.x = 1.0 - f.x;
  float d = min(abs(length(f) - 0.5), abs(length(1.0 - f) - 0.5)) * 56.0;
  float wave = 0.5 + 0.5 * sin(dot(p, vec2(0.007, 0.011)) - u_time * 0.5 + u_pointer.x * 2.0);
  float lit = wave * wave * wave;
  float line = 1.0 - smoothstep(0.5, 1.4, d);
  float glow = exp(-d * d / 40.0) * 0.16 * lit;
  return ink(mix(u_tone2, u_tone, lit), line * (0.34 + 0.6 * lit) + glow);
}`

/** A printed dot screen. Rings run outward and change the size of the dots. */
const HALFTONE = `
vec4 draw(vec2 p, vec2 s) {
  vec2 cell = floor(p / 9.0), c = (cell + 0.5) * 9.0;
  vec2 to = c - s * (0.5 + 0.12 * u_pointer);
  float bend = 9.0 * sin(atan(to.y, to.x) * 2.0 + u_time * 0.15);
  float ring = 0.5 + 0.5 * sin((length(to) + bend) * 0.032 - u_time * 0.6);
  float r = 3.3 * ring * ring;
  float a = (1.0 - smoothstep(r - 0.6, r + 0.6, length(p - c))) * step(0.45, r);
  return ink(mix(u_tone2, u_tone, ring), a * (0.25 + 0.55 * ring));
}`

/** A quiet dot net. Soft lights wander over it, and one follows the pointer. */
const DOTS = `
vec4 draw(vec2 p, vec2 s) {
  vec2 c = (floor(p / 24.0) + 0.5) * 24.0;
  float glow = 0.0, warm = 0.0;
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 at = s * (0.5 + 0.46 * vec2(sin(u_time * (0.11 + 0.03 * n) + n * 2.1), cos(u_time * (0.09 + 0.04 * n) + n * 3.7)));
    if (i == 3) at = s * (0.5 + u_pointer);
    float g = exp(-dot(c - at, c - at) / (4200.0 + 5200.0 * mod(n, 2.0)));
    glow += g;
    warm += g * mod(n, 2.0);
  }
  float g = min(glow, 1.0), d = length(p - c);
  float dot_ = 1.0 - smoothstep(0.6 + 1.5 * g, 1.5 + 1.5 * g, d), halo = g * 0.2 * (1.0 - smoothstep(0.0, 9.0, d));
  return ink(mix(u_tone, u_tone2, warm / max(glow, 0.001)), dot_ * (0.3 + 0.7 * g) + halo);
}`

/** Small squares that come and go, denser in drifting patches. */
const PIXELS = `
vec4 draw(vec2 p, vec2 s) {
  vec2 cell = floor(p / 10.0), f = abs(fract(p / 10.0) - 0.5) * 10.0;
  vec2 h = hash(cell);
  float patch_ = 0.5 + 0.25 * sin(cell.x * 0.11 + u_time * 0.2) + 0.25 * sin(cell.y * 0.13 - cell.x * 0.05 - u_time * 0.15 + u_pointer.y * 2.0);
  float on = smoothstep(1.02 - 0.42 * patch_, 1.06 - 0.3 * patch_, h.x + 0.08);
  float twinkle = 0.5 + 0.5 * sin(u_time * (0.5 + h.y * 1.4) + h.y * 50.0);
  float square = step(max(f.x, f.y), 2.1);
  return ink(mix(u_tone, u_tone2, step(0.7, fract(h.y * 7.0))), square * on * (0.12 + 0.75 * twinkle * twinkle));
}`

/** An isometric floor. A few tiles rise into blocks and sink again. Drawn back to front: a raised block covers what is behind it. */
const TILES = `
const vec2 TILE = vec2(56.0, 32.0);
float lift(vec2 cell) {
  vec2 h = hash(cell);
  return step(0.9, h.x) * smoothstep(0.1, 0.75, sin(u_time * (0.25 + 0.3 * h.y) + h.y * 40.0));
}
vec4 draw(vec2 p, vec2 s) {
  p += u_pointer * 8.0;
  vec2 q = vec2(p.x / TILE.x + p.y / TILE.y, p.y / TILE.y - p.x / TILE.x);
  vec2 base = floor(q);
  vec2 edge = 0.5 - abs(fract(q) - 0.5);
  float line = 1.0 - smoothstep(0.4, 1.3, min(edge.x, edge.y) * 27.8);
  vec4 color = ink(u_tone, 0.2 * line);
  for (int i = 0; i < 4; i++) {
    vec2 cell = base - vec2(i == 1 || i == 3 ? 1.0 : 0.0, i >= 2 ? 1.0 : 0.0);
    float up = lift(cell);
    if (up <= 0.0) continue;
    float high = 20.0 * up;
    vec2 d = p - vec2((cell.x - cell.y) * 0.5 * TILE.x, (cell.x + cell.y + 1.0) * 0.5 * TILE.y);
    float x = abs(d.x) / (TILE.x * 0.5), low = -(1.0 - x) * TILE.y * 0.5;
    if (x >= 1.0) continue;
    vec3 tone = mix(u_tone, u_tone2, step(0.5, hash(cell + 3.1).y));
    float top = step(x + abs(d.y - high) / (TILE.y * 0.5), 1.0);
    float side = step(low, d.y) * step(d.y, high + low);
    vec3 face = top > 0.0 ? mix(tone, vec3(1.0), 0.3) : tone * (d.x < 0.0 ? 0.86 : 0.68);
    if (top + side > 0.0) color = mix(color, ink(face, 1.0), 0.15 + 0.85 * up);
  }
  return color;
}`

/** A floor that runs to the horizon under a band of light. */
const HORIZON = `
vec4 draw(vec2 p, vec2 s) {
  float sky = s.y * 0.44, y = sky - p.y;
  float band = exp(-abs(y) / (s.y * 0.09));
  vec4 color = ink(u_tone2, 0.34 * band + 0.5 * exp(-abs(y) / 1.5));
  if (y <= 0.5) return color;
  float n = sky / 64.0, deep = 3.4 * sky / y;
  float across = abs(fract((p.x - s.x * (0.5 - 0.04 * u_pointer.x)) / y * n - 0.5) - 0.5) * y / n;
  float along = abs(fract(deep + u_time * 0.25 - 0.5) - 0.5) * y / deep;
  float line = max(1.0 - smoothstep(0.4, 1.3, across), 1.0 - smoothstep(0.4, 1.3, along));
  float fade = smoothstep(0.02, 0.4, y / sky);
  vec4 grid = ink(mix(u_tone2, u_tone, fade), line * fade * 0.75);
  return grid + color * (1.0 - grid.a);
}`

/** Three layers of points at their own depth. Nearer layers are larger and drift faster. */
const POINTS = `
vec4 draw(vec2 p, vec2 s) {
  vec4 color = vec4(0.0);
  for (int layer = 0; layer < 3; layer++) {
    float depth = float(layer) + 1.0, size = 84.0 - depth * 16.0;
    vec2 q = p + vec2(u_time * 3.0, u_time * 2.0) * depth + u_pointer * 10.0 * depth;
    vec2 cell = floor(q / size), h = hash(cell + depth * 17.0);
    float d = length(q - (cell + 0.2 + 0.6 * h) * size);
    float a = (1.0 - smoothstep(0.0, 1.0 + 0.7 * depth, d)) * (0.3 + 0.22 * depth) * step(0.3, h.y);
    color += ink(mix(u_tone, u_tone2, step(0.75, h.x)), a);
  }
  return min(color, 1.0);
}`

const BODY: Record<IvBackgroundVariant, string> = {
  water: WATER,
  curves: CURVES,
  halftone: HALFTONE,
  dots: DOTS,
  pixels: PIXELS,
  tiles: TILES,
  horizon: HORIZON,
  points: POINTS,
}

export const backgroundShader = (variant: IvBackgroundVariant): string => HEAD + BODY[variant] + MAIN
