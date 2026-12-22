/**
 * The mesh sky: the site's animated backdrop, drawn with raw WebGL 1 (no
 * three.js, no Vanta) in about 10 KB.
 *
 * Three layers, back to front:
 *
 *  1. The sky, above the horizon: the mesh is the sky. Glowing nodes in the
 *     flag's colours, joined by lavender lines that fade with distance, drift
 *     sideways like a turning night sky; the higher a node, the nearer and
 *     brighter it is, and near the horizon nodes and lines melt into the mist.
 *     Stars twinkle between them. Near the pointer the nodes lean in and link to
 *     it: a small hug.
 *  2. The ground, below the horizon: a faint 90s perspective grid scrolling
 *     gently toward you, its lines running into the vanishing point.
 *  3. Mochi's trail: four-point sparkles stream out from behind each Mochi on
 *     screen and arc away toward a vanishing point on the horizon, shrinking
 *     with perspective, so the trail seems to run out to infinity behind
 *     everything. With no Mochi in view, the trail streams in from just past the
 *     bottom-right corner.
 *  4. The mist: a soft band of fog from horizon to horizon, drifting and
 *     billowing, drawn over the trail so each sparkle thins out into it and
 *     never quite arrives.
 *
 * It sits behind the page (the host is a fixed, pointer-events:none layer), so it
 * reads the pointer from window events. It pauses while the tab is hidden, caps
 * the pixel ratio, and gives up quietly if the GL context is lost: the CSS wash
 * underneath is always there.
 */

export interface SkyInstance {
  destroy(): void;
}

/** What the background component loads lazily (the seam its spec replaces). */
export type SkyFactory = (host: HTMLElement) => SkyInstance;

// Flag and site colours, as linear 0..1 RGB.
const LAVENDER: Rgb = [0.816, 0.706, 0.961];
const GOLD: Rgb = [0.988, 0.957, 0.204];
const WHITE: Rgb = [1, 1, 1];
const PURPLE: Rgb = [0.612, 0.349, 0.82];
const PINK: Rgb = [1, 0.784, 0.867];
const NODE_COLOURS: readonly Rgb[] = [LAVENDER, LAVENDER, LAVENDER, GOLD, WHITE, PURPLE];
const SPARK_COLOURS: readonly Rgb[] = [GOLD, GOLD, WHITE, WHITE, PURPLE, LAVENDER, PINK];

type Rgb = readonly [number, number, number];

interface Node {
  x: number;
  /** Height in the sky: 0 on the horizon, 1 at the top of the screen. */
  alt: number;
  /** Screen y, derived from alt every step. */
  y: number;
  vx: number;
  va: number;
  size: number;
  c: Rgb;
}

interface Spark {
  alive: boolean;
  ox: number;
  oy: number;
  t: number;
  life: number;
  phase: number;
  size: number;
  curve: number;
  c: Rgb;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  c: Rgb;
}

const LINE_VS = `
attribute vec2 a_pos;
attribute vec4 a_col;
uniform vec2 u_res;
varying vec4 v_col;
void main() {
  vec2 clip = a_pos / u_res * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_col = a_col;
}`;

const LINE_FS = `
precision mediump float;
varying vec4 v_col;
void main() { gl_FragColor = v_col; }`;

const POINT_VS = `
attribute vec2 a_pos;
attribute vec4 a_col;
attribute float a_size;
attribute float a_kind;
uniform vec2 u_res;
varying vec4 v_col;
varying float v_kind;
void main() {
  vec2 clip = a_pos / u_res * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = a_size;
  v_col = a_col;
  v_kind = a_kind;
}`;

// kind 0: a soft glowing node. kind 1: a four-point sparkle with a bright core.
const POINT_FS = `
precision mediump float;
varying vec4 v_col;
varying float v_kind;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  float a;
  if (v_kind < 0.5) {
    a = exp(-r * r * 5.0) * 0.9 + exp(-r * r * 40.0) * 0.6;
  } else {
    float rays = max(0.0, 1.0 - abs(p.x * p.y) * 30.0) * max(0.0, 1.0 - r);
    a = exp(-r * r * 18.0) + rays * 0.95;
  }
  a = clamp(a, 0.0, 1.0);
  if (a < 0.003) discard;
  gl_FragColor = v_col * a;
}`;

// A full-screen triangle; the mist is computed per pixel.
const MIST_VS = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

