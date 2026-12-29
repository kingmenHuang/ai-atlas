"use strict";
const { PI, sin, cos, hypot, sqrt, abs, min, max, pow, floor, round, exp } = Math,
  TAU = 2 * PI;
let seed = 1169;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const rgba = (h, a) =>
  "rgba(" +
  parseInt(h.slice(1, 3), 16) +
  "," +
  parseInt(h.slice(3, 5), 16) +
  "," +
  parseInt(h.slice(5, 7), 16) +
  "," +
  a +
  ")";
function flare(p, x, y, w, h, col, a = 1) {
  p.save();
  p.translate(x, y);
  p.scale(w, h);
  p.globalAlpha = a;
  const b = p.createRadialGradient(0, 0, 0, 0, 0, 1);
  b.addColorStop(0, col);
  b.addColorStop(0.17, rgba(col, 0.58));
  b.addColorStop(0.42, rgba(col, 0.24));
  b.addColorStop(1, rgba(col, 0));
  p.fillStyle = b;
  p.fillRect(-1, -1, 2, 2);
  p.restore();
}
function star(p, x, y, s, col) {
  flare(p, x, y, s * 4.9, s * 4.9, col, 0.53);
  flare(p, x, y, s * 3.7, s * 0.15, col, 0.86);
  flare(p, x, y, s * 0.13, s * 3.5, col, 0.83);
  flare(p, x, y, s * 0.75, s * 0.75, "#ffffff");
}

function drawStars(ctx, w, h) {
  ctx.save();
  seed = 399;
  ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < (w * h) / 365; k++) {
    let a = random() * w,
      b = random() * h,
      s = 0.25 + random() ** 4 * 1.55;
    ctx.fillStyle = rgba(k % 3 ? "#b8d6ff" : "#efdbff", 0.09 + random() ** 2 * 0.64);
    ctx.fillRect(a, b, s, s);
    if (k % 182 === 6) star(ctx, a, b, random() * 3.5 + 1.3, "#acc9ff");
  }

  ctx.restore();
}

// Cartesian coordinates on different orbital planes. Camera looks from z = +8.
let g,
  pi = 0,
  answer = 0,
  tx,
  ty,
  roll,
  clock,
  matrix = [],
  r0 = 1,
  kf = 1;
function transform() {
  let a = tx,
    b = ty,
    cc = cos(roll),
    ss = sin(roll),
    ca = cos(a),
    sa = sin(a),
    cb = cos(b),
    sb = sin(b);
  matrix = [
    cc * cb - ss * sa * sb,
    -ss * ca,
    cc * sb + ss * sa * cb,
    ss * cb + cc * sa * sb,
    cc * ca,
    ss * sb - cc * sa * cb,
    -ca * sb,
    sa,
    ca * cb,
  ];
}
let X, Y, Z, F, vis;
function project(x, y, z) {
  let m = matrix;
  Z = x * m[6] + y * m[7] + z * m[8];
  F = kf / (8 - Z);
  X = (x * m[0] + y * m[1] + z * m[2]) * F;
  Y = (x * m[3] + y * m[4] + z * m[5]) * F;
  vis = Z > 0.125 || X * X + Y * Y >= r0 * r0;
}
let tracks = [],
  clouds = [],
  nodes = [];
seed = 92271;
for (let j = 0; j < 4; j++) {
  let count = [6100, 3900, 1900, 900][j],
    bins = Array.from({ length: 6 }, () => []);
  for (let i = 0; i < count; i++) {
    let t = random() * TAU,
      v = random(),
      e = random() - 0.5;
    let rad = [1.19 + 0.92 * v, 1.26 + 0.38 * v, 1.31 + 0.51 * v, 1.77 + 0.36 * v][j],
      tilt = [0.02, -1.0, -0.79, 0.64][j],
      h = e * e * e * (j ? 0.42 : 0.17);
    if (j === 1 || j === 2) {
      h += 0.12 * sin(4 * t + v * 6) + 0.066 * cos(6 * t + v * 1.77);
      rad += 0.081 * sin(3 * t + 4 * v);
    } else h += 0.013 * sin(9 * t + v);
    let bin = j === 0 ? [0, 1, 2, 3, 4, 5][floor(5.99 * v)] : [0, 1, 2, 3, 4, 3][floor(5.99 * v)];
    let lum = 0.2 + random() ** 2;
    bins[bin].push([rad * cos(t), h, rad * sin(t), lum * (j === 0 ? 1.42 : 1.25), random() * TAU]);
  }
  clouds.push(bins);
}
for (let i = 0; i < 135; i++) {
  let t = random() * TAU,
    a = random() * TAU,
    py = 2 * random() - 1,
    n = sqrt(1 - py * py);
  nodes.push([cos(a) * n, py, sin(a) * n, random()]);
}
let links = [];
for (let i = 0; i < nodes.length; i++)
  for (let j = 0; j < i; j++) {
    let a = nodes[i],
      b = nodes[j];
    if (hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.266) links.push([a, b]);
  }
