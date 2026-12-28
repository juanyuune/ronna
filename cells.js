// The 3D scene on the home page: cytotoxic T cells around a cancer cell. WebGL 2, no libraries, nothing downloaded.
// Every length is in micrometres. Shapes are grown by code from a fixed seed, so each visit shows the same cells.
const FOV = 0.62; // full height, in radians
const EYE = 46; // µm from the lens to the middle of the cancer cell
const CANCER = 8.4; // radius
const TCELL = 3.5; // radius, without its microvilli
const MAX_CELLS = 18;

/* ---------- small maths ---------- */
const V = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function seeded(n) {
  return () => {
    n = (n + 0x9e3779b9) | 0;
    let t = n ^ (n >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}
/** A turn by `angle` about `axis`, as three columns. */
function turn(axis, angle) {
  const [x, y, z] = V.unit(axis);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const k = 1 - c;
  return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k];
}
const times = (a, b) => [0, 3, 6].flatMap((j) => [0, 1, 2].map((i) => a[i] * b[j] + a[i + 3] * b[j + 1] + a[i + 6] * b[j + 2]));

/* ---------- growing the cells ---------- */
const corner = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
};
function noise(x, y, z) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const [u, v, w] = [f(x - i), f(y - j), f(z - k)];
  const l = (a, b, t) => a + (b - a) * t;
  const row = (b, c) => l(corner(i, j + b, k + c), corner(i + 1, j + b, k + c), u);
  return l(l(row(0, 0), row(1, 0), v), l(row(0, 1), row(1, 1), v), w);
}
const layered = (p, f, at) => noise(p[0] * f + at, p[1] * f, p[2] * f) * 0.62 + noise(p[0] * f * 2.1, p[1] * f * 2.1 + at, p[2] * f * 2.1) * 0.38;

/**
 * One cell: a body whose radius is `reach(direction)`, covered with fine projections.
 * Returns interleaved floats: place, normal, open sky (0 in the folds, 1 on top).
 */
