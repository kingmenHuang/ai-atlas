"use strict";
const sizes = [
  [1600, 900],
  [1080, 1080],
  [1242, 1656],
  [1080, 1920],
];
function shareURL(state) {
  return SITE + (en ? "en.html" : "") + encodeSky(state);
}
function stampQR(ctx, url, x, y, span) {
  const q = qrcode(0, "M");
  q.addData(url);
  q.make();
  const n = q.getModuleCount(),
    unit = floor(span / (n + 8)),
    w = (n + 8) * unit;
  x = round(x + (span - w) / 2);
  y = round(y + (span - w) / 2);
  ctx.fillStyle = "#fff";
  ctx.fillRect(x, y, w, w);
  ctx.fillStyle = "#080926";
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      if (q.isDark(i, j)) ctx.fillRect(x + (j + 4) * unit, y + (i + 4) * unit, unit, unit);
}
function compose(canvas, state, format = 0, page = 0, qr = true, seconds = null, cover = false, signature = "") {
  const moving = seconds !== null,
    t = seconds ?? 0;
  const [w, h] = moving ? [720, 1280] : sizes[format],
    wide = format === 0,
    square = format === 1,
    tall = format === 3;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const p = canvas.getContext("2d"),
    [label, line, title, echo] = phrases[state.answer],
    P = palettes[state.palette];
  p.save();
  p.fillStyle = "#040612";
  p.fillRect(0, 0, w, h);
  const a = wide ? w * 0.713 : w * (moving ? 0.47 : 0.5),
    b = h * (wide ? 0.497 : square ? 0.44 : tall ? 0.48 : 0.49);
  flare(p, a, b, w * 0.73, h * 0.7, P[3][2], 0.125);
  drawStars(p, w, h);
  const R =
    (wide ? h * 0.187 : square ? w * 0.149 : w * (tall ? 0.197 : 0.174)) *
    (moving ? 0.92 + 0.08 * sin(t * 0.65) : 1);
  renderPlanet(p, state, {
    x: a,
    y: b,
    r: R,
    pitch: -0.21 + (moving ? 0.25 * sin(t * 0.75) : 0),
    yaw: moving ? t * 0.205 : 0,
    seconds: t,
  });
  const text = (str, x, y, size, family, color, align = "left", limit = w * 0.89) => {
    p.font = size + "px " + family + ", sans-serif";
    p.fillStyle = color;
    p.textAlign = align;
    p.textBaseline = "middle";
    if (en) {
      const width = p.measureText(str).width;
      if (width > limit) p.font = (size * limit) / width + "px " + family + ", serif";
    }
    p.fillText(str, x, y, limit);
  };
  const gradient = (x, y, wid, hei) => {
    const l = p.createLinearGradient(x, y, x + wid, y + hei);
    l.addColorStop(0, "#fff");
    l.addColorStop(0.4, P[1]);
    l.addColorStop(0.7, "#f5f6ff");
    l.addColorStop(1, P[2]);
    return l;
  };
  const brand = "AtlasBrand",
    song = en ? "AtlasRoman" : "AtlasSong",
    ink = inkFamily(state);
  const dim = "#b9c7e7";
  const dy = wide ? h * 0.1 : moving ? h * 0.115 : h * 0.069;
  if (cover) {
    text("AI ATLAS", w * 0.064, dy, w * 0.019, brand, "#eef4ff");
  } else if (signature) {
    // The signature is drawn only on the media, never encoded in the preset or QR.
    p.globalAlpha = 0.82;
    text(signature, w * (moving ? 0.86 : 0.935), dy, w * (wide ? 0.015 : 0.024),
      'Georgia, "Microsoft YaHei"', dim, "right", w * 0.43);
    p.globalAlpha = 1;
  }
  if (wide) {
    text(en ? "2026   /   MY AI ATLAS" : "2026   /   我的 AI 星图", w * 0.064, h * 0.313, 32, song, P[1]);
    if (cover) {
      text(
        en ? "Your year" : "你和 AI 的一年",
        w * 0.061,
        h * 0.455,
        en ? 92 : 100,
        song,
        gradient(92, 400, 635, 55),
      );
      text(en ? "with AI" : "长什么样？", w * 0.061, h * 0.61, 108, song, gradient(92, 555, 546, 65));
      text(
        en ? "One phrase. One planet." : "选一句话，做一颗星球。",
        w * 0.065,
        h * 0.754,
        37,
        song,
        "#e5eaff",
      );
    } else {
      text(label, w * 0.058, h * 0.492, 154, ink, gradient(96, 400, 636, 85), "left", w * 0.405);
      text(line, w * 0.065, h * 0.669, 35, song, "#e5eaff", "left", w * 0.42);
    }

  } else {
    const center = moving ? w * 0.47 : w * 0.5;
    let over = en ? "2026    /    MY YEAR WITH AI" : "2026    /    我的 AI 年度四字",
      main = label,
      under = line;
    if (format === 2) {
      [over, main, under] = [
        [
          en ? "2026    /    MY YEAR WITH AI" : "2026    /    我的 AI 星图",
          en ? "My AI Year" : "我的年度四字",
          en ? "Can you guess my phrase?" : "猜猜我选了哪四个字？",
        ],
        ["2026    /    01", label, line],
        ["2026    /    02", title, echo],
        ["2026    /    03", P[0], en ? "Every question lights a star." : "每次提问，点亮你的宇宙。"],
        [
          "2026    /    04",
          en ? "Your Turn" : "你的四个字",
          en ? "Scan to make a planet." : "扫码生成你的专属星球。",
        ],
      ][page];

      if (page === 4 && !qr) under = en ? "What was your year with AI like?" : "你和 AI 的一年长什么样？";
    }
    if (moving) {
      if (t < 2.5) {
        main = en ? "My AI Year" : "我的年度四字";
        under = en ? "Can you guess my phrase?" : "猜猜我选了哪四个字？";
      } else if (t > 5 && t < 8.5) {
        main = title;
        under = echo;
      } else if (t >= 8.5) {
        main = label;
        under = en ? "What’s your phrase?" : "你的四个字是什么？";
      }
    }
    const base = square ? 0.813 : tall ? 0.175 : 0.17;
    text(over, center, h * (base - (square ? 0.087 : tall ? 0.05 : 0.06)), w * 0.029, song, P[1], "center");
    text(
      main,
      center,
      h * base,
      w * (square ? 0.096 : 0.108),
      ink,
      gradient(w * 0.25, h * base, w * 0.49, 45),
      "center",
      w * (moving ? 0.77 : 0.79),
    );
    text(
      under,
      center,
      h * (square ? 0.921 : tall ? 0.766 : 0.833),
      w * 0.036,
      song,
      "#eef1ff",
      "center",
      w * (moving ? 0.79 : square && qr ? 0.6 : 0.88),
    );
    if (format === 2)
      text(
        "0" + (page + 1) + "   /   05",
        0.065 * w,
        h * (moving ? 0.826 : 0.941),
        w * 0.018,
        brand,
        dim,
      );
  }
  if (qr && !cover && !moving) {
    const gap = wide ? 24 : round(w * 0.023),
      span = round(w * (wide ? 0.103 : 0.143));
    text(en ? "Make a card" : "扫码做星球卡", w-gap-span/2, h-gap-span-12, span*.14, song, "#d9f5ff", "center", span);
    stampQR(p, shareURL(state), w - gap - span, h - gap - span, span);
  }
  p.restore();
}