for (let i = 0; i < 115; i++) {
  let j = i < 52 ? 0 : i < 89 ? 1 : i < 105 ? 2 : 3,
    v = random(),
    t = random() * TAU;
  tracks.push([j, v, t, j ? 1.15 + random() * 3.9 : 1.1 + random() * 5.1]);
}
function orbit(j, x, y, z) {
  const a = spin[j],
    b = inc[j],
    u = x * a[0] + z * a[1],
    v = z * a[0] - x * a[1];
  project(u, y * b[0] - v * b[1], v * b[0] + y * b[1]);
}
const spin = [],
  inc = [];
function world() {
  let P = palettes[pi][3],
    r = r0;
  g.globalCompositeOperation = "lighter";
  flare(g, 0, 0, r * 2.55, r * 2.12, P[2], 0.19);
  flare(g, -r * 0.75, -r * 0.48, r * 1.1, r * 0.95, P[0], 0.38);
  flare(g, r * 0.9, r * 0.26, r * 1.16, r * 1.04, P[4], 0.26);
  flare(g, 0, 0, r * 1.34, r * 1.34, P[1], 0.77);
  g.globalCompositeOperation = "source-over";
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.clip();
  let grd = g.createRadialGradient(r * 0.04, r * 0.035, 0, 0, 0, r);
  for (let [t, h] of [
    [0, "#060c28"],
    [0.46, "#080e2a"],
    [0.79, "#0c1133"],
    [0.92, "#172358"],
    [0.97, "#335295"],
    [1, P[1]],
  ])
    grd.addColorStop(t, h);
  g.fillStyle = grd;
  g.fillRect(-r, -r, 2 * r, 2 * r);
  g.globalCompositeOperation = "lighter";
  flare(g, -r * 0.78, -r * 0.64, r * 1.1, r * 1.26, P[0], 0.9);
  flare(g, r * 0.71, r * 0.64, r * 0.85, r * 1.15, P[4], 0.48);
  flare(g, -r * 0.67, -r * 0.76, r * 0.92, r * 0.6, P[1], 0.46);
  for (let v of nodes) {
    let a = clock * 0.06;
    project(v[0] * cos(a) + v[2] * sin(a), v[1], v[2] * cos(a) - v[0] * sin(a));
    v[4] = X;
    v[5] = Y;
    v[6] = Z;
  }
  g.lineWidth = 0.53;
  g.strokeStyle = rgba(P[1], 0.21);
  g.beginPath();
  for (let [v, u] of links)
    if (v[6] > 0.14 && u[6] > 0.14) {
      g.moveTo(v[4], v[5]);
      g.lineTo(u[4], u[5]);
    }
  g.stroke();
  for (let v of nodes)
    if (v[6] > 0.125) {
      let s = (0.36 + v[3] * 1.34) * min(1, r / 90);
      g.fillStyle = rgba(P[1], 0.25 + 0.65 * v[3]);
      g.fillRect(v[4] - s / 2, v[5] - s / 2, s, s);
      if (v[3] > 0.85) flare(g, v[4], v[5], s * 4, s * 4, P[1], 0.66);
    }
  g.restore();
  g.globalCompositeOperation = "lighter";
  g.lineWidth = 0.006 * r;
  g.strokeStyle = rgba(P[1], 0.88);
  g.beginPath();
  g.arc(0, 0, r - 0.3, 0, TAU);
  g.stroke();
  star(g, -0.69 * r, -0.724 * r, 0.065 * r, P[1]);
}