function grow({ seed, grid, reach, hairs }) {
  const place = [], normal = [], open = [], index = [], seen = new Map();
  const point = (d) => {
    const key = d.map((v) => Math.round(v * 4096)).join();
    let at = seen.get(key);
    if (at === undefined) {
      at = place.length / 3;
      seen.set(key, at);
      const { r, sky } = reach(d);
      place.push(d[0] * r, d[1] * r, d[2] * r);
      normal.push(0, 0, 0);
      open.push(sky);
    }
    return at;
  };
  for (let side = 0; side < 6; side++) {
    const axis = side >> 1, sign = side & 1 ? 1 : -1;
    const at = (a, b) => {
      // tan() evens out the squares of the cube once they are on the sphere.
      const [s, t] = [Math.tan(((a / grid) * 2 - 1) * Math.PI * 0.25), Math.tan(((b / grid) * 2 - 1) * Math.PI * 0.25)];
      const d = [0, 0, 0];
      d[axis] = sign;
      d[(axis + 1) % 3] = s * sign;
      d[(axis + 2) % 3] = t;
      return point(V.unit(d));
    };
    for (let a = 0; a < grid; a++)
      for (let b = 0; b < grid; b++) {
        const q = [at(a, b), at(a + 1, b), at(a + 1, b + 1), at(a, b + 1)];
        index.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
  }
  const get = (i) => [place[i * 3], place[i * 3 + 1], place[i * 3 + 2]];
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [get(index[i]), get(index[i + 1]), get(index[i + 2])];
    const n = V.cross(V.add(b, a, -1), V.add(c, a, -1));
    for (const v of [index[i], index[i + 1], index[i + 2]]) for (let k = 0; k < 3; k++) normal[v * 3 + k] += n[k];
  }
  for (let i = 0; i < normal.length; i += 3) [normal[i], normal[i + 1], normal[i + 2]] = V.unit([normal[i], normal[i + 1], normal[i + 2]]);

  const random = seeded(seed);
  const SIDES = 5;
  for (const { count, length, width, lean, curl } of hairs) {
    for (let i = 0; i < count; i++) {
      // Even spiral over the ball, then shaken.
      const y = 1 - ((i + 0.5) / count) * 2, ring = Math.sqrt(1 - y * y), a = i * 2.39996 + random() * 0.9;
      const out = V.unit([ring * Math.cos(a) + (random() - 0.5) * 0.07, y + (random() - 0.5) * 0.07, ring * Math.sin(a) + (random() - 0.5) * 0.07]);
      const long = length[0] + (length[1] - length[0]) * random() ** 1.6;
      const wide = width * (0.8 + random() * 0.45);
      const comb = V.unit([layered(out, 1.9, seed), layered(out, 1.9, seed + 31), layered(out, 1.9, seed + 67)]);
      const steps = long > 1.6 ? 7 : 4;
      let at = V.add([0, 0, 0], out, reach(out).r - wide * 0.7);
      let way = V.unit(V.add(out, comb, lean * (0.4 + random())));
      let last = -1;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const side = V.unit(V.cross(way, Math.abs(way[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
        const up = V.cross(way, side);
        const r = s === steps ? 0 : wide * (1.25 - 0.45 * t) * (t > 0.8 ? 0.8 : 1);
        const first = place.length / 3;
        for (let k = 0; k < (r ? SIDES : 1); k++) {
          const q = (k / SIDES) * Math.PI * 2;
          const n = r ? V.add(V.add([0, 0, 0], side, Math.cos(q)), up, Math.sin(q)) : way;
          place.push(...V.add(at, n, r));
          normal.push(...V.unit(V.add(n, way, t * 0.5)));
          open.push(0.3 + 0.7 * Math.min(1, t * 1.25));
        }
        if (last >= 0)
          for (let k = 0; k < SIDES; k++) {
            const [a0, a1] = [last + k, last + ((k + 1) % SIDES)];
            if (r) index.push(a0, a1, first + ((k + 1) % SIDES), a0, first + ((k + 1) % SIDES), first + k);
            else index.push(a0, a1, first);
          }
        last = first;
        at = V.add(at, way, long / steps);
        way = V.unit(V.add(way, comb, (curl * (random() + 0.3)) / steps));
      }
    }
  }
  const data = new Float32Array(open.length * 7);
  for (let i = 0; i < open.length; i++) data.set([place[i * 3], place[i * 3 + 1], place[i * 3 + 2], normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2], open[i]], i * 7);
  return { data, index: new Uint32Array(index) };
}

function tCell(seed) {
  const tail = V.unit([Math.sin(seed), 0.4, Math.cos(seed * 2)]);
  return grow({
    seed,
    grid: 34,
    reach: (d) => {
      const lump = layered(d, 1.7, seed), fold = layered(d, 5.5, seed);
      return { r: TCELL * (1 + 0.09 * V.dot(d, tail) + 0.07 * lump + 0.03 * fold), sky: 0.34 + 0.22 * clamp(fold + 0.4) };
    },
    hairs: [
      { count: 1150, length: [0.35, 0.95], width: 0.125, lean: 0.55, curl: 0.9 },
      { count: 26, length: [1.2, 2.3], width: 0.11, lean: 0.5, curl: 1.1 },
    ],
  });
}

function cancerCell(seed) {
  const random = seeded(seed);
  const blebs = Array.from({ length: 20 }, () => ({
    d: V.unit([random() - 0.5, random() - 0.5, random() - 0.5]),
    w: 0.07 + random() * 0.1,
  }));
  return grow({
    seed,
    grid: 72,
    reach: (d) => {
      const warp = V.add(d, [layered(d, 2.2, 5), layered(d, 2.2, 9), layered(d, 2.2, 13)], 0.35);
      const ridge = (1 - Math.min(1, Math.abs(layered(warp, 3.1, seed)) * 3.2)) ** 2; // folded sheets of membrane
      let bump = 0;
      for (const b of blebs) {
        const far = Math.acos(clamp(V.dot(d, b.d), -1, 1)) / b.w;
        if (far < 1) bump = Math.max(bump, Math.sqrt(1 - far * far) * b.w * 0.75);
      }
      return { r: CANCER * (1 + 0.1 * layered(d, 1.3, seed) + 0.07 * ridge + bump), sky: clamp(0.3 + 0.42 * ridge + bump * 6) };
    },
    hairs: [
      { count: 5200, length: [0.35, 1.25], width: 0.125, lean: 0.75, curl: 1.1 },
      { count: 85, length: [1.8, 4.6], width: 0.12, lean: 0.7, curl: 1.3 },
    ],
  });
}

const vesicle = () => grow({ seed: 1, grid: 7, reach: () => ({ r: 1, sky: 0.9 }), hairs: [] });

/* ---------- shaders ---------- */
const CELL_VERT = `#version 300 es
layout(location=0) in vec3 place; layout(location=1) in vec3 normal; layout(location=2) in float sky;
uniform mat3 pose; uniform vec3 at; uniform float size; uniform mat3 look; uniform vec3 eye; uniform vec4 lens;
out vec3 world; out vec3 n; out float open;
void main() {
  world = pose * (place * size) + at; n = pose * normal; open = sky;
  vec3 v = look * (world - eye);
  gl_Position = vec4(v.x * lens.x + lens.z * -v.z, v.y * lens.y + lens.w * -v.z, -v.z - 2.0, -v.z);
}`;

const CELL_FRAG = `#version 300 es
precision highp float;
in vec3 world; in vec3 n; in float open;
uniform vec3 eye; uniform mat3 look; uniform vec3 tint; uniform vec3 deep; uniform vec3 air; uniform vec3 airLow; uniform vec3 glow;
uniform vec4 cells[${MAX_CELLS}]; uniform int count; uniform int self; uniform float flat_; uniform vec3 blur; uniform float speck;
out vec4 colour;
void main() {
  vec3 N = normalize(n), toEye = eye - world, E = normalize(toEye);
  float far = dot(toEye, vec3(look[0].z, look[1].z, look[2].z));
  vec3 sun = normalize(vec3(0.55, 0.8, 0.45)), back = normalize(vec3(-0.75, 0.25, -0.6));
  // Neighbours shade each other, both from the open sky and from the sun.
  float sky = 1.0, lit = 1.0;
  for (int i = 0; i < count; i++) {
    if (i == self) continue;
    vec3 d = cells[i].xyz - world; float l2 = dot(d, d), r = cells[i].w, l = sqrt(l2);
    sky *= 1.0 - clamp(dot(N, d / l) * 0.5 + 0.5, 0.0, 1.0) * clamp(r * r / l2, 0.0, 1.0) * 0.85;
    float along = dot(d, sun);
    if (along > 0.0) lit *= smoothstep(-0.25, 0.35, sqrt(max(l2 - along * along, 0.0)) / r - 0.95);
  }
  float up = N.y * 0.5 + 0.5, face = max(dot(N, E), 0.0);
  float key = clamp(dot(N, sun) * 0.62 + 0.38, 0.0, 1.0) * mix(0.35, 1.0, lit);
  float shade = mix(0.08, 1.0, open) * sky;
  vec3 c = deep * (0.35 + 0.5 * up) * shade;
  c += tint * (key * 1.02 + 0.2 * up) * mix(0.3, 1.0, shade);
  // Thin edges let light through and shine, as in an electron micrograph.
  float edge = pow(1.0 - face, 2.6);
  c += mix(tint, vec3(1.0), 0.55) * edge * (0.28 + 0.75 * max(dot(N, back), 0.0) + 0.35 * up) * mix(0.35, 1.0, shade);
  vec3 H = normalize(sun + E);
  c += glow * pow(max(dot(N, H), 0.0), 38.0) * 0.28 * lit * open;
  // Two flat tones when the scene turns into a drawing.
  vec3 drawn = mix(mix(tint, deep, 0.42), mix(tint, vec3(1.0), 0.28), smoothstep(0.42, 0.5, key * mix(0.55, 1.0, shade)));
  c = mix(c, drawn, flat_);
  vec3 haze = mix(airLow, air, clamp(0.5 - E.y * 1.4, 0.0, 1.0));
  c = mix(c, haze, (1.0 - exp(-max(far - blur.x - 7.5, 0.0) * 0.021)) * (1.0 - flat_ * 0.8));
  float spread = clamp((far - blur.x) / far * blur.y, -blur.z, blur.z);
  colour = vec4(c, mix(spread, far, step(0.5, flat_)));
}`;

const PAGE = `#version 300 es
out vec2 uv;
void main() { uv = vec2(gl_VertexID == 1 ? 2 : 0, gl_VertexID == 2 ? 2 : 0); gl_Position = vec4(uv * 2.0 - 1.0, 0.999, 1.0); }`;

const AIR_FRAG = `#version 300 es
precision highp float;
in vec2 uv; uniform vec3 air; uniform vec3 airLow; uniform vec3 glow; uniform float wide; uniform float flat_; uniform float most;
out vec4 colour;
void main() {
  vec3 c = mix(airLow, air, smoothstep(0.0, 1.0, uv.y));
  float sun = length((uv - vec2(0.86, 0.95)) * vec2(wide, 1.0));
  c = mix(c, glow, 0.75 * exp(-sun * sun * 2.4) );
  colour = vec4(c, mix(most, 400.0, step(0.5, flat_)));
}`;

// Depth blur: each pixel gathers from a spiral; a neighbour counts only if its own blur reaches this far.
const BLUR_FRAG = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D picture; uniform vec2 px; uniform float most;
out vec4 colour;
void main() {
  vec4 mid = texture(picture, uv);
  // Where a near shape meets a far one, the averaged edge pixel looks sharp by mistake.
  float low = mid.a, high = mid.a;
  for (int i = 0; i < 4; i++) {
    float a = texture(picture, uv + (i == 0 ? vec2(1.5, 0) : i == 1 ? vec2(-1.5, 0) : i == 2 ? vec2(0, 1.5) : vec2(0, -1.5)) * px).a;
    low = min(low, a); high = max(high, a);
  }
  float own = max(abs(mid.a), min(-low, high)), total = 1.0, near = 0.0;
  vec3 sum = mid.rgb;
  const int N = 46;
  for (int i = 1; i <= N; i++) {
    float r = sqrt(float(i) / float(N)) * most, a = float(i) * 2.39996;
    vec4 s = texture(picture, uv + vec2(cos(a), sin(a)) * r * px);
    float reach = abs(s.a);
    if (s.a > mid.a + 1.0) reach = min(reach, own * 1.6); // what lies behind must not bleed over a sharp shape
    float w = smoothstep(r - 1.5, r + 1.5, reach);
    sum += mix(sum / total, s.rgb, w); total += 1.0;
    near += w * step(s.a, -1.0) * step(own, r);
  }
  colour = vec4(sum / total, max(smoothstep(0.7, 2.6, own), smoothstep(0.0, 0.32, near / float(N))));
}`;

const LAST_FRAG = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D picture; uniform sampler2D soft; uniform vec2 px; uniform float flat_; uniform vec3 ink; uniform float seedling;
out vec4 colour;
void main() {
  vec4 c = texture(picture, uv);
  vec3 rgb;
  if (flat_ < 0.5) { vec4 s = texture(soft, uv); rgb = mix(c.rgb, s.rgb, s.a); }
  else {
    // Ink where the depth steps back.
    float line = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 o = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(-1, 0) : i == 2 ? vec2(0, 1) : vec2(0, -1)) * px * 1.4;
      line = max(line, smoothstep(0.55, 1.9, c.a - texture(picture, uv + o).a));
    }
    rgb = mix(c.rgb, ink, line * 0.72 * smoothstep(0.5, 0.9, flat_));
  }
  rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.92, 0.0) * (1.0 - flat_)); // keeps highlights from clipping
  float grain = fract(sin(dot(gl_FragCoord.xy + seedling, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  colour = vec4(pow(max(rgb, 0.0), vec3(1.0 / 2.2)) + grain * 0.012 * (1.0 - flat_), 1.0);
}`;

/* ---------- drawing ---------- */
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const css = (name) => linear(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function program(gl, vert, frag) {
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`3D scene: the graphics card refused a program. ${gl.getProgramInfoLog(p)}`);
  const at = {};
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
    const { name } = gl.getActiveUniform(p, i);
    at[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
  }
  return { p, at };
}

function mesh(gl, { data, index }) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
  [0, 1, 2].forEach((i) => gl.enableVertexAttribArray(i));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: index.length };
}

