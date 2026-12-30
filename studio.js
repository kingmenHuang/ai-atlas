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
    $("#cardTitle").textContent = a[0];
    const home = mode === 0 && !shared;
    $("main").classList.toggle("landing",home);
    $("#welcome").hidden = $("#firstActions").hidden = !home;
    $("#intro").hidden = $("#action").hidden = home;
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
  $("#real").onclick = () => portable.showModal();
  $("#play").onclick = () => $("#start").click();
  $("#brandHome").onclick = () => {
    history.replaceState(null, "", location.pathname);
    readState();
  };
  $("#seeSample").onclick = async () => {
    const modal = $("#sample");
    modal.showModal();
    await Promise.all(["AtlasRoman","AtlasHand","AtlasBrush"].map(f=>document.fonts.load("60px "+f).catch(()=>[])));
    if(modal.open) drawExample($("#sampleCard"));
  };
  $("#sampleReal").onclick = () => { $("#sample").close(); portable.showModal(); };
  for (const d of [share, info, guide, portable, $("#sample")]) {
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
  function drawExample(canvas){
const legends=[['长明之星','Steady Light','连续活跃至少三周','Active for at least three weeks straight'],['夜航星海','Night Voyage','凌晨输入占比达到 16%','At least 16% of inputs came before 5 am'],['群星共振','In Concert','至少四分之一的活跃日使用多种工具','Multiple tools on at least a quarter of active days'],['重返星轨','Back in Orbit','跨天续聊的会话超过 15%','Over 15% of chats span multiple days'],['拾光行者','Light Seeker','每一个有记录的日子，都留下了一点光','A little light for each active day'],['星光同行','A Year in Orbit']];
const verses=[
 ['把一件事，做成了每天的事。','Day by day, you kept the light on.'],
 ['万籁俱静的时候，想法醒了。','When the world went quiet, ideas woke up.'],
 ['一个问题，听见不同的回声。','One question, many voices.'],
 ['后来，你又回到了那个问题。','Some questions are worth coming back to.'],
 ['散落的好奇心，连成了一片星空。','Small sparks of curiosity, one sky.'],
 ['这一年，你和 AI 一起做了什么？','What did you build with AI?']
];
function surface(c,state,x,y,r,t,months){
 const P=palettes[state.palette],k=state.kind;
 if(k===5)return;
 c.save();c.translate(x,y);c.scale(r,r);
 c.save();c.beginPath();c.arc(0,0,.985,0,Math.PI*2);c.clip();
 c.globalCompositeOperation='lighter';
 c.rotate([-.36,.58,-.8,.1,-.55][k]+.09*Math.sin(t*.18));
 const glow=c.createLinearGradient(-1,0,1,.5);
 glow.addColorStop(0,P[1]+'08');glow.addColorStop(.38,P[3][2]+'65');glow.addColorStop(.7,P[2]+'44');glow.addColorStop(1,P[1]+'06');
 c.strokeStyle=glow;
 for(let j=0;j<32;j++){
  const z=j/31-.5;
  c.beginPath();c.lineWidth=j%8===0?.009:.003;
  for(let i=0;i<=90;i++){
   const a=i/45-1,b=a*3+t*.16;
   let X=a,Y=z*1.8+.14*Math.cos(b+z*3);
   if(k===1)Y=.22*Math.sin(b*2+z)+z*.62+.21*a;
   if(k===2){X=(.22+j*.026)*Math.cos(a*3.15);Y=(.22+j*.026)*Math.sin(a*3.15)*.62}
   if(k===3){X=.42*Math.cos(a*4+z*2+t*.1)+z;Y=a}
   if(k===4)Y=z*1.45+.28*Math.sin(b+z*5)*Math.cos(b*.7);
   c.lineTo(X,Y)
  }
  c.stroke()
 }
 c.restore();
 const maxMonth=months?Math.max(1,...months):1;
 for(let i=0;i<12;i++){
  const a=-Math.PI/2+i*Math.PI/6,ratio=months?Math.sqrt(months[i]/maxMonth):.52;
  c.beginPath();c.arc(0,0,1.33,a+.025,a+.498);
  c.strokeStyle=P[1]+'35';c.lineWidth=.005;c.stroke();
  if(ratio){c.beginPath();c.arc(0,0,1.33,a+.025,a+.025+.47*ratio);
   c.strokeStyle=i%3?P[2]+'99':P[1]+'da';c.lineWidth=.009;c.stroke()}
  c.beginPath();c.arc(Math.cos(a)*1.33,Math.sin(a)*1.33,i%3?.009:.019,0,Math.PI*2);c.fillStyle=P[1];c.fill()
 }
 c.restore()
}
function constellation(c,state,x,y,r,t,months){
 surface(c,state,x,y,r,t,months);
 const P=palettes[state.palette];
 c.save();c.translate(x,y);c.rotate(-.29+state.style*.018);
 for(let j=0;j<state.moons;j++){
 const a=j*2.4+.35+t*.055,R=r*(1.62+.07*j);
 c.beginPath();c.ellipse(0,0,R,R*.63,0,0,Math.PI*2);
 c.lineWidth=.004*r;c.strokeStyle=P[1]+'35';c.stroke();
 const X=R*Math.cos(a),Y=R*.63*Math.sin(a);
 flare(c,X,Y,r*.14,r*.14,P[2],.85);star(c,X,Y,r*.03,P[1]);
 }
 c.restore();
}
const dims=[[1600,900],[1080,1080],[1242,1656],[1080,1920]];
const fields=[['days','活跃天数','Active days'],['sessions','对话次数','Chats'],['n','用户输入','Inputs'],['streak','连续天数纪录','Best streak'],['ret','跨天续聊','Revisited chats'],['multi','多工具活跃日','Multi-tool days'],['tools','工具种类','Tools'],['models','可识别模型','Models'],['late','凌晨输入','Late inputs']];
function projectCard(v,ids,english){
 return fields.filter(([k])=>ids.includes(k)).slice(0,3).map(([k,a,b])=>{
 const n=k==='streak'?v.span[0]:k==='tools'?v.tools.length:k==='models'?v.models.length:v[k];
 if(!Number.isSafeInteger(n)||n<0)throw Error('metric');
 return [english?b:a,n.toLocaleString('en-US')];
 });
}
const qrBits=["00000000000000000000000000000000000000000","00000000000000000000000000000000000000000","00000000000000000000000000000000000000000","00000000000000000000000000000000000000000","00001111111001000100101110010011111110000","00001000001000101111101000100010000010000","00001011101011101101001111000010111010000","00001011101010110010110110111010111010000","00001011101011001101001111010010111010000","00001000001011000111110011100010000010000","00001111111010101010101010101011111110000","00000000000010110011000011110000000000000","00001011111001100101010000101011111000000","00001110000010011000111100010011011010000","00001101111010100001010011100000101000000","00001101110010000010100111010110111100000","00000101011001011000010000100000110010000","00001100010000101011110110010010010110000","00000010101001100000001000100110011100000","00000001100011011110100101010111011000000","00001111111011000010010000111101100010000","00001111110111110110000110010011011010000","00000101101111101011011000101111101100000","00000001110100100110001111110111111100000","00000110101111111001110110111001110000000","00001110110110100011000110010110001010000","00001000001011010001100011001011011100000","00001001000110001111001011000110111000000","00001001011101011101010100101111110010000","00000000000011100100101111101000101010000","00001111111000111011100011011010101100000","00001000001010100011101001111000111110000","00001011101010011011001010101111110110000","00001011101011101111111101011100111110000","00001011101010100110001001100011001000000","00001000001001111010101011100110111000000","00001111111011001100110000111111000100000","00000000000000000000000000000000000000000","00000000000000000000000000000000000000000","00000000000000000000000000000000000000000","00000000000000000000000000000000000000000"];
function drawCard(canvas,f,rows,english,credit,state={palette:0,answer:1,style:0,moons:0,kind:5}){
 const P=palettes[state.palette], [w,h]=dims[f],wide=f===0,sq=f===1;
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d'),x=w*(wide?.063:.5),align=wide?'left':'center';
 const cx=w*(wide?.728:.5),cy=h*(wide?.416:sq?.413:.421);
 const radius=wide?168:Math.min(w*.197,h*.139);
 c.fillStyle='#040716';c.fillRect(0,0,w,h);
 flare(c,cx,cy,w*.66,h*.6,P[3][3],.28);drawStars(c,w,h);
 for(let i=0;i<3;i++){
  c.beginPath();c.arc(cx,cy,radius*(1.51+i*.21),0,Math.PI*2);
  c.strokeStyle=P[1]+['24','19','11'][i];c.lineWidth=1.3;c.stroke();
 }
 renderPlanet(c,state,{x:cx,y:cy,r:radius,pitch:-.25,yaw:.06,seconds:1});
 constellation(c,state,cx,cy,radius,1);
 if(!wide){
  const veil=c.createLinearGradient(0,h*.50,0,h*.78);
  veil.addColorStop(0,'rgba(4,7,22,0)');veil.addColorStop(.55,'rgba(4,7,22,.82)');veil.addColorStop(1,'rgba(4,7,22,.48)');
  c.fillStyle=veil;c.fillRect(0,h*.50,w,h*.30);
 }
 function line(t,X,Y,size,color,font='Arial',a=align,limit=w*.86,bold=false){
  c.textAlign=a;c.textBaseline='middle';c.fillStyle=color;
  c.font=(bold?'bold ':'')+size+'px '+font+', "Microsoft YaHei", sans-serif';c.fillText(t,X,Y,limit);
 }
 const grad=c.createLinearGradient(w*.06,0,w*(wide?.44:.82),0);
 ['#ffffff',P[1],P[2]].forEach((v,i)=>grad.addColorStop(i/2,v));
 const gold='#ffdfac',sub='#c3d3ed';
 line(english?'2026   /   MY AI USAGE REPORT':'2026   /   AI 年度使用报告',x,h*(wide?.135:.065),wide?44:w*.044,'#edf5ff','Arial',align,w*.84,true);
 line(legends[state.kind][+english],x,h*(wide?.338:sq?.167:.158),wide?141:w*(sq?.09:.112),grad,english?'AtlasHand, Georgia':'AtlasBrush, SimSun',align,w*(wide?.406:.81));
 line(verses[state.kind][+english],x,h*(wide?.48:sq?.61:.619),wide?32:w*.032,sub,'Georgia',align,w*(wide?.41:.87));
 const base=h*(wide?.654:sq?.69:.707),gap=wide?228:w*.298;
 rows.forEach(([name,num],i)=>{
  const xx=wide?x+i*gap:x+(i-(rows.length-1)/2)*gap;
  line(num,xx,base,wide?81:w*.081,i===0?gold:P[1],'AtlasRoman, Georgia',align,gap*.91);
  line(name,xx,base+(wide?68:w*.066),wide?31:w*.031,sub,'Arial',align,gap*.95);
 });
 if(credit)line('AI ATLAS  /  KingMen',w*.95,h*(wide?.058:.021),w*.015,'#91a6ca','Georgia','right');
 const bar=Math.round(h*.80),side=Math.floor(Math.min(h*.166,w*.16)/qrBits.length)*qrBits.length;
 c.fillStyle='#080e22';c.fillRect(0,bar,w,h-bar);
 const left=Math.round(w*.063),qy=Math.round((bar+h-side)/2),qx=w-left-side;
 c.strokeStyle=P[1]+'65';c.lineWidth=1.5;c.beginPath();c.moveTo(left,bar);c.lineTo(w-left,bar);c.stroke();
 star(c,left,bar,8,P[1]);
 const y=(bar+h)/2;
 line(english?'What does your AI year look like?':'你的 AI 星球，长什么样？',left,y-w*.023,wide?40:w*.044,'#fff6df','Georgia','left',qx-left-32,true);
 line(english?'Scan for the desktop app  ·  Private by design':'扫码下载电脑版  ·  本地生成你的年报',left,y+w*.027,wide?27:w*.028,P[1],'Arial','left',qx-left-24);
 const unit=side/qrBits.length;
 c.fillStyle='#ffffff';c.fillRect(qx,qy,side,side);
 c.fillStyle='#040716';
 qrBits.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='1')c.fillRect(qx+i*unit,qy+j*unit,unit,unit)});
}

    const example={days:236,sessions:3125,models:Array(18)};
    drawCard(canvas,2,projectCard(example,["days","sessions","models"],en),en,false,{palette:0,answer:1,style:12,moons:3,kind:0});
  }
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