function renderPlanet(surface, s, view) {
  const { x, y, r, pitch = -0.24, yaw = 0.04, seconds = 0 } = view;
  g = surface;
  g.save();
  g.translate(x, y);
  answer = s.answer;
  pi = s.palette;
  clock = seconds;
  tx = pitch + ((s.style % 6) - 2.5) * (s.style ? 0.059 : 0);
  ty = yaw + s.style * 0.055;
  roll = -0.355 + floor(s.style / 6) * 0.125;
  r0 = r;
  kf = sqrt(63) * r0;
  transform();
  let P = palettes[pi][3],
    sz = min(1.55, max(0.68, r0 / 128));
  world();
  for (let j = 0; j < 4; j++) {
    let t = clock * [0.18, -0.138, 0.09, 0.17][j] + answer * 0.75,
      ang = [0, -1.0, -0.783, 0.657][j] + (j ? sin(answer + j * 0.9) * 0.109 : 0);
    spin[j] = [cos(t), sin(t)];
    inc[j] = [cos(ang), sin(ang)];
  }
  // Smooth orbit paths with depth-tested gaps.
  for (let i = 0; i < tracks.length + 10; i++) {
    let whole = i >= tracks.length;
    let [j, v, a, b] = whole ? [i % 4, (i - tracks.length) / 9, 0, TAU] : tracks[i];
    let radius = whole
      ? 1.61 + v * 0.68
      : [1.19 + 0.92 * v, 1.26 + 0.38 * v, 1.31 + 0.51 * v, 1.77 + 0.36 * v][j];
    let n = whole ? 175 : 86;
    let pen = false;
    g.beginPath();
    for (let l = 0; l <= n; l++) {
      let t = a + (b * l) / n,
        r = radius,
        h = 0;
      if (!whole && (j === 1 || j === 2)) {
        r += 0.081 * sin(3 * t + 4 * v);
        h += 0.12 * sin(4 * t + v * 6) + 0.066 * cos(6 * t + v * 1.77);
      }
      orbit(j, r * cos(t), h, r * sin(t));
      if (!vis) {
        pen = false;
        continue;
      }
      if (!pen) g.moveTo(X, Y);
      else g.lineTo(X, Y);
      pen = true;
    }
    g.lineWidth = whole ? 0.58 : 0.42 + 0.38 * v;
    g.strokeStyle = rgba(P[whole ? i % 6 : floor(v * 5.99)], whole ? 0.45 : j === 0 ? 0.29 : 0.21);
    g.stroke();
  }
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 6; i++) {
      let bin = clouds[j][i];
      g.fillStyle = rgba(P[i], j ? 0.78 : 0.84);
      for (let v of bin) {
        orbit(j, v[0], v[1], v[2]);
        if (!vis) continue;
        let s = v[3] * (F / r0) * sz * (0.81 + 0.2 * sin(v[4] + clock * 1.9));
        g.fillRect(X, Y, s, s);
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    let j = i % 4,
      t = i * 3.841 + clock * (0.05 + i * 0.007),
      r = 1.57 + i * 0.061;
    orbit(j, cos(t) * r, 0, sin(t) * r);
    if (!vis) continue;
    if (i % 3) {
      star(g, X, Y, ((i % 2 ? 5 : 3.2) * sz * F) / r0, P[i % 6]);
      continue;
    }
    let rr = (0.037 + (i % 5) * 0.01) * F,
      x = X,
      y = Y;
    flare(g, x, y, rr * 2.5, rr * 2.5, P[i % 6], 0.62);
    g.globalCompositeOperation = "source-over";
    let grad = g.createRadialGradient(x - rr * 0.49, y - rr * 0.5, 0.01, x, y, rr);
    grad.addColorStop(0, "#f7fbff");
    grad.addColorStop(0.21, P[i % 6]);
    grad.addColorStop(0.71, "#1d2653");
    grad.addColorStop(0.96, "#070918");
    grad.addColorStop(1, P[(i + 2) % 6]);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, rr, 0, TAU);
    g.fill();
    g.globalCompositeOperation = "lighter";
  }

  g.restore();
}