/** Where the cells are. T cells hold on to the cancer cell or drift past it; round bodies never overlap. */
function crowd() {
  const random = seeded(77);
  const cancer = { at: [0, 0, 0], r: CANCER, size: 1, axis: [0.25, 1, 0.1], spin: 0.045, angle: 0.4, shape: 0, home: [0, 0, 0] };
  const holding = [
    [-0.6, 0.74, 0.5],
    [0.86, 0.28, 0.5],
    [-0.5, -0.74, 0.55],
    [0.5, -0.62, -0.5],
    [0.15, 0.9, -0.5],
  ].map((d, i) => ({ on: V.unit(d), r: TCELL, size: 0.92 + random() * 0.16, axis: V.unit([random() - 0.5, random(), random() - 0.5]), spin: 0.05 + random() * 0.05, angle: random() * 6, shape: 1 + (i % 3), phase: random() * 6, at: [0, 0, 0] }));
  const loose = [
    [16.5, 7.5, -3],
    [13.5, -9, 11],
    [21, -1, -16],
    [-13, 11.5, -20],
    [-23, -7, -30],
    [4, 13, -26],
    [30, 13, -34],
    [-9, -15, -14],
    [24, -14, -28],
    [9.5, 8.6, 21],
    [1, -9.6, 23],
  ].map((home, i) => ({ home, at: [...home], r: TCELL, size: 0.88 + random() * 0.22, axis: V.unit([random() - 0.5, random() - 0.5, random() - 0.5]), spin: (0.06 + random() * 0.08) * (random() < 0.5 ? -1 : 1), angle: random() * 6, shape: 1 + (i % 3), phase: random() * 6 }));
  const specks = Array.from({ length: 70 }, () => ({ home: [(random() - 0.35) * 62, (random() - 0.5) * 40, -34 + random() * 58], size: 0.1 + random() ** 3 * 0.34, phase: random() * 6 }));
  const all = [cancer, ...holding, ...loose];

  /** `part` sends the loose cells away, so that the figure keeps only the cells it is about. */
  function step(t, dt, part = 0) {
    for (const c of all) {
      c.angle += c.spin * dt;
      if (c.on) {
        const d = V.unit(V.add(c.on, [Math.sin(t * 0.13 + c.phase), Math.cos(t * 0.11 + c.phase * 2), Math.sin(t * 0.09 + c.phase * 3)], 0.13));
        c.at = V.add([0, 0, 0], d, CANCER + TCELL * c.size * 0.86 + Math.sin(t * 0.4 + c.phase) * 0.12);
      } else if (c !== cancer) {
        const go = [Math.sin(t * 0.17 + c.phase), Math.cos(t * 0.14 + c.phase * 1.7), Math.sin(t * 0.12 + c.phase * 2.3)];
        c.at = V.add(c.home, go, 1.7).map((v, k) => (k < 2 ? v * (1 + part * 3) : v));
      }
    }
    for (let round = 0; round < 2; round++)
      for (let i = 0; i < all.length; i++)
        for (let j = Math.max(i + 1, 1); j < all.length; j++) {
          const [a, b] = [all[i], all[j]];
          const gap = V.add(b.at, a.at, -1), l = Math.hypot(...gap), need = a.r * a.size + b.r * b.size + 0.35 - (a === cancer && b.on ? 1.6 : 0);
          if (l >= need || !l) continue;
          const push = (need - l) / l;
          if (a === cancer) b.at = V.add(b.at, gap, push);
          else (a.at = V.add(a.at, gap, -push / 2)), (b.at = V.add(b.at, gap, push / 2));
        }
  }
  step(0, 0);
  return { all, specks, step };
}

