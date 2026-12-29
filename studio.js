(function () {
  "use strict";
  const $ = (s) => document.querySelector(s),
    c = $("#orb"),
    gScreen = c.getContext("2d"),
    bg = $("#ambient"),
    ctx = bg.getContext("2d");
  const info = $("#info"),
    share = $("#share");
  let s = defaults(),
    mode = 0,
    shared = false,
    tx = -0.24,
    ty = 0.04,
    zoom = 1,
    anim = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    clock = 0;
  let W, H, dpr, R;
  function size() {
    dpr = min(devicePixelRatio || 1, 1.65);
    let w = bg.clientWidth,
      h = bg.clientHeight;
    bg.width = w * dpr;
    bg.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStars(ctx, w, h);
    W = c.clientWidth;
    H = c.clientHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    R = min(W / 5.22, (H - 34) / 4.47);
    paint();
  }
  function paint() {
    if (!R || R < 1) return;
    gScreen.setTransform(dpr, 0, 0, dpr, 0, 0);
    gScreen.clearRect(0, 0, W, H);
    renderPlanet(gScreen, s, { x: W * 0.5, y: H * 0.478, r: R * zoom, pitch: tx, yaw: ty, seconds: clock });
  }
  let drag = null;
  function scale(z) {
    zoom = min(1.95, max(0.66, z));
    paint();
  }
  c.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, tx, ty };
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (!drag) return;
    ty = drag.ty + (e.clientX - drag.x) * 0.009;
    tx = drag.tx + (e.clientY - drag.y) * 0.009;
    paint();
  };
  c.onpointerup = c.onlostpointercapture = c.onpointercancel = () => (drag = null);
  c.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      scale(zoom * exp(-0.001 * e.deltaY));
    },
    { passive: false },
  );
  c.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      let a = ["ArrowRight", "ArrowUp"].includes(e.key) ? 1 : -1;
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) ty += a * 0.16;
      else tx += a * 0.16;
      paint();
    }
  };
  $("#less").onclick = () => scale(zoom / 1.13);
  $("#more").onclick = () => scale(zoom * 1.13);
  function reset() {
    tx = -0.24;
    ty = 0.04;
    zoom = 1;
    clock = 0;
    paint();
  }
  $("#home").onclick = reset;
  function pause() {
    let p = $("#pause");
    p.textContent = anim ? "Ⅱ" : "▶";
    p.title = anim ? (en ? "Pause" : "暂停自转") : en ? "Play" : "开始自转";
    p.setAttribute("aria-label", p.title);
  }
  pause();
  $("#pause").onclick = () => {
    anim = !anim;
    pause();
  };
  let last = 0;
  function tick(now) {
    if (now - last > 35) {
      if (anim && !drag && !document.hidden && !info.open && !share.open) {
        clock += min(0.09, (now - last) / 1000);
        paint();
      }
      last = now;
    }
    requestAnimationFrame(tick);
  }

  function readState() {
    const v = decodeSky(location.hash);
    s = v || defaults();
    shared = !!v;
    mode = 0;
    if (share.open) share.close();
    reset();
    refresh();
  }
  function refresh() {
    let p = palettes[s.palette],
      a = phrases[s.answer];
    document.body.style.setProperty("--tone", p[1]);
    document.body.style.setProperty("--end", p[2]);
    document.body.style.setProperty("--ink", inkFamily(s));
    $("#eyebrow").textContent =
      mode === 1
        ? en
          ? "Choose your phrase"
          : "选一句最像你的话"
        : shared && mode === 0
          ? en
            ? "2026   /   A friend’s AI planet"
            : "2026　好友的 AI 星图"
          : en
            ? "2026   /   My year with AI"
            : "2026　我的 AI 年度四字";
    $("h1").textContent = a[0];
    $("#language").href = (en ? "./" : "en.html") + (mode === 0 && !shared ? "" : encodeSky(s));
    document.body.classList.toggle("script", !!s.font);
    if (en) document.body.style.setProperty("--letters", Math.max(a[0].length, 8));
    for (const sample of $("#fonts").children) sample.textContent = a[0];
    $("#message").textContent = a[1];
    $("#editor").hidden = mode !== 1;
    $("main").classList.toggle("edit", mode === 1);
    $("#start").firstChild.nodeValue = [
      shared ? (en ? "Make mine " : "我也做一颗 ") : en ? "Make a planet " : "定制我的星球 ",
      en ? "Finish " : "完成制作 ",
      en ? "Share my planet " : "分享我的星球 ",
    ][mode];
    $("#secondary").textContent = [
      en ? "Share" : "分享星图",
      en ? "Surprise me" : "随机灵感",
      en ? "Customize" : "调整样式",
    ][mode];
    $("#tip").textContent = [
      en ? "Cards use no chats. Download below for a real report." : "网页只做卡片，不读取对话。真实年报点下方电脑下载",
      en ? "Pick a phrase, color and font. Drag to turn." : "自选样式，不读取聊天。真实年报请用电脑版",
      en ? "Only preset codes go in your link." : "分享链接只包含预设样式编号",
    ][mode];
    $("#pname").textContent = p[0];
    for (let [selector, n] of [
      ["#options", s.answer],
      ["#palettes", s.palette],
      ["#fonts", s.font],
    ]) {
      [...$(selector).children].forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    }
    paint();
  }
  phrases.forEach((a, i) => {
    let b = document.createElement("button");
    b.textContent = a[0];
    b.onclick = () => {
      s.answer = i;
      refresh();
    };
    $("#options").append(b);
  });
  palettes.forEach((p, i) => {
    let b = document.createElement("button");
    b.style.background = "linear-gradient(130deg," + p[1] + "," + p[2] + ")";
    b.setAttribute("aria-label", p[0]);
    b.title = p[0];
    b.onclick = () => {
      s.palette = i;
      refresh();
    };
    $("#palettes").append(b);
  });
  [...$("#fonts").children].forEach((btn, i) => {
    btn.setAttribute(
      "aria-label",
      i ? (en ? "Great Vibes script" : "马善政手写体") : en ? "Cinzel serif" : "站酷小薇体",
    );
    btn.title = btn.getAttribute("aria-label");
    btn.onclick = () => {
      s.font = i;
      refresh();
    };
  });
  function different(n, base) {
    return (base + 1 + floor(Math.random() * (n - 1))) % n;
  }
  $("#shuffle").onclick = () => {
    s.style = different(36, s.style);
    reset();
    refresh();
  };
  $("#start").onclick = () => {
    if (mode === 2) {
      openShare();
      return;
    }
    if (mode === 1) {
      mode = 2;
      shared = false;
      history.replaceState(null, "", encodeSky(s));
      reset();
    } else mode = 1;
    refresh();
  };
  $("#secondary").onclick = () => {
    if (mode === 0) {
      openShare();
      return;
    }
    if (mode === 2) mode = 1;
    else {
      s.answer = different(phrases.length, s.answer);
      s.palette = different(4, s.palette);
      s.style = different(36, s.style);
      reset();
    }
    refresh();
  };
  $("#learn").onclick = $("#privacy").onclick = () => info.showModal();
  const portable = $("#portable");
  function platform(mac) {
    $("#macInfo").hidden = !mac;
    $("#winInfo").hidden = mac;
    $("#pcTab").setAttribute("aria-pressed", String(!mac));
    $("#macTab").setAttribute("aria-pressed", String(mac));
  }
  $("#reportLink").onclick = async () => {
    const url = "https://kingmenhuang.github.io/ai-atlas/" + (en ? "en.html" : "") + "?download=report";
    try {
      await navigator.clipboard.writeText(url);
      $("#reportLink").textContent = en ? "Copied · open on your computer" : "已复制，请发到电脑上打开";
    } catch {
      const field = $("#manualReport");
      field.value = url;
      field.hidden = false;
      field.select();
    }
  };
  $("#pcTab").onclick = () => platform(false);
  $("#macTab").onclick = () => platform(true);
  $("#download").onclick = () => portable.showModal();
  const invite = new URLSearchParams(location.search).get("download");
  platform(invite === "mac" || (invite !== "windows" && navigator.platform.startsWith("Mac")));
  const guide = $("#guide");
  $("#prompt").onclick = async () => {
    const field = $("#promptText");
    guide.showModal();
    $("#copyStatus").textContent = "";
    try {
      await navigator.clipboard.writeText(field.value);
      $("#copyStatus").textContent = en ? "Copied. Paste into your local AI assistant." : "已复制，请粘贴到本机 AI 助手。";
    } catch {
      field.focus();
      field.select();
      $("#copyStatus").textContent = en ? "Copy the selected text manually." : "请手动复制已选中的提示词。";
    }
  };
  for (const d of [share, info, guide, portable]) {
    d.querySelector(".close").onclick = () => d.close();
    d.addEventListener("click", (e) => {
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          d.close();
      }
    });
  }
  let format = 0,
    page = 0,
    poster = $("#poster"),
    movie = $("video"),
    encoded = null,
    serial = 0,
    videoURL = "",
    videoExt = "",
    cancelMovie;
  const signature = $("#signature"), nickname = $("#nickname");
  function credit() {
    if (signature.value === "project") return "AI ATLAS · Kingmen";
    if (signature.value !== "custom") return "";
    return nickname.value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  }
  function resetCredit() {
    signature.value = "none";
    nickname.value = "";
    $("#personal").hidden = $("#projectCredit").hidden = true;
  }
  signature.onchange = () => {
    const custom = signature.value === "custom";
    $("#personal").hidden = !custom;
    $("#projectCredit").hidden = signature.value !== "project";
    if (custom) nickname.focus();
    else nickname.value = "";
    preview();
  };
  nickname.oninput = () => preview();
  const say = (t) => ($("#status").textContent = t);
  const caption = () =>
    (en ? "My year with AI: " : "我的 AI 年度四字：") +
    phrases[s.answer][0] +
    (en ? " — " : "。") +
    phrases[s.answer][1] +
    (en ? "\nWhat’s yours? #AIAtlas" : "\n你的四个字是什么？ #我的AI星图");
  const basename = () => "AI-Atlas-" + ["X", "Moments", "Note-" + (page + 1), "Story"][format];
  function clearMovie() {
    if (cancelMovie) cancelMovie();
    if (videoURL) URL.revokeObjectURL(videoURL);
    movie.pause();
    movie.removeAttribute("src");
    movie.hidden = true;
    poster.hidden = false;
    $("#saveMovie").hidden = true;
    videoURL = "";
    $("#record").textContent = en ? "Make a 12s clip" : "生成 12 秒竖屏短片";
  }
  const controls = [...$("#formats").children];
  async function preview() {
    const job = ++serial;
    encoded = null;
    clearMovie();
    $("#manual").hidden = true;
    controls.forEach((el, i) => el.setAttribute("aria-pressed", format === i));
    $("#pages").hidden = format !== 2;
    $("#pages span").textContent = page + 1 + " / 5";
    $("#film").hidden = format !== 3;
    $("#record").disabled = !window.MediaRecorder || !poster.captureStream;
    if ($("#record").disabled)
      $("#record").textContent = en ? "Still images only in this browser" : "此浏览器仅支持静态图";
    $("#native").hidden = !navigator.share;
    $("#native").disabled = true;
    $("#tweet").href =
      "https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(caption()) +
      "&url=" +
      encodeURIComponent(shareURL(s));
    $("#png").disabled = true;
    $("#png").textContent =
      format === 2
        ? (en ? "Save image " : "保存第 ") + (page + 1) + (en ? "" : " 张")
        : en
          ? "Save PNG"
          : "保存图片";
    say(en ? "Rendering…" : "正在绘制…");
    try {
      await Promise.all(
        ["AtlasBrand", en ? "AtlasRoman" : "AtlasSong", inkFamily(s)].map((font) =>
          document.fonts.load("40px " + font),
        ),
      );
      if (job !== serial) return;
      compose(poster, s, format, page, $("#qr").checked, null, false, credit());
      poster.toBlob((blob) => {
        if (job !== serial) return;
        encoded = blob;
        $("#native").disabled = false;
        $("#png").disabled = !blob;
        say(
          blob
            ? sizes[format].join(" × ") +
                "  ·  PNG" +
                (format === 3 ? (en ? " · Silent clip, no QR" : "　短片不含二维码及声音") : "")
            : en
              ? "Image unavailable. Try again."
              : "未能生成海报，请重试",
        );
      }, "image/png");
    } catch {
      say(en ? "Could not load artwork. Please reload." : "未能载入海报资源，请刷新页面重试。");
    }
  }
  function openShare() {
    resetCredit();
    share.showModal();
    page = 0;
    preview();
  }
  share.onclose = () => {
    resetCredit();
    poster.width = poster.width;
    serial++;
    clearMovie();
    encoded = null;
  };
  controls.forEach(
    (b, i) =>
      (b.onclick = () => {
        format = i;
        page = 0;
        preview();
      }),
  );
  $("#prev").onclick = () => {
    page = (page + 4) % 5;
    preview();
  };
  $("#next").onclick = () => {
    page = (page + 1) % 5;
    preview();
  };
  $("#qr").onchange = preview;
  async function copy(str) {
    try {
      await navigator.clipboard.writeText(str);
      say(en ? "Copied. Share it with a friend." : "已复制，可粘贴给朋友。");
    } catch {
      let input = $("#manual");
      input.hidden = false;
      input.value = str;
      input.focus();
      input.select();
      say(en ? "Select the text to copy it." : "请手动复制下方内容。");
    }
  }
  $("#copylink").onclick = () => copy(shareURL(s));
  $("#caption").onclick = () => copy(caption() + "\n" + shareURL(s));
  function download(url, name) {
    let link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
  }
  $("#png").onclick = () => {
    if (!encoded) return;
    let url = URL.createObjectURL(encoded);
    download(url, basename() + ".png");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    say(
      en
        ? "If needed, hold the image or use device sharing."
        : "如未开始下载，可长按预览保存或使用系统分享。",
    );
  };
  $("#native").onclick = async () => {
    let data = { title: "AI ATLAS", text: caption(), url: shareURL(s) };
    try {
      if (encoded && navigator.canShare) {
        let files = [new File([encoded], basename() + ".png", { type: "image/png" })];
        if (navigator.canShare({ ...data, files })) data.files = files;
      }
      await navigator.share(data);
    } catch (e) {
      if (e.name !== "AbortError")
        say(
          en
            ? "Try saving the image and copying the link."
            : "此应用不支持直接分享，请保存海报并复制链接。",
        );
    }
  };
  $("#saveMovie").onclick = () => {
    if (videoURL) download(videoURL, basename() + "." + videoExt);
  };
  $("#record").onclick = () => {
    clearMovie();
    const mime = ["video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp8", "video/webm"].find(
      (x) => MediaRecorder.isTypeSupported(x),
    );
    if (!mime) {
      say(en ? "Recording unavailable. Save a still image instead." : "录制不可用，请保存竖版图片。");
      return;
    }
    let stream,
      rec,
      timer,
      stopped = false;
    const btn = $("#record"),
      chunks = [];
    const finish = () => {
      clearInterval(timer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      btn.disabled = false;
      cancelMovie = null;
    };
    const fail = () => {
      stopped = true;
      finish();
      say(
        en
          ? "Interrupted. Keep this tab open or save a still image."
          : "录制中断，请保持页面在前台，或使用竖版图片。",
      );
    };
    try {
      let film = document.createElement("canvas");
      const signed = credit();
      compose(film, s, 3, 0, false, 0, false, signed);
      stream = film.captureStream(24);
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4800000 });
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onerror = fail;
      rec.onstop = () => {
        if (stopped) return;
        finish();
        if (!chunks.length) {
          fail();
          return;
        }
        videoURL = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        videoExt = rec.mimeType.includes("mp4") ? "mp4" : "webm";
        movie.src = videoURL;
        movie.hidden = false;
        poster.hidden = true;
        $("#saveMovie").hidden = false;
        btn.textContent = en ? "Record again" : "重新生成";
        say((en ? "12s silent clip · " : "12 秒静音短片 · ") + videoExt.toUpperCase() + " · 720 × 1280");
      };
      rec.start();
      btn.disabled = true;
      const begin = performance.now();
      cancelMovie = () => {
        stopped = true;
        if (rec.state !== "inactive") rec.stop();
        finish();
      };
      say(en ? "Recording locally. Keep this tab active." : "正在本机录制，请保持此页在前台。");
      timer = setInterval(() => {
        if (document.hidden) {
          cancelMovie();
          say(en ? "Stopped when the page went into the background." : "已取消后台录制。");
          return;
        }
        let now = (performance.now() - begin) / 1000;
        if (now >= 12) {
          clearInterval(timer);
          if (rec.state === "recording") rec.stop();
          return;
        }
        compose(film, s, 3, 0, false, now, false, signed);
        btn.textContent =
          (en ? "Recording · " : "生成中 · ") + Math.floor(now) + (en ? " / 12s" : " / 12 秒");
      }, 1000 / 24);
    } catch {
      fail();
    }
  };
  window.addEventListener("pagehide", () => {
    if (share.open) share.close();
    resetCredit();
  });
  window.addEventListener("hashchange", readState);
  new ResizeObserver(size).observe(c);
  readState();
  if (invite === "windows" || invite === "mac" || invite === "report") portable.showModal();
  size();
  requestAnimationFrame(tick);
})();