// A band of fog centred on the horizon: value-noise fbm, drifting sideways and
// breathing, densest on the line and fading out above and below it.
const MIST_FS = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_horizon;
uniform float u_dpr;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_dpr;
  float spread = max(70.0, u_res.y / u_dpr * 0.12);
  float n = fbm(vec2(px.x * 0.0035 + u_time * 0.018, px.y * 0.012 - u_time * 0.01));
  float m = fbm(vec2(px.x * 0.0012 - u_time * 0.011, px.y * 0.006 + 3.1));
  float dy = (px.y - u_horizon / u_dpr + (m - 0.5) * spread * 0.9) / spread;
  float band = exp(-dy * dy * 1.6);
  float density = band * (0.45 + 0.75 * n) * (0.85 + 0.15 * sin(u_time * 0.35 + px.x * 0.002));
  vec3 lav = vec3(0.816, 0.706, 0.961);
  vec3 pink = vec3(1.0, 0.784, 0.867);
  vec3 deep = vec3(0.42, 0.30, 0.66);
  vec3 col = mix(mix(deep, lav, smoothstep(0.2, 0.8, n)), pink, smoothstep(0.55, 0.95, m) * 0.5);
  float a = clamp(density * 0.62, 0.0, 0.72);
  gl_FragColor = vec4(col * a, a);
}`;

export const createMeshSky: SkyFactory = (host) => {
  const canvas = document.createElement('canvas');
  // Fades in over a second (and out on teardown), so the sky arrives over the
  // CSS wash instead of popping in.
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.2s ease';
  host.append(canvas);

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) {
    canvas.remove();
    throw new Error('no WebGL context');
  }

  const lineProg = program(gl, LINE_VS, LINE_FS);
  const pointProg = program(gl, POINT_VS, POINT_FS);
  const mistProg = program(gl, MIST_VS, MIST_FS);
  const mistBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, mistBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lineBuf = gl.createBuffer();
  const pointBuf = gl.createBuffer();
  const loc = {
    line: {
      pos: gl.getAttribLocation(lineProg, 'a_pos'),
      col: gl.getAttribLocation(lineProg, 'a_col'),
      res: gl.getUniformLocation(lineProg, 'u_res'),
    },
    mist: {
      pos: gl.getAttribLocation(mistProg, 'a_pos'),
      res: gl.getUniformLocation(mistProg, 'u_res'),
      time: gl.getUniformLocation(mistProg, 'u_time'),
      horizon: gl.getUniformLocation(mistProg, 'u_horizon'),
      dpr: gl.getUniformLocation(mistProg, 'u_dpr'),
    },
    point: {
      pos: gl.getAttribLocation(pointProg, 'a_pos'),
      col: gl.getAttribLocation(pointProg, 'a_col'),
      size: gl.getAttribLocation(pointProg, 'a_size'),
      kind: gl.getAttribLocation(pointProg, 'a_kind'),
      res: gl.getUniformLocation(pointProg, 'u_res'),
    },
  };
  const maxPoint = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] || 64;

  let dpr = 1;
  let w = 1;
  let h = 1;
  let nodes: Node[] = [];
  let stars: Star[] = [];
  const sparks: Spark[] = Array.from({ length: 520 }, () => ({
    alive: false, ox: 0, oy: 0, t: 0, life: 1, phase: 0, size: 1, curve: 0, c: GOLD,
  }));
  // Scratch buffers, grown as needed and reused every frame.
  let lineData = new Float32Array(6 * 2 * 4096);
  let pointData = new Float32Array(8 * 1024);

  const pointer = { x: -1e6, y: -1e6, active: false };
  let emitters: { x: number; y: number }[] = [];
  let spawnDebt = 0;
  let emitterTurn = 0;
  let frame = 0;
  let raf = 0;
  let last = 0;
  let running = true;
  let lost = false;
  let shown = false;

  function resize(): void {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.max(1, Math.round(host.clientWidth * dpr));
    const ch = Math.max(1, Math.round(host.clientHeight * dpr));
    const grew = Math.abs(cw * ch - w * h) > 0.25 * w * h;
    w = cw;
    h = ch;
    canvas.width = w;
    canvas.height = h;
    gl!.viewport(0, 0, w, h);
    if (grew || nodes.length === 0) seed();
  }

  function seed(): void {
    const area = (w / dpr) * (h / dpr);
    const count = clamp(Math.round(area / 15000), 28, 110);
    const H = horizon();
    nodes = Array.from({ length: count }, () => {
      // Denser low in the sky, the way far things crowd toward a horizon.
      const alt = 0.03 + Math.pow(Math.random(), 1.25) * 1.0;
      return {
        x: Math.random() * w,
        alt,
        y: H * (1 - alt),
        // the whole sky turns slowly one way; each node wanders a little
        vx: (5 + (Math.random() - 0.5) * 8) * dpr,
        va: (Math.random() - 0.5) * 0.01,
        size: (2.2 + Math.random() * 2.6) * dpr,
        c: pick(NODE_COLOURS),
      };
    });
    stars = Array.from({ length: clamp(Math.round(area / 14000), 30, 120) }, () => ({
      x: Math.random() * w,
      y: Math.pow(Math.random(), 0.8) * H * 0.97,
      size: (3 + Math.random() * 6) * dpr,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
      c: pick(SPARK_COLOURS),
    }));
  }

  /** Where the trail starts: behind each Mochi in view, else just off-screen. */
  function findEmitters(): void {
    const found: { x: number; y: number }[] = [];
    const vw = host.clientWidth;
    const vh = host.clientHeight;
    for (const el of Array.from(document.querySelectorAll('hug-mascot'))) {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      found.push({ x: (r.left + r.width * 0.5) * dpr, y: (r.top + r.height * 0.55) * dpr });
    }
    emitters = found.length ? found : [{ x: w * 1.03, y: h * 0.9 }];
  }

  /** The horizon line the mist lies along, in canvas pixels. */
  function horizon(): number {
    return h * 0.56;
  }

  /** The point the trail and the grid run off toward: on the horizon, drifting a little. */
  function vanishing(time: number): { x: number; y: number } {
    return { x: w * (0.46 + 0.05 * Math.sin(time * 0.04)), y: horizon() };
  }

  function spawn(dt: number): void {
    const rate = emitters.length > 1 || emitters[0].x < w ? 75 : 45; // sparkles per second
    spawnDebt += rate * dt;
    while (spawnDebt >= 1) {
      spawnDebt -= 1;
      const s = sparks.find((p) => !p.alive);
      if (!s) break;
      const e = emitters[emitterTurn++ % emitters.length];
      s.alive = true;
      s.ox = e.x + (Math.random() - 0.5) * 50 * dpr;
      s.oy = e.y + (Math.random() - 0.5) * 40 * dpr;
      s.t = 0;
      s.life = 5 + Math.random() * 4;
      s.phase = Math.random() * Math.PI * 2;
      s.size = (10 + Math.random() * 13) * dpr;
      s.curve = (0.12 + Math.random() * 0.16) * (Math.random() < 0.5 ? -1 : 1);
      s.c = pick(SPARK_COLOURS);
    }
  }

  function step(dt: number, time: number): void {
    // The sky turns and wraps; nodes wander in height; near the pointer they lean in.
    const margin = 40 * dpr;
    const reach = 170 * dpr;
    const H = horizon();
    for (const n of nodes) {
      if (pointer.active) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < reach && d > 1) {
          const pull = (1 - d / reach) * 26 * dpr;
          n.vx += (dx / d) * pull * dt;
          n.va -= ((dy / d) * pull * dt) / Math.max(H, 1);
        }
      }
      // ease back toward the sky's own slow turn
      n.vx += (5 * dpr - n.vx) * Math.min(1, dt * 0.15);
      n.vx = clamp(n.vx, -34 * dpr, 34 * dpr);
      n.va = clamp(n.va, -0.06, 0.06);
      n.x += n.vx * dt;
      n.alt += n.va * dt;
      if (n.alt < 0.02) n.va = Math.abs(n.va) + 0.002;
      else if (n.alt > 1.04) n.va = -Math.abs(n.va) - 0.002;
      n.y = H * (1 - n.alt);
      if (n.x < -margin) n.x = w + margin;
      else if (n.x > w + margin) n.x = -margin;
    }
    for (const s of sparks) {
      if (!s.alive) continue;
      s.t += dt;
      if (s.t >= s.life) s.alive = false;
    }
    if (frame % 15 === 0) findEmitters();
    spawn(dt);
    void time;
  }

  function draw(time: number): void {
    const g = gl!;
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND);

    // --- lines: the mesh, and the pointer's hug -------------------------------
    const maxD = 150 * dpr;
    let li = 0;
    const pushLine = (ax: number, ay: number, bx: number, by: number, a: number, c: Rgb) => {
      if (li + 12 > lineData.length) {
        const next = new Float32Array(lineData.length * 2);
        next.set(lineData);
        lineData = next;
      }
      // premultiplied colour at both ends
      lineData.set([ax, ay, c[0] * a, c[1] * a, c[2] * a, a, bx, by, c[0] * a, c[1] * a, c[2] * a, a], li);
      li += 12;
    };
    const H = horizon();
    const vp = vanishing(time);
    // The ground: a perspective grid below the horizon, fading into the mist.
    const pushGrad = (ax: number, ay: number, aa: number, bx: number, by: number, ba: number, c: Rgb) => {
      if (li + 12 > lineData.length) {
        const next = new Float32Array(lineData.length * 2);
        next.set(lineData);
        lineData = next;
      }
      lineData.set([ax, ay, c[0] * aa, c[1] * aa, c[2] * aa, aa, bx, by, c[0] * ba, c[1] * ba, c[2] * ba, ba], li);
      li += 12;
    };
    const ground = h * 1.04 - H;
    const rows = 16;
    const scroll = (time * 0.22) % 1;
    for (let r = 0; r < rows; r++) {
      const t = (r + scroll) / rows;
      const y = H + ground * Math.pow(t, 2.3);
      const a = 0.17 * Math.min(1, t / 0.12) * (1 - 0.35 * t);
      pushLine(0, y, w, y, a, LAVENDER);
    }
    const spokes = 13;
    for (let k = -spokes; k <= spokes; k++) {
      const bx = vp.x + k * w * 0.11;
      pushGrad(vp.x, H, 0, bx, h * 1.04, 0.15, PURPLE);
    }
    // The sky: the mesh. Higher means nearer: links reach further, and lines
    // melt into the mist as they near the horizon.
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const reachHere = maxD * (0.55 + 0.6 * (a.alt + b.alt) * 0.5);
        if (Math.abs(dx) > reachHere || Math.abs(dy) > reachHere) continue;
        const d = Math.hypot(dx, dy);
        if (d < reachHere) {
          const melt = smooth(0.0, 0.22, Math.min(a.alt, b.alt));
          pushLine(a.x, a.y, b.x, b.y, Math.pow(1 - d / reachHere, 1.6) * 0.45 * melt, LAVENDER);
        }
      }
      if (pointer.active) {
        const d = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        const reach = 190 * dpr;
        if (d < reach) pushLine(a.x, a.y, pointer.x, pointer.y, Math.pow(1 - d / reach, 1.3) * 0.55, GOLD);
      }
    }
    g.useProgram(lineProg);
    g.uniform2f(loc.line.res, w, h);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindBuffer(g.ARRAY_BUFFER, lineBuf);
    g.bufferData(g.ARRAY_BUFFER, lineData.subarray(0, li), g.STREAM_DRAW);
    g.enableVertexAttribArray(loc.line.pos);
    g.vertexAttribPointer(loc.line.pos, 2, g.FLOAT, false, 24, 0);
    g.enableVertexAttribArray(loc.line.col);
    g.vertexAttribPointer(loc.line.col, 4, g.FLOAT, false, 24, 8);
    g.drawArrays(g.LINES, 0, li / 6);
    g.disableVertexAttribArray(loc.line.pos);
    g.disableVertexAttribArray(loc.line.col);

    // --- points: stars, nodes, Mochi's trail -----------------------------------
    let pi = 0;
    const pushPoint = (x: number, y: number, size: number, c: Rgb, a: number, kind: number) => {
      if (a <= 0.004 || size < 0.5) return;
      if (pi + 8 > pointData.length) {
        const next = new Float32Array(pointData.length * 2);
        next.set(pointData);
        pointData = next;
      }
      pointData.set([x, y, c[0] * a, c[1] * a, c[2] * a, a, Math.min(size, maxPoint), kind], pi);
      pi += 8;
    };
    for (const s of stars) {
      const tw = 0.5 + 0.5 * Math.sin(time * s.speed + s.phase);
      const fade = smooth(0, H * 0.25, H - s.y);
      pushPoint(s.x, s.y, s.size * (0.6 + 0.4 * tw), s.c, (0.15 + 0.6 * tw * tw) * fade, 1);
    }
    for (const n of nodes) {
      const near = 0.4 + 0.8 * Math.min(1, n.alt);
      pushPoint(n.x, n.y, n.size * 4 * near, n.c, 0.8 * (0.15 + 0.85 * smooth(0, 0.25, n.alt)), 0);
    }

    for (const s of sparks) {
      if (!s.alive) continue;
      const u = s.t / s.life;
      // Perspective: quick at first, slowing as it nears the vanishing point.
      const k = (1 - 1 / (1 + 5 * u)) / (1 - 1 / 6);
      const dx = vp.x - s.ox;
      const dy = vp.y - s.oy;
      const len = Math.hypot(dx, dy) || 1;
      // An arc, plus a little wobble that dies away with distance.
      const bend = Math.sin(k * Math.PI) * s.curve * len + Math.sin(s.phase + s.t * 1.7) * 14 * dpr * (1 - k);
      const x = s.ox + dx * k + (-dy / len) * bend;
      const y = s.oy + dy * k + (dx / len) * bend;
      const fadeIn = Math.min(1, u / 0.06);
      const twinkle = 0.65 + 0.35 * Math.sin(s.t * 7 + s.phase);
      const depth = Math.pow(1 - k, 0.7);
      pushPoint(x, y, s.size * Math.pow(1 - k, 1.1) + 1.5 * dpr, s.c, fadeIn * depth * twinkle, 1);
    }

    g.useProgram(pointProg);
    g.uniform2f(loc.point.res, w, h);
    g.blendFunc(g.ONE, g.ONE); // additive: sparkles brighten where they cross
    g.bindBuffer(g.ARRAY_BUFFER, pointBuf);
    g.bufferData(g.ARRAY_BUFFER, pointData.subarray(0, pi), g.STREAM_DRAW);
    const stride = 32;
    g.enableVertexAttribArray(loc.point.pos);
    g.vertexAttribPointer(loc.point.pos, 2, g.FLOAT, false, stride, 0);
    g.enableVertexAttribArray(loc.point.col);
    g.vertexAttribPointer(loc.point.col, 4, g.FLOAT, false, stride, 8);
    g.enableVertexAttribArray(loc.point.size);
    g.vertexAttribPointer(loc.point.size, 1, g.FLOAT, false, stride, 24);
    g.enableVertexAttribArray(loc.point.kind);
    g.vertexAttribPointer(loc.point.kind, 1, g.FLOAT, false, stride, 28);
    g.drawArrays(g.POINTS, 0, pi / 8);
    g.disableVertexAttribArray(loc.point.pos);
    g.disableVertexAttribArray(loc.point.col);
    g.disableVertexAttribArray(loc.point.size);
    g.disableVertexAttribArray(loc.point.kind);

    // --- the mist, over the trail, so the sparkles fade into it ----------------
    g.useProgram(mistProg);
    g.uniform2f(loc.mist.res, w, h);
    g.uniform1f(loc.mist.time, time);
    g.uniform1f(loc.mist.horizon, horizon());
    g.uniform1f(loc.mist.dpr, dpr);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindBuffer(g.ARRAY_BUFFER, mistBuf);
    g.enableVertexAttribArray(loc.mist.pos);
    g.vertexAttribPointer(loc.mist.pos, 2, g.FLOAT, false, 0, 0);
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.disableVertexAttribArray(loc.mist.pos);
  }

  function tick(now: number): void {
    if (!running || lost) return;
    const time = now / 1000;
    const dt = last ? Math.min(0.05, time - last) : 0.016;
    last = time;
    frame += 1;
    step(dt, time);
    draw(time);
    if (!shown) {
      shown = true;
      canvas.style.opacity = '1';
    }
    raf = requestAnimationFrame(tick);
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    pointer.x = e.clientX * dpr;
    pointer.y = e.clientY * dpr;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running && !lost) {
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
  };
  const ro = new ResizeObserver(() => resize());

  resize();
  findEmitters();
  // A head start, so the trail is already flowing on the first frame.
  for (let i = 0; i < 240; i++) {
    frame += 1;
    step(1 / 30, i / 30);
  }
  ro.observe(host);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  raf = requestAnimationFrame(tick);

  return {
    destroy(): void {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      // Fade the last frame out, then free the context.
      canvas.style.transition = 'opacity 0.4s ease';
      canvas.style.opacity = '0';
      setTimeout(() => {
        if (!lost) gl.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.remove();
      }, 450);
    },
  };
};

function program(gl: WebGLRenderingContext, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`shader: ${gl.getShaderInfoLog(s)}`);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`program: ${gl.getProgramInfoLog(p)}`);
  return p;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function smooth(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