function scene(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("3D scene: no WebGL 2");
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("3D scene: no deep colour");
  const cell = program(gl, CELL_VERT, CELL_FRAG);
  const airy = program(gl, PAGE, AIR_FRAG);
  const blur = program(gl, PAGE, BLUR_FRAG);
  const final = program(gl, PAGE, LAST_FRAG);
  const shapes = [cancerCell(12), tCell(3), tCell(8), tCell(21), vesicle()].map((m) => mesh(gl, m));
  const empty = gl.createVertexArray();
  const life = crowd();

  const [pine, jade, emerald, cyan, amber, mist, paper] = ["--obsidian-pine", "--muted-jade", "--emerald-signal", "--cyan-biolume", "--warm-amber", "--alabaster-mist", "--paper"].map(css);
  const look = {
    cancer: { tint: blend(amber, mist, 0.06), deep: blend(amber, pine, 0.72) },
    t: [blend(cyan, emerald, 0.25), blend(emerald, mist, 0.06), blend(cyan, mist, 0.16)].map((tint) => ({ tint, deep: blend(jade, emerald, 0.12) })),
    speck: { tint: blend(cyan, mist, 0.45), deep: jade },
    air: blend(mist, cyan, 0.2),
    airLow: blend(mist, cyan, 0.5),
  };

  const rich = gl.createFramebuffer(), plain = gl.createFramebuffer(), half = gl.createFramebuffer();
  const ink = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
  const picture = gl.createTexture(), soft = gl.createTexture();
  let w = 1, h = 1, scale = 1;
  const state = { flat: 0, sway: [0, 0], t: 0, middle: 0.18, rise: 0, near: 1, quality: 1 };

  function resize() {
    scale = Math.min(devicePixelRatio || 1, 1.75) * state.quality;
    w = Math.max(2, Math.round(canvas.clientWidth * scale));
    h = Math.max(2, Math.round(canvas.clientHeight * scale));
    canvas.width = w;
    canvas.height = h;
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES), ...gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES).slice(0, 1));
    gl.bindRenderbuffer(gl.RENDERBUFFER, ink);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA16F, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rich);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ink);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    for (const [frame, texture, a, b] of [[plain, picture, w, h], [half, soft, w >> 1, h >> 1]]) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, a, b, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("3D scene: no deep colour");
  }

  /** The lens: its place, its three directions as rows, and how it projects. */
  function lens() {
    const [a, b] = state.sway;
    const d = EYE / state.near;
    const eye = [Math.sin(a) * Math.cos(b) * d, Math.sin(b) * d, Math.cos(a) * Math.cos(b) * d];
    const back = V.unit(eye), right = V.unit(V.cross([0, 1, 0], back)), up = V.cross(back, right);
    const y = 1 / Math.tan(FOV / 2);
    return { eye, right, up, back, d, x: (y * h) / w, y, sx: state.middle * 2, sy: state.rise * 2 };
  }

  function paint() {
    const L = lens();
    const most = 0.021 * h * (1 - ease(0, 0.45, state.flat));
    gl.bindFramebuffer(gl.FRAMEBUFFER, rich);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(cell.p);
    const u = cell.at;
    // Columns of the view turn, so that the shader can write look * v.
    const m = [L.right[0], L.up[0], L.back[0], L.right[1], L.up[1], L.back[1], L.right[2], L.up[2], L.back[2]];
    gl.uniformMatrix3fv(u.look, false, m);
    gl.uniform3fv(u.eye, L.eye);
    gl.uniform4f(u.lens, L.x, L.y, L.sx, L.sy);
    gl.uniform3fv(u.air, look.air);
    gl.uniform3fv(u.airLow, look.airLow);
    gl.uniform3fv(u.glow, paper);
    gl.uniform1f(u.flat_, state.flat);
    // In focus: the front of the cancer cell and the T cells on it.
    gl.uniform3f(u.blur, L.d - 8.5, h * 0.036, most);
    const spheres = new Float32Array(MAX_CELLS * 4);
    life.all.forEach((c, i) => spheres.set([...c.at, c.r * c.size], i * 4));
    gl.uniform4fv(u.cells, spheres);
    gl.uniform1i(u.count, life.all.length);
    const put = (shape, at, size, pose, { tint, deep }, self) => {
      gl.uniformMatrix3fv(u.pose, false, pose);
      gl.uniform3fv(u.at, at);
      gl.uniform1f(u.size, size);
      gl.uniform3fv(u.tint, tint);
      gl.uniform3fv(u.deep, deep);
      gl.uniform1i(u.self, self);
      gl.bindVertexArray(shapes[shape].vao);
      gl.drawElements(gl.TRIANGLES, shapes[shape].count, gl.UNSIGNED_INT, 0);
    };
    life.all.forEach((c, i) => {
      if (state.flat > 0.6 && i && !c.on) return;
      const v = V.add(c.at, L.eye, -1), z = -V.dot(v, L.back);
      if (z < 4) return;
      put(c.shape, c.at, c.size, turn(c.axis, c.angle), i ? look.t[i % 3] : look.cancer, i);
    });
    const still = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    if (state.flat < 0.5)
      for (const s of life.specks) {
        const at = V.add(s.home, [Math.sin(state.t * 0.1 + s.phase), Math.sin(state.t * 0.13 + s.phase * 2), Math.cos(state.t * 0.08 + s.phase)], 1.6);
        put(4, at, s.size * (1 - state.flat * 2), still, look.speck, -1);
      }
    gl.useProgram(airy.p);
    gl.depthFunc(gl.LEQUAL);
    gl.bindVertexArray(empty);
    gl.uniform3fv(airy.at.air, blend(look.air, paper, state.flat));
    gl.uniform3fv(airy.at.airLow, blend(look.airLow, paper, state.flat));
    gl.uniform3fv(airy.at.glow, paper);
    gl.uniform1f(airy.at.wide, w / h);
    gl.uniform1f(airy.at.flat_, state.flat);
    gl.uniform1f(airy.at.most, most);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rich);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, plain);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    if (state.flat < 0.5) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, half);
      gl.viewport(0, 0, w >> 1, h >> 1);
      gl.useProgram(blur.p);
      gl.uniform1i(blur.at.picture, 0);
      gl.uniform2f(blur.at.px, 1 / w, 1 / h);
      gl.uniform1f(blur.at.most, Math.max(most, 0.01));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(final.p);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, soft);
    gl.uniform1i(final.at.picture, 0);
    gl.uniform1i(final.at.soft, 1);
    gl.uniform2f(final.at.px, 1 / w, 1 / h);
    gl.uniform1f(final.at.flat_, state.flat);
    gl.uniform3fv(final.at.ink, pine);
    gl.uniform1f(final.at.seedling, (state.t * 7) % 50);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }

  /** A place in the scene, in CSS pixels on the canvas. */
  function project(p) {
    const L = lens(), v = V.add(p, L.eye, -1), z = -V.dot(v, L.back);
    return [canvas.clientWidth * (0.5 + ((V.dot(v, L.right) * L.x) / z + L.sx) / 2), canvas.clientHeight * (0.5 - ((V.dot(v, L.up) * L.y) / z + L.sy) / 2)];
  }
  /** CSS pixels for one µm at the middle of the cancer cell. */
  const perMicron = () => canvas.clientHeight / (2 * Math.tan(FOV / 2) * (EYE / state.near));
  return { gl, state, life, resize, paint, project, perMicron };
}

