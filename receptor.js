// The 3D EGF receptor on the home page. Every atom is a round, shaded point; WebGL 2, no libraries.
// receptor.bin comes from scripts/build_receptor.py: x, y, z (int16, 0.01 Å), colour group, open sky, radius (0.02 Å).
const NEAR_FAR = 260; // Å in front of and behind the middle
const EYE = 1100; // Å from the eye to the middle

const VERT = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in float group; layout(location=2) in float sky; layout(location=3) in float radius;
uniform mat3 turn; uniform vec3 middle; uniform vec2 half_; uniform vec2 shift; uniform float zoom; uniform int only;
out float r; out float open; out float depth; flat out int g;
void main() {
  vec3 p = turn * (at * 0.01 - middle);
  float near = ${EYE}.0 / (${EYE}.0 - p.z);
  g = int(group + 0.5); r = radius * 0.02; open = sky / 255.0; depth = p.z;
  gl_Position = vec4((p.xy * zoom * near + shift) / half_, 0.0, 1.0);
  gl_PointSize = 2.0 * r * zoom * near + 1.0;
  if (only == 1 && (g < 2 || g == 4 || g > 5)) { gl_Position = vec4(9.0); gl_PointSize = 0.0; }
}`;

const FRAG = `#version 300 es
precision highp float;
in float r; in float open; in float depth; flat in int g;
uniform vec3 tint[10]; uniform vec3 shade; uniform float flat_;
out vec4 colour;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y;
  float d = dot(q, q);
  if (d > 1.0) discard;
  vec3 n = vec3(q, sqrt(1.0 - d));
  float z = depth + n.z * r;
  gl_FragDepth = 0.5 - z / ${2 * NEAR_FAR}.0;
  vec3 base = tint[g];
  float sun = 0.5 + 0.5 * dot(n, normalize(vec3(-0.45, 0.75, 0.6)));
  float light = mix(0.12, 1.0, smoothstep(0.0, 0.62, open)) * mix(0.7, 1.0, smoothstep(0.1, 0.8, sun));
  vec3 c = mix(mix(shade, base * 0.72, 0.86), base, light);
  c += (1.0 - c) * 0.34 * smoothstep(0.55, 1.0, sun) * open;
  c = mix(c, vec3(1.0), 0.20 * smoothstep(0.0, -120.0, z));
  colour = vec4(mix(c, base, flat_), (float(g) + 1.0) / 16.0);
}`;

const QUAD = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1), 0, 1); }`;

