(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const saver = !!(navigator.connection && navigator.connection.saveData);
  const FILMS = window.FILMS;
  const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  /* while a film is open the page behind it rests: videos asked to play wait here until it closes */
  const resting = new Set(), held = [];
  let quiet = false;
  /* A video that is still coming down takes the line from the one asked for next. letGo stops it, have asks for it again, at the same moment. */
  const left = new Map();
  const letGo = (v) => {
    if (v.networkState !== 2 || !v.getAttribute("src")) return false;
    left.set(v, v.currentTime); v.removeAttribute("src"); v.load(); v.classList.remove("on");
    return true;
  };
  const have = (v) => {
    if (!v.dataset.src || v.getAttribute("src")) return;
    v.src = v.dataset.src;
    if (left.get(v)) v.currentTime = left.get(v);
    left.delete(v);
  };
  const play = (v) => { if (quiet && v !== pv) { resting.add(v); return; } have(v); const p = v.play(); if (p) p.catch(() => {}); };
  const pause = (v) => { resting.delete(v); v.pause(); };
  function hush(on) {
    quiet = on;
    document.documentElement.classList.toggle("film-open", on);
    if (on) return $$("video").forEach((v) => {
      if (v === pv) return;
      if (!v.paused) { v.pause(); resting.add(v); }
      if (letGo(v)) held.push(v);
    });
    held.splice(0).forEach(have);
    const l = [...resting]; resting.clear(); l.forEach(play);
  }

  $$("[data-whatsapp]").forEach((a) => {
    a.href = "https://wa.me/918817651243?text=" + encodeURIComponent("Hi Mayank, I saw your portfolio. I have a project for you.");
    a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- film tiles ---------- */
  const order = [];
  function tile(id, eager) {
    const f = FILMS[id], el = document.createElement("article");
    order.push(id);
    el.className = "film";
    el.innerHTML =
      '<a class="frame" href="#' + id + '" data-open="' + id + '" style="--ar:' + f.ar + '">' +
      '<img alt="" src="posters/' + id + '.webp"' + (eager ? "" : ' loading="lazy"') + ' decoding="async">' +
      '<video muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" data-src="loops/' + id + '.mp4"></video>' +
      '<span class="play" aria-hidden="true"></span></a>' +
      '<div class="cap"><h4></h4><p></p><time>' + clock(f.secs) + "</time></div>";
    $(".frame", el).setAttribute("aria-label", "Play " + f.title + ", " + f.client + ", " + f.secs + " seconds");
    $("h4", el).textContent = f.title;
    $(".cap p", el).textContent = f.client;
    return el;
  }
  $$("[data-film],[data-films]").forEach((box) => {
    (box.dataset.film || box.dataset.films).split(" ").forEach((id) => box.appendChild(tile(id)));
  });

  /* A film nobody has opened for a while has to come from a far server first. So one screen before it is reached, two bytes of it are
     asked for: that makes the nearest server bring the whole file, and the film starts at once when it is opened. */
  const brought = new Set();
  function ahead(path) {
    if (brought.has(path) || !window.fetch || !/^http/.test(location.protocol)) return;
    brought.add(path);
    fetch(path, { headers: { Range: "bytes=0-1" }, cache: "no-store" }).catch(() => {});
  }
  const soon = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = e.target.dataset.open;
    soon.unobserve(e.target); ahead("films/" + id + ".mp4");
    if (!still && !saver) ahead("loops/" + id + ".mp4");
  }), { rootMargin: "100% 50%" });
  $$(".film .frame").forEach((f) => soon.observe(f));

  /* a preview starts when the visitor stays with it for a moment, not when it only flies past */
  const wait = new Map();
  const near = new IntersectionObserver((list) => list.forEach((e) => {
    const v = e.target;
    clearTimeout(wait.get(v));
    if (e.isIntersecting) wait.set(v, setTimeout(play, 200, v)); else { pause(v); letGo(v); }
  }), { rootMargin: "12% 6%", threshold: 0.01 });
  if (!still && !saver) $$(".film video").forEach((v) => { v.addEventListener("playing", () => v.classList.add("on")); near.observe(v); });

  /* ---------- the circle: a video that lives in a full stop and opens to the whole screen ---------- */
  function Iris(box, video, stop) {
    let g = { W: 1, H: 1, d: 0, x: 0, y: 0, m: 1, h: 1 };
    return {
      get g() { return g; },
      measure() {
        /* offsets, not rects: the full stop may be mid-animation */
        let x = 0, y = 0;
        for (let e = stop; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
        const d = stop.offsetWidth;
        g = { W: box.offsetWidth, H: box.offsetHeight, d: d, x: x + d / 2, y: y + d / 2 };
        g.m = Math.min(g.W, g.H); g.h = Math.hypot(g.W, g.H);
      },
      /* k: how far the full stop has grown (intro), p: how far it has opened */
      draw(k, p) {
        const base = g.d / 2 * k, r = lerp(base, g.h / 2 + 2, p);
        const s = clamp(2 * r / g.m, 0.0001, 1), t = smooth(clamp((r - base) / Math.max(1, g.m / 2 - base), 0, 1));
        const x = lerp(g.x, g.W / 2, t), y = lerp(g.y, g.H / 2, t);
        video.style.transform = "translate(" + (x - g.W / 2).toFixed(2) + "px," + (y - g.H / 2).toFixed(2) + "px) scale(" + s.toFixed(4) + ")";
        video.style.clipPath = "circle(" + (r / s).toFixed(1) + "px at 50% 50%)";
      }
    };
  }
  const tall = () => innerWidth / innerHeight < 0.8;
  const reelKind = tall() ? "tall" : "wide";
  const marks = window.REEL[reelKind];

  /* hero */
  const hero = $(".hero"), heroStick = $(".hero-stick"), heroVid = $(".iris", hero), heroStop = $(".stop", hero);
  const heroIris = Iris(heroStick, heroVid, heroStop);
  const rim = $(".rim"), rimText = $("textPath", rim), ui = $(".reel-ui");
  let grown = 0, now = -1, heroP = 0;
  heroVid.poster = "reel/reel-" + reelKind + ".webp";
  heroVid.src = heroVid.dataset.src = "reel/reel-" + reelKind + ".mp4";

  const line = $(".reel-line");
  marks.forEach((m) => {
    const b = document.createElement("button"), f = FILMS[m[0]];
    b.type = "button"; b.style.flexGrow = (m[2] - m[1]).toFixed(3);
    b.dataset.open = m[0];
    b.setAttribute("aria-label", "Play " + f.title + ", " + f.client);
    line.appendChild(b);
  });
  const bars = $$("button", line);
  function tickReel() {
    const t = heroVid.currentTime;
    let i = marks.findIndex((m) => t < m[2]);
    if (i < 0) i = marks.length - 1;
    if (heroP > 0.6) bars.forEach((b, j) => b.style.setProperty("--k", j < i ? 1 : j > i ? 0 : clamp((t - marks[i][1]) / (marks[i][2] - marks[i][1]), 0, 1).toFixed(3)));
    if (i === now) return;
    now = i;
    const f = FILMS[marks[i][0]];
    $(".reel-title b").textContent = f.title;
    $(".reel-title span").textContent = f.client;
    $("[data-reel-open]").dataset.open = heroStop.dataset.open = marks[i][0];
    ahead("films/" + marks[i][0] + ".mp4");
    rimText.textContent = f.title + ", " + f.client;
    $(".now b").textContent = f.title; $(".now span").textContent = f.client;
    if (rim.animate && !still) $("text", rim).animate([{ transform: "rotate(-26deg)", opacity: 0 }, { transform: "rotate(0)", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" });
  }

  function placeRim() {
    const g = heroIris.g, pad = Math.max(10, g.d * 0.026), size = g.d + pad * 2;
    rim.style.width = rim.style.height = size + "px";
    rim.style.transform = "translate(" + (g.x - size / 2) + "px," + (g.y - size / 2) + "px)";
    $("text", rim).style.fontSize = (clamp(g.d * 0.043, 15, 24) * 400 / size) + "px";
    $("text", rim).style.transformOrigin = "200px 200px";
    /* the timeline behind it stops short of the circle and its caption */
    const strip = $(".strip"), caption = rim.getClientRects().length ? pad + clamp(g.d * 0.043, 15, 24) : 0;
    strip.style.setProperty("--cx", g.x - strip.offsetLeft + "px"); strip.style.setProperty("--cy", g.y - strip.offsetTop + "px"); strip.style.setProperty("--cr", g.d / 2 + caption + 4 + "px");
  }

  /* the headline: a playhead runs across it and turns the outline solid. With a mouse you can scrub it again. */
  const title = $(".hero-title"), ph = $(".ph"), words = $$(".w", title);
  let T = { x: 0, y: 0, w: 1, h: 1, f: 1 };
  function measureTitle() {
    const b = heroStick.getBoundingClientRect(), r = words.map((w) => w.getBoundingClientRect());
    T = { x: r[0].left - b.left, y: r[0].top - b.top, w: Math.max(...r.map((q) => q.width)), h: r[2].bottom - r[0].top, f: parseFloat(getComputedStyle(title).fontSize) };
    ph.style.height = (T.h + T.f * 0.1).toFixed(1) + "px";
    ph.style.setProperty("--k", Math.max(12, T.f * 0.2).toFixed(1) + "px");
    cutLetters();
  }

  /* while a playhead is on the headline, "product films" shows the reel, cut to the letters. Then the letters go back to white */
  const tint = $(".run"), pen = tint.getContext("2d"), stencil = document.createElement("canvas"), first = new Image(), rows = new Image();
  let inkAt = -1, inkEnd = 0;
  if (!still) { first.onload = () => { if (inkEnd === Infinity) printFrame(); }; first.src = heroVid.poster; rows.src = "img/ink-specs.svg"; }
  function live(on) { title.classList.toggle("live", on); inkEnd = on ? Infinity : performance.now() + 1300; if (on) printFrame(); }
  function cutLetters() {
    const dpr = Math.min(2, devicePixelRatio || 1), b = tint.getBoundingClientRect(), W = Math.round(b.width * dpr), H = Math.round(b.height * dpr);
    if (!W || still) return;
    tint.width = stencil.width = W; tint.height = stencil.height = H;
    const c = stencil.getContext("2d"), text = tint.previousSibling, r = document.createRange(), y = $(".anchor", hero).getBoundingClientRect().bottom - b.top;
    c.font = "400 " + T.f * dpr + "px " + getComputedStyle(title).fontFamily;
    for (let i = 0; i < text.length; i++) {
      r.setStart(text, i); r.setEnd(text, i + 1);
      c.fillText(text.data[i], (r.getBoundingClientRect().left - b.left) * dpr, y * dpr);
    }
    printFrame();
  }
  function printFrame() {
    const film = heroVid.readyState > 1, from = film ? heroVid : first, W = tint.width, H = tint.height;
    const vw = film ? heroVid.videoWidth : first.naturalWidth, vh = film ? heroVid.videoHeight : first.naturalHeight;
    if (!vw || still) return;
    const k = Math.max(W / vw, H / vh);
    inkAt = heroVid.currentTime;
    pen.globalCompositeOperation = "copy";
    pen.drawImage(from, (vw - W / k) / 2, (vh - H / k) / 2, W / k, H / k, 0, 0, W, H);
    pen.globalCompositeOperation = "destination-in"; pen.drawImage(stencil, 0, 0);
  }
  function head(x) {
    title.style.setProperty("--ph", x.toFixed(1) + "px");
    ph.style.transform = "translate(" + (T.x + x).toFixed(1) + "px," + (T.y - T.f * 0.1).toFixed(1) + "px)";
  }
  let drawn = false;
  function solid() { drawn = true; title.classList.remove("cue"); ph.classList.remove("on"); }

  const roll = () => { if (!still && seen(hero)) play(heroVid); };
  function grow() {
    if (grown || !heroIris.g.d) return;
    if (!drawn) solid();
    const t0 = performance.now(), dur = still ? 1 : 900;
    roll();
    (function step(t) {
      const k = clamp((t - t0) / dur, 0, 1);
      grown = Math.max(0.0001, 1 - Math.pow(1 - k, 4));
      paint();
      if (k < 1) requestAnimationFrame(step); else { heroStop.style.opacity = 0; rim.classList.add("on"); $(".now").classList.add("on"); }
    })(t0);
  }

  /* the picture behind the headline: fetched after the typefaces, fades in once, and shifts a little with the mouse */
  const art = $(".hero-art"), me = new Image(907, 893);
  me.className = "me"; me.alt = ""; art.appendChild(me);
  function showArt() {
    const on = () => art.classList.add("on");
    art.classList.add("go");
    me.src = "img/hero-me" + (innerWidth > 760 ? "" : "-s") + ".webp";
    if (me.decode) me.decode().then(on, on); else on();
  }
  if (mouse && !still) {
    let ax = 0, ay = 0, bx = 0, by = 0, live = false;
    const drift = () => {
      ax += (bx - ax) * 0.07; ay += (by - ay) * 0.07;
      art.style.setProperty("--mx", ax.toFixed(3)); art.style.setProperty("--my", ay.toFixed(3));
      if (Math.abs(bx - ax) + Math.abs(by - ay) > 0.004) requestAnimationFrame(drift); else live = false;
    };
    heroStick.addEventListener("pointermove", (e) => {
      if (heroP > 0.5) return;
      bx = e.clientX / innerWidth * 2 - 1; by = e.clientY / innerHeight * 2 - 1;
      if (!live) { live = true; requestAnimationFrame(drift); }
    }, { passive: true });
  }

  /* outro */
  const outro = $(".outro"), outStick = $(".outro-stick"), outVid = $(".iris", outro);
  const outIris = Iris(outStick, outVid, $(".stop", outro));
  outVid.poster = heroVid.poster; outVid.dataset.src = heroVid.dataset.src;

  /* wipe */
  const wipe = $(".wipe"), w1 = $(".w1"), w2 = $(".w2"), card = $(".wipe-card");

  const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); };
  const seen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; };

  /* bar */
  const bar = $(".bar"), zones = $$("main > [data-tone]");
  let lastY = scrollY, barDown = 0;
  function tone() {
    const y = bar.offsetHeight / 2;
    let z = zones[0];
    for (const s of zones) { if (s.getBoundingClientRect().top <= y) z = s; }
    let t = z.dataset.tone;
    if (z === hero && heroP > 0.62) t = "film";
    if (z === wipe) t = still || progress(wipe) > 0.62 ? "paper" : "ink";
    if (z === outro && !still && progress(outro) < 0.55) t = "film";
    bar.dataset.tone = t;
    const dy = scrollY - lastY;
    if (scrollY < 80) barDown = 0; else if (Math.abs(dy) > 5) barDown = dy > 0 ? 1 : 0;
    if (Math.abs(dy) > 5 || scrollY < 80) lastY = scrollY;
    bar.classList.toggle("away", !!barDown && !still);
    bar.classList.toggle("solid", scrollY > 80 && t !== "film");
  }

  function paint() {
    if (!still) {
      if (seen(hero)) {
        heroP = smooth(clamp(progress(hero) / 0.62, 0, 1));
        if (heroP > 0.02 && !grown) grow();
        heroIris.draw(grown, heroP);
        rim.style.opacity = grown === 1 && heroP < 0.12 ? "" : 0;
        art.classList.toggle("rest", heroP > 0.9);
        const o = clamp((heroP - 0.86) / 0.14, 0, 1);
        ui.style.opacity = o; ui.style.visibility = o ? "visible" : "hidden";
      }
      if (seen(wipe)) {
        const p = progress(wipe), h = Math.hypot(innerWidth, $(".wipe-stick").offsetHeight) / 2 + 4;
        const at = (a, b) => Math.pow(clamp((p - a) / (b - a), 0, 1), 2.2) * h;
        w1.style.setProperty("--s", (at(0.02, 0.5) / 50).toFixed(3));
        w2.style.setProperty("--s", (at(0.16, 0.64) / 50).toFixed(3));
        card.style.setProperty("--c", at(0.32, 0.8).toFixed(1) + "px");
      }
      if (seen(outro)) {
        have(outVid);
        outIris.draw(1, 1 - smooth(clamp((progress(outro) - 0.08) / 0.8, 0, 1)));
      }
    }
    tone();
  }

  let asked = false;
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; paint(); }); } };
  function layout() { heroIris.measure(); outIris.measure(); measureTitle(); placeRim(); paint(); }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", layout);

  /* only play what is on screen */
  const screen = new IntersectionObserver((l) => l.forEach((e) => {
    const v = $("video", e.target);
    if (e.isIntersecting && !still) { if (e.target !== heroStick || grown) play(v); } else pause(v);
  }));
  screen.observe(heroStick); screen.observe(outStick);

  /* the playhead renders the headline, stops as the full stop, swells, and the reel opens inside it */
  function start() {
    layout(); showArt();
    if (still) {
      drawn = true;
      $(".now").classList.add("on"); grown = 1; heroIris.draw(1, 0); outIris.draw(1, 0); heroStop.style.opacity = 0; tickReel();
      return;
    }
    if (drawn) return; /* opened further down the page: the reel is out already, so the headline stays solid */
    title.classList.add("cue"); ph.classList.add("on"); head(0); live(true); roll();
    heroStop.style.opacity = 0;
    const t0 = performance.now() + 120, dur = 900;
    (function sweep(t) {
      if (drawn) return swell(0);
      const k = clamp((t - t0) / dur, 0, 1);
      head((k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2) * (T.w + T.f * 0.2));
      if (k < 1) requestAnimationFrame(sweep); else { solid(); swell(1); }
    })(t0);
  }
  function swell(drop) {
    const g = heroIris.g, a = $(".anchor", hero).getBoundingClientRect(), b = heroStick.getBoundingClientRect();
    const fs = T.f, dot = fs * 0.2, dx = a.left - b.left + fs * 0.1 + dot / 2 - g.x, dy = a.bottom - b.top - dot / 2 - g.y;
    const at = (y) => "translate(" + dx + "px," + y + "px) scale(" + dot / g.d + ")";
    heroStop.style.opacity = "";
    live(false);
    heroStop.animate([
      { transform: at(drop ? dy - T.h : dy), easing: "cubic-bezier(.5,0,.8,.4)" },
      { transform: at(dy), offset: 0.2, easing: "cubic-bezier(.7,0,.15,1)" },
      { transform: "none" }
    ], { duration: 1050 });
    setTimeout(() => {
      /* the letters are white again by now, so the reel can start over inside the circle: Audio Array first */
      if (heroVid.readyState >= 2) { if (!grown) heroVid.currentTime = 0; return grow(); }
      heroVid.addEventListener("loadeddata", grow, { once: true });
      setTimeout(grow, 900); /* slow connection: open on the still frame */
    }, 800);
  }
  /* with a mouse the headline is the reel's timeline: move along it to scrub */
  if (mouse && !still) {
    let want = null, x = 0, busy = false, aim = null, idle = 0;
    const seekReel = () => { if (aim !== null && !heroVid.seeking && heroVid.duration) { heroVid.currentTime = aim; aim = null; } };
    heroVid.addEventListener("seeked", () => { if (!busy) return; seekReel(); tickReel(); printFrame(); });
    const move = () => {
      const end = T.w + T.f * 0.2;
      if (heroP > 0.02) want = null;
      x += ((want === null ? end : want) - x) * (want === null ? 0.12 : 0.28);
      head(x);
      if (want !== null) { aim = clamp(x / end, 0, 1) * (heroVid.duration - 0.05); seekReel(); } else if (heroVid.paused) { aim = null; play(heroVid); }
      if (want === null && end - x < 1) { busy = false; live(false); solid(); return; }
      requestAnimationFrame(move);
    };
    title.addEventListener("pointermove", (e) => {
      const at = e.clientX - words[0].getBoundingClientRect().left;
      clearTimeout(idle);
      if (grown < 1 || heroP > 0.02 || at > T.w + T.f * 0.2) { want = null; return; }
      idle = setTimeout(() => { want = null; }, 1200); /* the mouse rests: let the reel run on */
      want = Math.max(0, at);
      heroVid.pause();
      if (busy) return;
      busy = true; x = T.w + T.f * 0.2;
      title.classList.add("cue"); ph.classList.add("on"); live(true); requestAnimationFrame(move);
    });
    title.addEventListener("pointerleave", () => { clearTimeout(idle); want = null; });
  }
  /* wait for the typefaces, but never longer than 1.2 s */
  const sheet = $("#type");
  const type = new Promise((r) => {
    if (!sheet || !document.fonts) return r();
    const go = () => Promise.all([document.fonts.load('40px "Special Gothic Expanded One"'), document.fonts.load('500 18px "Special Gothic"')]).then(r, r);
    if (sheet.media === "all") go(); else { sheet.addEventListener("load", go, { once: true }); sheet.addEventListener("error", r, { once: true }); }
  });
  Promise.race([type, new Promise((r) => setTimeout(r, 1200))]).then(() => { document.documentElement.classList.remove("wait"); start(); });
  /* the headline changes width when its typeface arrives: put the circle back on the full stop */
  if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe($(".l:last-child", hero)); ro.observe($(".outro-title")); }
  addEventListener("load", layout);

  $(".outro-in").addEventListener("focusin", () => { if (!still && progress(outro) < 0.9) scrollTo({ top: outro.offsetTop + outro.offsetHeight, behavior: "instant" }); });

  /* ---------- breakdown ---------- */
  const room = $(".cutroom"), cv = $(".cut-screen video"), sc = $(".tl-scroll"), btn = $("[data-cut-play]");
  const CUTS = window.CUTS, PICS = window.CUT_PICS, LEN = 32;
  let pps = 100, running = false, cut = -1, want = null, touched = false;
  (function build() {
    const add = (box, t, l, html) => { const s = document.createElement("span"); s.style.setProperty("--t", t); if (l) s.style.setProperty("--l", l.toFixed(3)); if (html) s.textContent = html; box.appendChild(s); return s; };
    for (let t = 0; t <= LEN; t += 2) add($(".tl-ruler"), t, 0, clock(t));
    window.CUT_TEXT.forEach((c) => add($(".tl-text"), c[0], c[1] - c[0], c[2]));
    PICS.slice(0, -1).forEach((t, i) => add($(".tl-pic"), t, PICS[i + 1] - t));
    window.CUT_WIPES.forEach((t) => { const i = document.createElement("i"); i.style.setProperty("--t", t); $(".tl-pic").appendChild(i); });
    const w = window.WAVE || [], n = w.length;
    if (n) {
      const up = w.map((v, i) => i + "," + (50 - v / 2)).join(" "), dn = w.map((v, i) => (n - 1 - i) + "," + (50 + w[n - 1 - i] / 2)).join(" ");
      $(".tl-wave").innerHTML = '<svg viewBox="0 0 ' + (n - 1) + ' 100" preserveAspectRatio="none"><path d="M' + up + " " + dn + 'Z"/></svg>';
    }
  })();
  const pics = $$(".tl-pic span");
  function note(t) {
    $(".cut-time").textContent = clock(t) + " of " + clock(LEN);
    let i = CUTS.length - 1; while (i && t < CUTS[i][0]) i--;
    let j = PICS.length - 2; while (j && t < PICS[j]) j--;
    if (i !== cut) { cut = i; $(".cut-note h4").textContent = CUTS[i][1]; $(".cut-text").textContent = CUTS[i][2]; }
    pics.forEach((p, k) => p.classList.toggle("on", k === j));
  }
  function seek(t) {
    want = clamp(t, 0, LEN - 0.05);
    if (cv.readyState && !cv.seeking) { cv.currentTime = want; want = null; }
  }
  cv.addEventListener("seeked", () => { if (want !== null) { cv.currentTime = want; want = null; } });
  const wake = () => { cv.preload = "auto"; have(cv); };
  cv.addEventListener("loadedmetadata", () => { if (want !== null) { cv.currentTime = want; want = null; } });
  function run(on) {
    running = on;
    btn.classList.toggle("paused", !on);
    btn.setAttribute("aria-label", on ? "Pause the breakdown" : "Play the breakdown");
    if (on) { wake(); if (cv.currentTime > LEN - 0.3) cv.currentTime = 0; play(cv); requestAnimationFrame(follow); } else pause(cv);
  }
  function follow() {
    if (!running) return;
    sc.scrollLeft = cv.currentTime * pps; note(cv.currentTime);
    requestAnimationFrame(follow);
  }
  cv.addEventListener("ended", () => run(false));
  sc.addEventListener("scroll", () => { if (running) return; const t = sc.scrollLeft / pps; if (touched) { wake(); seek(t); } note(t); }, { passive: true });
  const hold = () => { touched = true; if (running) run(false); };
  sc.addEventListener("touchstart", hold, { passive: true });
  sc.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) hold(); }, { passive: true });
  sc.addEventListener("keydown", (e) => { if (/Arrow(Left|Right)|Home|End/.test(e.key)) hold(); });
  let drag = null;
  sc.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; hold(); drag = { x: e.clientX, s: sc.scrollLeft, moved: 0 }; sc.setPointerCapture(e.pointerId); sc.classList.add("drag"); });
  sc.addEventListener("pointermove", (e) => { if (!drag) return; drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x)); sc.scrollLeft = drag.s + drag.x - e.clientX; });
  sc.addEventListener("pointerup", (e) => {
    if (!drag) return;
    if (drag.moved < 5) sc.scrollTo({ left: sc.scrollLeft + e.clientX - sc.getBoundingClientRect().left - sc.clientWidth / 2, behavior: still ? "auto" : "smooth" });
    drag = null; sc.classList.remove("drag");
  });
  sc.addEventListener("pointercancel", () => { drag = null; sc.classList.remove("drag"); });
  btn.addEventListener("click", () => { touched = true; run(!running); });
  const cutSize = () => { pps = parseFloat(getComputedStyle(room).getPropertyValue("--pps")) || 100; sc.scrollLeft = (cv.currentTime || left.get(cv) || 0) * pps; };
  addEventListener("resize", cutSize); cutSize(); note(0);
  btn.classList.add("paused"); btn.setAttribute("aria-label", "Play the breakdown");
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); ahead(cv.dataset.src); } }, { rootMargin: "100% 0px" }).observe(room);
  let stay = 0;
  new IntersectionObserver((l) => l.forEach((e) => {
    clearTimeout(stay);
    if (!e.isIntersecting) { if (running) run(false); letGo(cv); }
    else if (touched) wake();
    else if (!still && !saver) stay = setTimeout(() => { if (!quiet && !touched) run(true); }, 400);
  }), { threshold: 0.35 }).observe($(".cut-main"));

  /* ---------- player ---------- */
  const dlg = $(".player"), pv = $("video", dlg);
  let cur = null, back = null, anim = null, pushed = false, closing = false, keepY = 0;
  const beside = (d) => order[(order.indexOf(cur) + d + order.length) % order.length];
  const root = document.documentElement, back2 = () => scrollTo({ top: keepY, behavior: "instant" });
  const restore = (m) => { try { history.scrollRestoration = m; } catch (e) { /* old browser */ } };
  function freeze(on) {
    root.style.paddingRight = on ? innerWidth - root.clientWidth + "px" : "";
    root.style.overflow = on ? "hidden" : "";
  }
  function fill(id) {
    const f = FILMS[id]; cur = id;
    pv.style.setProperty("--ar", f.ar);
    pv.poster = "posters/" + id + ".webp"; pv.src = "films/" + id + ".mp4";
    pv.setAttribute("aria-label", f.title + ", " + f.client);
    $("#p-title").textContent = f.title; $(".p-client").textContent = f.client + ", " + clock(f.secs);
    $(".p-note").textContent = f.note || ""; $(".p-role").textContent = f.role || window.ROLE;
    try { history.replaceState(history.state, "", "#" + id); } catch (e) { /* file:// in some browsers */ }
    play(pv);
    ahead("films/" + beside(1) + ".mp4"); ahead("films/" + beside(-1) + ".mp4");
  }
  function iris(open, done) {
    if (still) { done && done(); return; }
    const R = Math.hypot(innerWidth, innerHeight), t0 = performance.now(), dur = open ? 560 : 380;
    dlg.classList.add("moving");
    cancelAnimationFrame(anim);
    (function step(t) {
      const k = clamp((t - t0) / dur, 0, 1), a = open ? k : 1 - k;
      dlg.style.setProperty("--r1", (R * Math.pow(clamp(a / 0.78, 0, 1), 2)).toFixed(1) + "px");
      dlg.style.setProperty("--r2", (R * Math.pow(clamp((a - 0.2) / 0.8, 0, 1), 2)).toFixed(1) + "px");
      if (k < 1) anim = requestAnimationFrame(step);
      else { dlg.classList.remove("moving"); if (open) { dlg.style.removeProperty("--r1"); dlg.style.removeProperty("--r2"); } done && done(); }
    })(t0);
  }
  function open(id, from, x, y, link) {
    back = from || null;
    dlg.style.setProperty("--x", (x === undefined ? innerWidth / 2 : x) + "px");
    dlg.style.setProperty("--y", (y === undefined ? innerHeight / 2 : y) + "px");
    dlg.style.setProperty("--r1", still ? "150vmax" : "0px"); dlg.style.setProperty("--r2", still ? "150vmax" : "0px");
    if (!dlg.open) {
      keepY = scrollY; restore("manual"); freeze(true); hush(true);
      dlg.showModal(); closing = false; pushed = false;
      if (!link) try { history.pushState({ film: 1 }, "", "#" + id); pushed = true; } catch (e) { /* file:// */ }
    }
    if (running) run(false);
    fill(id); iris(true);
    pv.focus({ preventScroll: true });
  }
  function shut() {
    if (!dlg.open || closing) return;
    if (pushed) { pushed = false; history.back(); return; }
    leave();
  }
  function leave() {
    if (!dlg.open || closing) return;
    closing = true; pv.pause(); freeze(false); back2();
    iris(false, () => dlg.close());
  }
  dlg.addEventListener("close", () => {
    closing = false; pv.pause(); pv.removeAttribute("src"); pv.load(); hush(false);
    freeze(false); back2(); setTimeout(restore, 0, "auto");
    if (FILMS[location.hash.slice(1)]) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* file:// */ }
    if (back) back.focus({ preventScroll: true });
  });
  addEventListener("popstate", () => {
    const id = location.hash.slice(1);
    if (dlg.open && !FILMS[id]) { pushed = false; leave(); } else if (!dlg.open && FILMS[id]) open(id, null, undefined, undefined, true);
  });
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]");
    if (!o) return;
    e.preventDefault();
    const r = o.getBoundingClientRect(), key = !e.clientX && !e.clientY;
    dlg.classList.toggle("by-mouse", !key);
    open(o.dataset.open, o, key ? r.left + r.width / 2 : e.clientX, key ? r.top + r.height / 2 : e.clientY);
  });
  const step = (d) => fill(beside(d));
  $$("[data-step]", dlg).forEach((b) => b.addEventListener("click", () => step(+b.dataset.step)));
  $(".player-close", dlg).addEventListener("click", shut);
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); shut(); });
  dlg.addEventListener("keydown", (e) => { dlg.classList.remove("by-mouse"); if (e.target === pv) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  const linked = location.hash.slice(1);
  if (FILMS[linked]) open(linked, null, undefined, undefined, true);

  /* ---------- red dot that follows the pointer over a film ---------- */
  const dot = $(".cursor");
  if (mouse && !still) {
    let tx = -1, ty = -1, x = 0, y = 0, s = 0, on = false, live = false;
    const loop = () => {
      x += (tx - x) * 0.24; y += (ty - y) * 0.24; s += ((on ? 1 : 0) - s) * 0.22;
      dot.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
      if (on || s > 0.004) requestAnimationFrame(loop); else { live = false; dot.style.transform = "scale(0)"; }
    };
    dot.style.transform = "scale(0)";
    const check = (el) => { on = !!(el && el.closest && el.closest(".frame,.stop[data-open]")) && !dlg.open; if (on && !live) { live = true; x = tx; y = ty; requestAnimationFrame(loop); } };
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; check(e.target); }, { passive: true });
    addEventListener("scroll", () => { if (tx >= 0) check(document.elementFromPoint(tx, ty)); }, { passive: true });
    document.addEventListener("pointerleave", () => { on = false; });
  } else document.documentElement.classList.add("no-cursor");

  /* reel clock */
  (function loop(t) {
    if (!heroVid.paused && scrollY < hero.offsetHeight) {
      if (grown) tickReel();
      if (t < inkEnd && Math.abs(heroVid.currentTime - inkAt) > 0.03) printFrame();
    }
    requestAnimationFrame(loop);
  })();
})();