/* ---------- on the page ---------- */
function start(box) {
  const canvas = box.querySelector("canvas");
  const s = scene(canvas);
  const { state, life } = s;
  const view = box.querySelector(".view"), panel = box.querySelector(".panel"), pause = box.querySelector("[data-pause]");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 900px)");
  const labels = [...box.querySelectorAll("[data-cell]")].map((el) => ({ el, line: el.querySelector("i"), cell: life.all[Number(el.dataset.cell)] }));
  const bars = [...box.querySelectorAll("[data-um]")];
  let playing = !calm.matches, seen = true, held = null, wanted = 0, last = 0, shown = 0;
  const aim = [0, 0], base = [0.12, 0.06], drag = [0, 0];
  const times_ = [];

  /** How far the visitor has scrolled through the scene, 0 to 1. */
  const progress = () => {
    const r = box.getBoundingClientRect(), far = r.height - innerHeight;
    return far > 40 ? clamp(-r.top / far) : 0;
  };

  function layout(p) {
    const close = ease(0.12, 0.72, p);
    const [W, H] = [view.clientWidth, view.clientHeight];
    const r = panel.getBoundingClientRect(), v = view.getBoundingClientRect();
    const goal = [r.top - v.top, W - (r.right - v.left), H - (r.bottom - v.top), r.left - v.left];
    canvas.style.clipPath = close ? `inset(${goal.map((g) => `${(g * close).toFixed(1)}px`).join(" ")})` : "";
    state.flat = ease(0.4, 0.8, p);
    // The cancer cell moves from its place beside the words to the middle of the panel.
    const small = narrow.matches;
    const from = small ? [0.14, -0.45, 0.52] : [0.205, 0, Math.min(1, W / H / 1.5)];
    const to = [(r.left + r.width / 2 - v.left) / W - (small ? 0.47 : 0.5), 0.5 - (r.top + r.height / 2 - v.top) / H, (r.height / H) * (small ? 0.84 : 1.02)];
    [state.middle, state.rise, state.near] = from.map((f, i) => f + (to[i] - f) * close);
    box.style.setProperty("--p", p.toFixed(4));
    box.classList.toggle("drawn", p > 0.74);
    box.classList.toggle("left", p > 0.3);
  }

  function place() {
    const small = narrow.matches;
    for (const { el, line, cell } of labels) {
      if (!el.offsetParent) continue;
      const [x, y] = s.project(cell.at);
      const left = el.dataset.side === "left";
      const from = [panel.offsetLeft + el.offsetLeft + (left ? el.offsetWidth + 8 : -8), panel.offsetTop - (small ? 0 : panel.offsetHeight / 2) + el.offsetTop + el.offsetHeight / 2];
      const [dx, dy] = [x - from[0], y - from[1]], l = Math.max(12, Math.hypot(dx, dy) - cell.r * cell.size * s.perMicron() * 0.72);
      line.style.cssText = `left:${left ? el.offsetWidth + 8 : -8}px;width:${l}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
    }
    for (const b of bars) b.style.width = `${Number(b.dataset.um) * s.perMicron()}px`;
  }

  function tick(now) {
    wanted = 0;
    const gap = now - last, dt = clamp(gap / 1000, 0, 0.05);
    last = now;
    const target = calm.matches ? 0 : progress();
    shown += (target - shown) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - shown) < 0.0005) shown = target;
    const alive = playing && !document.hidden;
    if (alive) {
      const slow = 1 - ease(0.4, 0.75, shown); // a figure stands still
      state.t += dt * slow;
      life.step(state.t, dt * slow, ease(0.25, 0.7, shown));
    } else life.step(state.t, 0, ease(0.25, 0.7, shown));
    const free = 1 - ease(0.2, 0.7, shown);
    for (const k of [0, 1]) {
      const goal = (base[k] + (aim[k] * 0.1 + drag[k]) * free + (k ? 0 : Math.sin(state.t * 0.07) * 0.12 * free));
      state.sway[k] += (goal - state.sway[k]) * (1 - Math.exp(-dt * 4));
    }
    layout(shown);
    s.paint();
    place();
    // Fewer pixels if this computer cannot keep up.
    if (gap < 200 && alive) times_.push(gap);
    if (times_.length === 50) {
      const mid = times_.sort((a, b) => a - b)[25];
      times_.length = 0;
      if (mid > 24 && state.quality > 0.5) {
        state.quality *= 0.8;
        s.resize();
      }
    }
    if (seen && (alive || held || shown !== target)) ask();
  }
  const ask = () => (wanted ||= requestAnimationFrame(tick));

  new ResizeObserver(() => (s.resize(), ask())).observe(canvas);
  new IntersectionObserver(([e]) => ((seen = e.isIntersecting), seen && ask()), { rootMargin: "60px" }).observe(box);
  addEventListener("scroll", () => seen && ask(), { passive: true });
  view.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" && !held) return;
    aim[0] = -((e.clientX / innerWidth) * 2 - 1);
    aim[1] = (e.clientY / innerHeight) * 2 - 1;
    if (held) {
      drag[0] = clamp(held.drag[0] - (e.clientX - held.x) * 0.005, -1.6, 1.6);
      drag[1] = clamp(held.drag[1] + (e.clientY - held.y) * 0.004, -0.8, 0.8);
    }
    ask();
  });
  canvas.addEventListener("pointerdown", (e) => {
    held = { x: e.clientX, y: e.clientY, drag: [...drag] };
    canvas.setPointerCapture(e.pointerId);
  });
  for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (held = null));
  canvas.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: 0.2, ArrowRight: -0.2 }[e.key];
    if (!step) return;
    e.preventDefault();
    drag[0] = clamp(drag[0] + step, -1.6, 1.6);
    ask();
  });
  const show = () => ((pause.dataset.pause = playing ? "on" : "off"), pause.setAttribute("aria-label", playing ? "Pause the cells" : "Move the cells"));
  pause.addEventListener("click", () => ((playing = !playing), show(), ask()));
  calm.addEventListener("change", () => ((playing = !calm.matches), show(), ask()));
  document.addEventListener("visibilitychange", ask);
  show();
  canvas.addEventListener("webglcontextlost", () => box.classList.remove("live"));

  state.sway = [...base];
  shown = calm.matches ? 0 : progress();
  s.resize();
  layout(shown);
  s.paint();
  box.classList.add("live");
  place();
  ask();
  box.cells = { s, ask };
}

const box = document.querySelector("[data-cells]");
if (box && typeof WebGL2RenderingContext !== "undefined") {
  try {
    start(box);
  } catch (e) {
    console.info(e.message); // The still picture stays.
  }
}