// Outlines where the depth steps back or one molecule meets another, then two by two samples for smooth edges.
const INK = `#version 300 es
precision highp float;
uniform sampler2D picture; uniform sampler2D depths; uniform vec3 ink; uniform int fine; uniform float width;
out vec4 colour;
vec4 one(ivec2 p) {
  ivec2 top = textureSize(picture, 0) - 1;
  vec4 c = texelFetch(picture, p, 0);
  float z = texelFetch(depths, p, 0).r, step_ = 0.0, other = 0.0;
  int w = int(width);
  for (int i = 0; i < 8; i++) {
    ivec2 o = ivec2(i < 3 ? -1 : i < 5 ? 0 : 1, i == 0 || i == 3 || i == 5 ? -1 : i == 1 || i == 6 ? 0 : 1) * w;
    ivec2 s = clamp(p + o, ivec2(0), top);
    step_ = max(step_, z - texelFetch(depths, s, 0).r);
    other = max(other, abs(texelFetch(picture, s, 0).a - c.a));
  }
  // The point behind carries the line, so the shape in front keeps its full size.
  float line = smoothstep(4.0, 16.0, step_ * ${2 * NEAR_FAR}.0) * 0.62 + (other > 0.03 ? 0.16 : 0.0);
  float a = c.a > 0.0 ? 1.0 : 0.0;
  if (a == 0.0) return vec4(ink, 1.0) * (step_ > 0.0 ? 0.55 : 0.0);
  return vec4(mix(c.rgb, ink, min(line, 0.7)), 1.0);
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * fine;
  vec4 sum = vec4(0.0);
  for (int y = 0; y < fine; y++) for (int x = 0; x < fine; x++) sum += one(p + ivec2(x, y));
  colour = sum / float(fine * fine);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (name) => rgb(getComputedStyle(document.documentElement).getPropertyValue(name).trim());

function palette() {
  const [cyan, emerald, amber, jade, sage, mist, pine] = ["--cyan-biolume", "--emerald-signal", "--warm-amber", "--muted-jade", "--sage-gray", "--alabaster-mist", "--obsidian-pine"].map(css);
  const a = mix(cyan, mist, 0.3);
  const b = mix(emerald, mist, 0.06);
  return {
    // receptor 1 and 2, kinase 1 and 2, EGF, ATP, lipid heads, lipid tails, links 1 and 2
    tint: [a, b, mix(cyan, emerald, 0.35), mix(emerald, jade, 0.3), amber, amber, mix(sage, mist, 0.42), mix(sage, mist, 0.8), a, b].flat(),
    shade: mix(jade, pine, 0.25),
    ink: pine,
  };
}

function program(gl, vert, frag) {
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("3D picture: the graphics card refused a program");
  const at = {};
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
    const { name } = gl.getActiveUniform(p, i);
    at[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
  }
  return { p, at };
}

/** Draw the receptor on a canvas. `opts`: middle and height in Å, first angle and tilt, only the kinases, where to centre it. */
function view(canvas, atoms, opts) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) throw new Error("3D picture: no WebGL 2");
  const draw = program(gl, VERT, FRAG);
  const ink = program(gl, QUAD, INK);
  const count = atoms.byteLength / 10;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, atoms, gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 3, gl.SHORT, false, 10, 0);
  [6, 7, 8].forEach((o, i) => gl.vertexAttribPointer(i + 1, 1, gl.UNSIGNED_BYTE, false, 10, o));
  [0, 1, 2, 3].forEach((i) => gl.enableVertexAttribArray(i));
  const empty = gl.createVertexArray();
  const [picture, depths] = [gl.createTexture(), gl.createTexture()];
  const frame = gl.createFramebuffer();
  const colours = palette();
  let w = 0, h = 0, fine = 2, dpr = 1;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    fine = dpr > 1.4 ? 1 : 2;
    w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = w;
    canvas.height = h;
    for (const [t, inner, format, type] of [[picture, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], [depths, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT]]) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w * fine, h * fine, 0, format, type, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depths, 0);
  }

  const state = { angle: opts.angle ?? 0, tilt: opts.tilt ?? 0.2, flat: 0 };
  const zoom = () => canvas.clientHeight / opts.height; // CSS pixels for each Å
  const matrix = () => {
    const [c, s, k, t] = [Math.cos(state.angle), Math.sin(state.angle), Math.cos(state.tilt), Math.sin(state.tilt)];
    // Rows: right, up, towards the eye. The receptor stands along z.
    return [[c, s, 0], [-s * t, c * t, k], [s * k, -c * k, t]];
  };

  function paint() {
    const m = matrix();
    const z = zoom() * dpr * fine;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, w * fine, h * fine);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(draw.p);
    gl.uniformMatrix3fv(draw.at.turn, true, m.flat());
    gl.uniform3fv(draw.at.middle, opts.middle);
    gl.uniform2f(draw.at.half_, (w * fine) / 2, (h * fine) / 2);
    gl.uniform2f(draw.at.shift, (opts.shift ?? 0) * w * fine, 0);
    gl.uniform1f(draw.at.zoom, z);
    gl.uniform1i(draw.at.only, opts.only ? 1 : 0);
    gl.uniform3fv(draw.at.tint, colours.tint);
    gl.uniform3fv(draw.at.shade, colours.shade);
    gl.uniform1f(draw.at.flat_, state.flat);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(ink.p);
    [picture, depths].forEach((t, i) => (gl.activeTexture(gl.TEXTURE0 + i), gl.bindTexture(gl.TEXTURE_2D, t)));
    gl.uniform1i(ink.at.picture, 0);
    gl.uniform1i(ink.at.depths, 1);
    gl.uniform3fv(ink.at.ink, colours.ink);
    gl.uniform1i(ink.at.fine, fine);
    gl.uniform1f(ink.at.width, dpr * fine > 2.5 ? 2 : 1);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }

  /** Where a place in the receptor is on the canvas, in CSS pixels. */
  function project(p) {
    const m = matrix();
    const q = p.map((v, i) => v - opts.middle[i]);
    const [x, y, z] = m.map((r) => r[0] * q[0] + r[1] * q[1] + r[2] * q[2]);
    const s = (zoom() * EYE) / (EYE - z);
    return [canvas.clientWidth * (0.5 + (opts.shift ?? 0)) + x * s, canvas.clientHeight / 2 - y * s];
  }
  return { gl, state, resize, paint, project, zoom };
}

/** Turning by itself, by mouse or finger, and by arrow keys. Stops when out of sight. */
function run(box, atoms, opts) {
  const canvas = box.querySelector("canvas");
  const v = view(canvas, atoms, opts);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const pause = box.querySelector("[data-pause]");
  const labels = [...box.querySelectorAll("[data-at]")].map((el) => ({
    el,
    line: el.querySelector("i"),
    places: el.dataset.at.split(";").map((s) => s.split(",").map(Number)),
    x: null,
    y: null,
  }));
  const bar = box.querySelector("[data-nm]");
  let playing = !still.matches, seen = false, held = false, speed = 0, last = 0, wanted = 0, dirty = true;

  function place(jump) {
    for (const l of labels) {
      if (!l.el.offsetParent) continue;
      // Of two equal copies, point at the one nearest to the words.
      const from = [l.el.offsetLeft - 8, l.el.offsetTop + 12];
      const spot = l.places.map(v.project).sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]))[0];
      const k = jump || l.x === null ? 1 : 0.12;
      l.x = (l.x ?? 0) + (spot[0] - (l.x ?? 0)) * k;
      l.y = (l.y ?? 0) + (spot[1] - (l.y ?? 0)) * k;
      const [dx, dy] = [l.x - from[0], l.y - from[1]];
      l.line.style.width = `${Math.hypot(dx, dy)}px`;
      l.line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    }
    if (bar) bar.style.width = `${Number(bar.dataset.nm) * 10 * v.zoom()}px`;
  }

  function tick(now) {
    wanted = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const { state } = v;
    const goal = playing && !held && !state.flat ? 0.16 : 0;
    speed += (goal - speed) * Math.min(1, dt * 3);
    if (!held) state.angle += speed * dt;
    if (opts.flatten && !held) {
      // Scrolling on turns the model into a flat drawing, seen from the front.
      const r = box.getBoundingClientRect();
      const p = still.matches ? 0 : Math.min(1, Math.max(0, (-r.top / r.height - 0.1) / 0.4));
      const flat = p * p * (3 - 2 * p);
      if (flat !== state.flat) dirty = true;
      state.flat = flat;
      if (flat) {
        const front = Math.round((state.angle - opts.front) / Math.PI) * Math.PI + opts.front;
        state.angle += (front - state.angle) * Math.min(1, dt * 5) * flat;
      }
    }
    const moving = held || Math.abs(speed) > 0.002 || v.state.flat > 0;
    if (moving || dirty) {
      v.paint();
      place(dirty && !moving);
      dirty = false;
    }
    if (seen && (moving || goal)) ask();
  }
  const ask = () => (wanted ||= requestAnimationFrame(tick));
  const redraw = () => ((dirty = true), ask());

  new ResizeObserver(() => (v.resize(), redraw())).observe(canvas);
  new IntersectionObserver(([e]) => ((seen = e.isIntersecting), seen && redraw()), { rootMargin: "80px" }).observe(canvas);
  if (opts.flatten) addEventListener("scroll", () => seen && ask(), { passive: true });

  let at = null;
  canvas.addEventListener("pointerdown", (e) => {
    held = true;
    at = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
    ask();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!held) return;
    const dx = e.clientX - at[0];
    v.state.angle += dx * 0.008;
    speed = dx * 0.25;
    v.state.tilt = Math.min(0.75, Math.max(-0.5, v.state.tilt + (e.clientY - at[1]) * 0.004));
    at = [e.clientX, e.clientY];
    redraw();
  });
  for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => ((held = false), redraw()));
  canvas.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -0.15, ArrowRight: 0.15 }[e.key];
    if (!step) return;
    e.preventDefault();
    v.state.angle += step;
    redraw();
  });
  const show = () => pause && ((pause.dataset.pause = playing ? "on" : "off"), pause.setAttribute("aria-label", playing ? "Stop turning" : "Start turning"));
  pause?.addEventListener("click", () => ((playing = !playing), show(), redraw()));
  still.addEventListener("change", () => ((playing = !still.matches), show(), redraw()));
  show();

  canvas.addEventListener("webglcontextlost", () => box.classList.remove("live"));
  v.resize();
  v.paint();
  place(true);
  box.classList.add("live");
  box.receptor = { v, redraw };
}

const boxes = document.querySelectorAll("[data-receptor]");
if (boxes.length && typeof WebGL2RenderingContext !== "undefined") {
  fetch(new URL("img/receptor.bin", document.baseURI))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((atoms) => {
      for (const box of boxes) {
        const kinases = box.dataset.receptor === "kinases";
        run(
          box,
          atoms,
          kinases
            ? { middle: [0, 0, -64], height: 84, angle: 0.5, tilt: 0.1, only: true }
            : { middle: [0, 0, 28], height: 292, angle: -0.55, tilt: 0.16, front: 0, flatten: true, shift: -0.055 },
        );
      }
    })
    .catch(() => {}); // The still picture stays.
}
