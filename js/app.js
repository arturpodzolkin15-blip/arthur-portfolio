{
const W = window.WORKS, S = window.SITE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n, l = 2) => String(n).padStart(l, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = w => w.image || `img/${w.slug}.webp`;
// phones and slow/data-saver connections get the lighter 1280 px loops; big screens get the full-quality ones
const lite = () => innerWidth <= 820 || !!(navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || '')));
const loopSrc = w => w.loop && (lite() ? w.loop.replace(/^video\//, 'video/sm/') : w.loop);
const tc = s => { s = Math.max(0, s || 0); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}:${pad(Math.floor((s % 1) * 25))}`; };
// Inside a sandboxed preview frame third-party players are blocked: show stills there.
const PREVIEW = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 820px)').matches;

let items = W.slice(), idx = 0, busy = false;

/* ---------- preloader: fixed 4.8 s sequence (replay with #intro or "Replay intro") ----------
   0.0  stills drift up the edges in three depths; a rolling counter runs 000 → 100
   1.7  the counter rolls away, the name racks into focus letter by letter
   2.8  the name parts, the works flash through the opening window
   4.0  the window flies onto the home frame and the page lands */
const loaderTpl = $('#loader').outerHTML;
W.forEach(w => { const i = new Image(); i.src = img(w); });
const T = { name: 1700, split: 2800, land: 4000 };
let introBusy = false;
function intro() {
  if (introBusy) return; introBusy = true;
  let loader = $('#loader');
  if (!loader) { document.body.insertAdjacentHTML('afterbegin', loaderTpl); loader = $('#loader'); }
  document.body.classList.add('is-loading');

  // drifting stills: random works, lanes, speeds and start points; faster frames smear more (vertical motion blur)
  const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
  const pool = W.slice().sort(() => Math.random() - .5);
  $('.ld-drift').innerHTML = Array.from({ length: 14 }, (_, i) => {
    const near = Math.random(), sc = .55 + near * .6, dur = rnd(4.2, 9) - near * 1.8;
    const k = (1 + (9 - dur) * .12).toFixed(2), side = i % 2 ? rnd(64, 92) : rnd(2, 28);   // faster frames leave longer trails
    const src = `img/streak/${esc(pool[i % pool.length].slug)}.webp`;   // grain lives on the frame itself, masked by its shape
    return `<i class="st" style="--x:${side.toFixed(1)}vw;--s:${sc.toFixed(2)};--k:${k};--d:${dur.toFixed(2)}s;--o:${(-rnd(0, dur)).toFixed(2)}s;--src:url(${new URL(src, location.href).href})"><img src="${src}" alt=""></i>`;
  }).join('');

  // rolling counter: three digit reels
  const cols = $$('.ld-count .col');
  cols.forEach(c => c.innerHTML = Array.from({ length: 10 }, (_, n) => `<span>${n}</span>`).join(''));
  const t0 = performance.now(), ease = t => 1 - (1 - t) ** 3;
  (function count() {
    const p = Math.min(1, (performance.now() - t0) / (T.name - 250));
    const v = Math.round(ease(p) * 100), d = [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10];
    cols.forEach((c, i) => { c.style.transform = `translateY(${-d[i] * 10}%)`; });
    if (p < 1) requestAnimationFrame(count);
  })();

  const at = (ms, fn) => setTimeout(fn, ms);
  at(T.name, () => {               // counter out, name racks into focus
    loader.classList.add('named');
    $$('.ld-a, .ld-b').forEach((el, k) => {
      el.innerHTML = [...el.dataset.t].map((c, i) => `<span class="lc"><span style="animation-delay:${(k * .12 + i * .05).toFixed(2)}s">${esc(c)}</span></span>`).join('');
    });
  });
  at(T.split, () => {              // name parts, works flash through the window
    loader.classList.add('split');
    const wimg = $('.ld-win img'); let k = 0;
    const flash = setInterval(() => { wimg.src = img(W[k++ % W.length]); }, 85);
    at(T.land - T.split - 150, () => {   // last cut: the home film itself, seen only through the window
      clearInterval(flash);
      const win = $('.ld-win'), r = win.getBoundingClientRect();
      document.body.classList.add('instant');
      closeAbout(); setView('slider'); go(0, true);
      const v = $('#bg .bgl:last-child video');
      if (v) { try { v.currentTime = 0; } catch (e) {} }   // start from the frame shown in the window (no pause: it would cancel autoplay)
      bg.style.clipPath = clipTo(r, 0);
      loader.classList.add('see-through');
      win.style.visibility = 'hidden';
    });
  });
  at(T.land, () => {               // everything arrives at once: the picture opens to full screen, the page slides into place
    const r1 = $('.ld-win').getBoundingClientRect();
    loader.classList.add('land');
    document.body.classList.remove('is-loading');
    document.body.classList.add('ui-in');
    const full = { top: 0, left: 0, right: innerWidth, bottom: innerHeight };
    const open = bg.animate([{ clipPath: clipTo(r1, 0) }, { clipPath: clipTo(full, 0) }],
                            { duration: 900, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    const v = $('#bg .bgl:last-child video'); if (v) { try { v.currentTime = 0; } catch (e) {} v.play().catch(() => {}); }
    open.onfinish = () => { bg.style.clipPath = ''; open.cancel(); };
    at(700, () => loader.classList.add('gone-now'));
    at(1300, () => {
      document.body.classList.remove('instant', 'ui-in');
      loader.parentNode && loader.parentNode.removeChild(loader); introBusy = false;
      const h = location.hash.slice(1);                        // /#about or /#contact open that page (links from the 404)
      if (h === 'about' || h === 'contact') { const a = $(`nav a[data-go=${h}]`); a && a.click(); }
    });
  });
}
// clip-path that shows only the given rectangle of the screen
const clipTo = (r, rad) => `inset(${r.top.toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(innerHeight - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round ${rad}px)`;
function startIntro() {
  if (document.visibilityState !== 'visible') return document.addEventListener('visibilitychange', startIntro, { once: true });
  const go2 = () => setTimeout(intro, 150);
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([fonts, firstFrameReady()]).then(go2);
}

/* ---------- slow connection: until the first film can show, a frame drifts and bounces round the screen ---------- */
function firstFrameReady() {
  const w = items[0] || W[0], loop = loopSrc(w);
  const still = new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = img(w); });
  const film = !loop ? Promise.resolve() : new Promise(r => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    ['canplaythrough', 'loadeddata', 'error'].forEach(e => v.addEventListener(e, r, { once: true }));
    v.src = loop; v.load();
  });
  const ready = Promise.race([Promise.all([still, film]), new Promise(r => setTimeout(r, 20000))]);
  let wait = null;
  const t = setTimeout(() => { wait = slowWait(); }, 1200);       // fast connections never see it
  return ready.then(() => { clearTimeout(t); return wait && wait.stop(); });
}
function slowWait() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div'); el.id = 'wait';
  const GH = reduce ? 0 : 6, pool = W.slice().sort(() => Math.random() - .5);
  const src = w => `img/streak/${w.slug}.webp`;
  el.innerHTML = Array.from({ length: GH }, (_, i) =>
      `<i class="w-box w-ghost" style="opacity:${(.42 * (1 - i / GH) ** 1.6).toFixed(3)};filter:blur(${(1.5 + i * 1.6).toFixed(1)}px)"><img alt=""></i>`).join('') +
    `<i class="w-box w-main"><img alt=""></i><p class="w-cap mono">Loading</p>`;
  document.body.appendChild(el);
  const boxes = $$('.w-box', el), main = $('.w-main', el), cap = $('.w-cap', el);
  // only show works whose small trail image has arrived, so a slow line never flashes empty frames
  const got = [];
  (function next(j) {                              // one at a time, so they don't crowd out the film itself
    if (j >= pool.length || !el.isConnected) return;
    const i = new Image();
    i.onload = () => { got.push(i.src); if (got.length === 1) setWork(); next(j + 1); };
    i.onerror = () => next(j + 1);
    i.src = src(pool[j]);
  })(0);
  let k = 0;
  const setWork = () => { if (!got.length) return; const s = got[k++ % got.length]; boxes.forEach(b => { b.firstChild.src = s; }); };
  requestAnimationFrame(() => el.classList.add('on'));
  let bw = main.offsetWidth, bh = main.offsetHeight, run = true, raf = 0;
  let x = Math.random() * (innerWidth - bw), y = Math.random() * (innerHeight - bh - 30);
  const sp = () => Math.max(110, Math.min(220, innerWidth * .14));
  let vx = sp() * (Math.random() < .5 ? -1 : 1), vy = sp() * .72 * (Math.random() < .5 ? -1 : 1), last = performance.now();
  const hist = [], put = (e, px, py) => { e.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`; };
  const onResize = () => { bw = main.offsetWidth; bh = main.offsetHeight; vx = Math.sign(vx) * sp(); vy = Math.sign(vy) * sp() * .72; };
  addEventListener('resize', onResize);
  function tick(now) {
    if (!run) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!reduce) { x += vx * dt; y += vy * dt; } else { x = (innerWidth - bw) / 2; y = (innerHeight - bh) / 2; }
    const mx = innerWidth - bw, my = innerHeight - bh - 26; let hit = false;
    if (x <= 0) { x = 0; vx = Math.abs(vx); hit = true; } if (x >= mx) { x = mx; vx = -Math.abs(vx); hit = true; }
    if (y <= 0) { y = 0; vy = Math.abs(vy); hit = true; } if (y >= my) { y = my; vy = -Math.abs(vy); hit = true; }
    if (hit && !reduce) setWork();                                  // every bounce shows the next work, like the old DVD logo
    put(main, x, y); put(cap, x, y + bh + 10);
    hist.unshift([x, y]); if (hist.length > GH * 3 + 1) hist.pop();
    boxes.forEach((b, i) => { if (b !== main) { const h = hist[Math.min(hist.length - 1, (i + 1) * 3)]; put(b, h[0], h[1]); } });
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  return { stop: () => new Promise(r => {
    el.classList.remove('on');
    setTimeout(() => { run = false; cancelAnimationFrame(raf); removeEventListener('resize', onResize); el.parentNode && el.parentNode.removeChild(el); r(); }, 600);
  }) };
}
addEventListener('hashchange', () => { if (location.hash === '#intro') intro(); });

/* ---------- full-screen background ---------- */
const bg = $('#bg'); let bgKey = '', bgTimer = 0;
function bgEmbed(v) {
  if (!v || PREVIEW || small) return null;
  const f = document.createElement('iframe');
  f.allow = 'autoplay; fullscreen'; f.tabIndex = -1; f.title = '';
  if (v.type === 'vimeo') f.src = `https://player.vimeo.com/video/${v.id}?background=1&autoplay=1&muted=1&loop=1&dnt=1`;
  else if (v.type === 'wistia') f.src = `https://fast.wistia.net/embed/iframe/${v.id}?autoPlay=true&muted=true&silentAutoPlay=allow&endVideoBehavior=loop&playbar=false&playButton=false&smallPlayButton=false&volumeControl=false&fullscreenButton=false&settingsControl=false&controlsVisibleOnLoad=false&fitStrategy=cover`;
  else return null;
  f.onload = () => setTimeout(() => f.classList.add('ready'), 900);
  return f;
}
// w: work; live=false for quick hover changes (list view) where only stills/loops are used
// fetch the next work's still and loop ahead of time, so scrolling lands on a ready picture
const warmed = new Map();
function warm(w) {
  if (!w || warmed.has(w.slug)) return;
  const i = new Image(); i.src = img(w);
  let v = null;
  if (w.loop) { v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = loopSrc(w); v.load(); }
  warmed.set(w.slug, v);
  if (warmed.size > 3) { const [k, old] = warmed.entries().next().value; if (old) { old.removeAttribute('src'); old.load(); } warmed.delete(k); }
}
function setBg(w, live = true) {
  const key = w.slug + live; if (key === bgKey) return; bgKey = key;
  clearTimeout(bgTimer);
  const l = document.createElement('div'); l.className = 'bgl';
  // one full-screen clip; the frame in the centre is a window onto it
  l.innerHTML = live && w.loop
    ? `<video src="${esc(loopSrc(w))}" preload="auto" poster="${esc(img(w))}" muted loop playsinline autoplay></video>`
    : `<img src="${esc(img(w))}" alt="">`;
  const v = l.querySelector('video');
  if (v) {
    v.muted = v.defaultMuted = true; v.playsInline = true; v.disablePictureInPicture = true;
    v.setAttribute('webkit-playsinline', ''); v.setAttribute('disableremoteplayback', '');
    const p = v.play(); if (p) p.catch(err => {   // only a real autoplay block falls back to the still
      if (err && err.name === 'AbortError') return;
      const i = new Image(); i.src = img(w); i.alt = ''; v.replaceWith(i);
    });
  }
  bg.appendChild(l);
  requestAnimationFrame(() => requestAnimationFrame(() => l.classList.add('on')));
  // the old clip stays fully visible underneath while the new one fades in on top: no dip to the background colour
  const olds = $$('.bgl', bg).slice(0, -1);
  setTimeout(() => olds.forEach(o => o.parentNode && o.parentNode.removeChild(o)), 1600);
  if (live) warm(items[(idx + 1) % items.length]);
  // no loop file: stream the film itself muted, full screen
  if (live && !w.loop) bgTimer = setTimeout(() => { const f = bgEmbed(w.video); if (f && l.isConnected) l.appendChild(f); }, 1400);
}

/* ---------- filters + index ---------- */
$('.filters').innerHTML = [['all', 'All']].concat(Object.entries(S.categories)).map(([k, v]) => {
  const n = k === 'all' ? W.length : W.filter(w => w.cat === k).length;
  return `<button data-f="${k}" class="${k === 'all' ? 'on' : ''}">${esc(v)}<sup>${n}</sup></button>`;
}).join('');
$('.filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
  items = b.dataset.f === 'all' ? W.slice() : W.filter(w => w.cat === b.dataset.f);
  renderList(); go(0, true);
});
/* ---------- slider ---------- */
const frame = $('.frame-inner');
const swap = (sel, html) => { $(sel).innerHTML = `<span class="swap">${html}</span>`; };
let frameT = 0, frameStart = 0;

let moved = 0;
function go(n, first) {
  if (!items.length) return;
  n = (n + items.length) % items.length;
  if ((busy && !first) || (n === idx && !first)) return;
  busy = true; setTimeout(() => busy = false, reduce ? 50 : 950);
  if (!first && ++moved > 1) $('.hint').classList.add('seen');
  idx = n; const w = items[idx];

  // the frame blinks like a shutter while the clip behind it changes
  const fr0 = $('.frame'); fr0.classList.remove('cut'); void fr0.offsetWidth; fr0.classList.add('cut');

  // title: letters rise one by one
  let k = 0;
  $('.s-title').innerHTML = w.title.split(' ').map(wd => `<span class="w">${[...wd].map(c => `<span class="ch" style="--i:${k++}">${esc(c)}</span>`).join('')}</span>`).join(' ');
  $('.s-title').setAttribute('aria-label', w.title);
  swap('.m-artist', esc(w.artist ? w.artist + ' — ' + w.kind : w.kind));
  swap('.m-year', esc('Director of Photography' + (w.year ? ' · ' + w.year : '')));
  swap('.m-num', `<b>${pad(idx + 1)}</b> / ${pad(items.length)}`);
  swap('.m-client', esc(w.client === w.artist ? '' : w.client));
  $('.s-right').innerHTML = w.award ? `<img class="award ${w.award.cls ? esc(w.award.cls) : ''}" src="${esc(w.award.src)}" alt="${esc(w.award.alt)}">` : '';
  frameStart = performance.now();
  if ($('#slider').classList.contains('on')) setBg(w, true);
}

$('.frame').onclick = () => openPlayer(items, idx, $('.frame'));
let wheelLock = 0;
$('#slider').addEventListener('wheel', e => {
  e.preventDefault();
  const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  const now = Date.now(); if (now < wheelLock || Math.abs(d) < 8) return;
  wheelLock = now + 1000; go(idx + (d > 0 ? 1 : -1));
}, { passive: false });
let tx = null, ty = null;
$('#slider').addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
$('#slider').addEventListener('touchend', e => {
  if (tx == null) return;
  const dx = tx - e.changedTouches[0].clientX, dy = ty - e.changedTouches[0].clientY; tx = ty = null;
  const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
  if (Math.abs(d) > 40) go(idx + (d > 0 ? 1 : -1));
});

/* ---------- list with floating preview ---------- */
const float = $('.float'), fimg = $('.float img');
function renderList() {
  $('#list ul').innerHTML = items.map((w, i) => `
    <li data-i="${i}" style="--i:${i}" tabindex="0">
      <span class="mono dim l-num">${pad(i + 1)}</span>
      <span class="l-title">${esc(w.title)}</span>
      <span class="mono dim l-client">${esc(w.artist ? w.artist + ' · ' + w.kind : w.kind)}<br>${esc(w.client)}</span>
      <span class="mono dim l-cat">${esc(S.categories[w.cat])}</span>
    </li>`).join('');
}
renderList();
const list = $('#list');
list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) openPlayer(items, +li.dataset.i, li); });
// touch: no hover, so the background follows the row you touch, and the row nearest the middle while scrolling
const touchy = matchMedia('(hover: none)').matches;
function pickRow(li) {
  if (!li) return; $$('#list li.cur').forEach(x => x !== li && x.classList.remove('cur'));
  li.classList.add('cur'); setBg(items[+li.dataset.i], true);
}
list.addEventListener('touchstart', e => pickRow(e.target.closest('li')), { passive: true });
let lsTick = 0;
list.addEventListener('scroll', () => {
  if (!touchy || lsTick) return;
  lsTick = requestAnimationFrame(() => {
    lsTick = 0; const mid = innerHeight / 2;
    let best = null, bd = 1e9;
    $$('#list li').forEach(li => { const r = li.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = li; } });
    pickRow(best);
  });
}, { passive: true });
list.addEventListener('keydown', e => { const li = e.target.closest('li'); if (li && e.key === 'Enter') openPlayer(items, +li.dataset.i); });
// hover: no floating thumbnail, the full-screen background becomes that work's loop
let hovT = 0;
list.addEventListener('mousemove', e => {
  const li = e.target.closest('li'); if (!li || li.classList.contains('cur')) return;
  clearTimeout(hovT); hovT = setTimeout(() => pickRow(li), 90);
});

function setView(v) {
  $$('.view').forEach(x => x.classList.toggle('on', x.id === v));
  $$('.toggle button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  if (v === 'list') { const ul = $('#list ul'); ul.innerHTML = ul.innerHTML; list.scrollTop = 0; }
  else setBg(items[idx], true);
  try { localStorage.setItem('ap-view', v); } catch (e) {}
}
$('.toggle').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });

/* ---------- nav / about / contact pages ---------- */
const about = $('#about'), contactp = $('#contactp');
function openPage(el) {
  [about, contactp].forEach(p => { const on = p === el; p.classList.toggle('on', on); p.setAttribute('aria-hidden', String(!on)); });
  el.scrollTop = 0; document.body.classList.add('paged');
  const v = el.querySelector('video');
  if (v) {                                   // contact film loads only when the page is opened
    if (!v.src && v.dataset.src) { const fake = { loop: v.dataset.src }; v.src = loopSrc(fake); }
    v.muted = true; v.play().catch(() => {});
  }
}
function closeAbout() { document.body.classList.remove('paged'); [about, contactp].forEach(p => { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); }); }
// About: a small 'Scroll' cue under the hero, gone once the reader moves down
{ const more = $('#about .pg-more');
  if (more) {
    more.addEventListener('click', () => about.scrollTo({ top: $('#about .pg-body').offsetTop - 60, behavior: 'smooth' }));
    about.addEventListener('scroll', () => about.classList.toggle('read', about.scrollTop > 40), { passive: true });
  } }
const pageOpen = () => about.classList.contains('on') || contactp.classList.contains('on');
const markNav = g => $$('nav a').forEach(x => x.classList.toggle('on', x.dataset.go === g));
$$('[data-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); const g = a.dataset.go;
  if (g === 'work') { closeAbout(); closePlayer(); markNav('work'); }
  if (g === 'about') { openPage(about); markNav('about'); }
  if (g === 'contact') { openPage(contactp); markNav('contact'); }
  if (g === 'reel') openPlayer([{ slug: 'reel', title: 'Showreel', kind: 'Showreel', cat: 'film', client: S.name, credits: [['Director of Photography', S.name]], video: S.reel, image: 'img/le-cri.webp' }], 0);
}));


/* ---------- player ---------- */
const P = $('#player'), media = $('.p-media'), note = $('.p-note');
const ICON = {
  play: '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor"/></svg>',
  vol: '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5c1.3 1.6 1.3 4.4 0 6" fill="none" stroke="currentColor"/></svg>',
  mute: '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor"/></svg>'
};
let plist = [], pi = 0, api = null, idleT = 0, dur = 0;
const loadScript = src => new Promise((res, rej) => {
  if (document.querySelector(`script[src="${src}"]`)) return res();
  const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s);
});
let scrubbing = false;
// the player takes each film's own shape, so nothing is ever letter- or pillar-boxed
const setAR = r => { if (r > .3 && r < 4) media.style.setProperty('--ar', r); };
function setProgress(t, d, b) {
  if (d) dur = d;
  if (t != null && !scrubbing) { $('.p-time').textContent = tc(t); $('.p-fill').style.width = dur ? (t / dur * 100) + '%' : 0; }
  $('.p-dur').textContent = tc(dur);
  if (b != null) $('.p-buf').style.width = b * 100 + '%';
}
const setPlaying = p => { $('.p-play').innerHTML = p ? ICON.pause : ICON.play; };
const setMuted = m => { $('.p-mute').innerHTML = m ? ICON.mute : ICON.vol; P.classList.toggle('muted', !!m); };

// One adapter for every source: {toggle, seek(fraction), mute(bool), muted, destroy}
async function mount(w) {
  media.innerHTML = ''; note.classList.remove('on'); dur = 0; setProgress(0, 0, 0); api = null;
  const v = w.video || {};
  if (v.type === 'mp4') {
    const el = Object.assign(document.createElement('video'), { src: v.src, poster: img(w), playsInline: true, autoplay: true, preload: 'auto' });
    media.appendChild(el);
    el.addEventListener('timeupdate', () => setProgress(el.currentTime, el.duration, el.buffered.length ? el.buffered.end(el.buffered.length - 1) / el.duration : 0));
    el.addEventListener('play', () => setPlaying(true)); el.addEventListener('pause', () => setPlaying(false));
    el.addEventListener('ended', () => next());
    el.addEventListener('click', () => api.toggle());
    el.play().catch(() => { el.muted = true; setMuted(true); el.play().catch(() => {}); });
    return api = { toggle: () => el.paused ? el.play() : el.pause(), seek: f => el.currentTime = f * el.duration, mute: m => { el.muted = m; setMuted(m); }, get muted() { return el.muted; }, destroy: () => el.pause() };
  }
  if (PREVIEW) {
    media.innerHTML = `<img class="kb" src="${esc(img(w))}" alt="">`;
    const url = v.type === 'vimeo' ? `https://vimeo.com/${v.id}` : `https://fast.wistia.net/embed/iframe/${v.id}`;
    note.innerHTML = `Preview: the film plays here on the live site · <a href="${url}" target="_blank" rel="noopener">watch now ↗</a>`;
    note.classList.add('on'); setPlaying(false);
    return api = { toggle() {}, seek() {}, mute() {}, muted: false, destroy() {} };
  }
  if (v.type === 'vimeo') {
    await loadScript('https://player.vimeo.com/api/player.js');
    const f = document.createElement('iframe');
    f.src = `https://player.vimeo.com/video/${v.id}?autoplay=1&controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1`;
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    const shield = Object.assign(document.createElement('div'), { className: 'shield' });
    media.append(f, shield);
    const vp = new Vimeo.Player(f); let playing = true, muted = false;
    if (!w.ar) Promise.all([vp.getVideoWidth(), vp.getVideoHeight()]).then(([a, b]) => b && setAR(a / b)).catch(() => {});
    vp.on('timeupdate', d => setProgress(d.seconds, d.duration));
    vp.on('progress', d => setProgress(null, d.duration, d.percent));
    vp.on('play', () => { setPlaying(playing = true); Promise.all([vp.getMuted(), vp.getVolume()]).then(([m, v]) => setMuted(muted = m || v === 0)).catch(() => {}); });
    vp.on('volumechange', d => setMuted(muted = !!(d && (d.muted || d.volume === 0)))); vp.on('pause', () => setPlaying(playing = false));
    vp.on('ended', () => next());
    vp.play().catch(() => { vp.setMuted(true); setMuted(muted = true); vp.play().catch(() => {}); });
    shield.onclick = () => muted ? api.mute(false) : api.toggle();
    return api = { toggle: () => playing ? vp.pause() : vp.play(), seek: x => vp.getDuration().then(d => vp.setCurrentTime(x * d)), mute: m => { vp.setMuted(m); if (!m) vp.setVolume(1); setMuted(muted = m); }, get muted() { return muted; }, destroy: () => vp.destroy().catch(() => {}) };
  }
  if (v.type === 'wistia') {
    await loadScript('https://fast.wistia.com/assets/external/E-v1.js');
    const d = document.createElement('div'); d.className = `wistia_embed wistia_async_${v.id}`;
    const shield = Object.assign(document.createElement('div'), { className: 'shield' });
    media.append(d, shield);
    return new Promise(res => {
      (window._wq = window._wq || []).push({ id: v.id, options: { autoPlay: true, playbar: false, playButton: false, smallPlayButton: false, volumeControl: false, fullscreenButton: false, settingsControl: false, controlsVisibleOnLoad: false, playerColor: '0a1120', videoFoam: false, fitStrategy: 'cover' },
        onReady: wv => {
          let muted = false; if (!w.ar) try { setAR(wv.aspect()); } catch (e) {}
          wv.bind('timechange', t => setProgress(t, wv.duration()));
          wv.bind('play', () => { setPlaying(true); setMuted(muted = wv.isMuted() || wv.volume() === 0); });
          wv.bind('mutechange', m => setMuted(muted = !!m)); wv.bind('pause', () => setPlaying(false)); wv.bind('end', () => next());
          shield.onclick = () => muted ? api.mute(false) : api.toggle();
          wv.play();
          res(api = { toggle: () => wv.state() === 'playing' ? wv.pause() : wv.play(), seek: x => wv.time(x * wv.duration()), mute: m => { if (m) wv.mute(); else { wv.unmute(); wv.volume(1); } setMuted(muted = m); }, get muted() { return muted; }, destroy: () => wv.remove() });
        } });
    });
  }
}
function fill(w, i, n) {
  $('.p-count').textContent = `${pad(i + 1)} / ${pad(n)}`;
  $('.p-title').textContent = (w.artist ? w.artist + ' — ' : '') + w.title;
  $('.p-kind').textContent = w.kind;
  $('.p-ptitle').textContent = w.title;
  $('.p-panel dl').innerHTML = (w.credits || []).map(([k, v], i) => `<div class="cr" style="--i:${i}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('.p-nav').style.display = n > 1 ? '' : 'none';
}
function show(i) {
  if (api) api.destroy();
  pi = (i + plist.length) % plist.length; const w = plist[pi];
  fill(w, pi, plist.length); setAR(w.ar || 16 / 9); setMuted(false); setPlaying(true); mount(w);
}
function openPlayer(lst, i, from) {
  plist = lst; P.classList.remove('info');
  const src = from && from.offsetParent !== null ? from.getBoundingClientRect() : null;
  P.classList.add('on'); P.setAttribute('aria-hidden', 'false');
  show(i); wake();
  // zoom-in: the window itself becomes the player. From the frame, the picture starts exactly where the
  // full-screen clip already is (same scale and position), cropped to the window, then grows into the player.
  const r = media.getBoundingClientRect();
  bg.getAnimations().forEach(a => a.cancel()); media.getAnimations().forEach(a => a.cancel());
  if (src && r.width && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ease = 'cubic-bezier(.62,.02,.12,1)', D = 1700;
    let k, tx, ty, clip;
    if (from === $('.frame')) {
      const cw = Math.max(innerWidth, innerHeight * r.width / r.height), ch = cw * r.height / r.width;
      const ox = (innerWidth - cw) / 2, oy = (innerHeight - ch) / 2; k = cw / r.width;
      tx = innerWidth / 2 - (r.left + r.width / 2); ty = innerHeight / 2 - (r.top + r.height / 2);
      const l = (src.left - ox) / k, t = (src.top - oy) / k, rt = r.width - (src.right - ox) / k, bt = r.height - (src.bottom - oy) / k;
      clip = `inset(${t}px ${rt}px ${bt}px ${l}px round ${10 / k}px)`;
    } else {
      k = Math.max(src.width / r.width, src.height / r.height);
      const cx = Math.max(0, (r.width - src.width / k) / 2), cy = Math.max(0, (r.height - src.height / k) / 2);
      tx = src.left + src.width / 2 - (r.left + r.width / 2); ty = src.top + src.height / 2 - (r.top + r.height / 2);
      clip = `inset(${cy}px ${cx}px ${cy}px ${cx}px round ${2 / k}px)`;
    }
    // a still of the work on top while the film loads, so the zoom never shows a black or half-loaded box
    const w = plist[pi], cover = Object.assign(document.createElement('img'), { className: 'p-cover', src: img(w), alt: '' });
    media.appendChild(cover); setTimeout(() => { cover.classList.add('off'); setTimeout(() => cover.remove(), 900); }, D + 300);
    media.animate([{ transform: `translate(${tx}px,${ty}px) scale(${k})`, clipPath: clip },
                   { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: D, easing: ease });
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: ease, fill: 'forwards' });
    P.classList.add('zoom'); clearTimeout(openPlayer.z); openPlayer.z = setTimeout(() => P.classList.remove('zoom'), D);
  }
  clearTimeout(openPlayer.t); openPlayer.t = setTimeout(() => { if (P.classList.contains('on')) bg.style.visibility = 'hidden'; }, 1750);
}
function closePlayer() {
  if (!P.classList.contains('on')) return;
  P.classList.remove('on', 'info'); P.setAttribute('aria-hidden', 'true'); clearTimeout(openPlayer.t); bg.style.visibility = '';
  bg.getAnimations().forEach(a => a.cancel()); bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)' });
  if (api) api.destroy(); api = null;
  setTimeout(() => { if (!P.classList.contains('on')) media.innerHTML = ''; }, 600);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
const next = () => show(pi + 1), prev = () => show(pi - 1);
$('.p-close').onclick = closePlayer;
$('.p-next').onclick = next; $('.p-prev').onclick = prev;
$('.p-info').onclick = () => P.classList.toggle('info');
$('.p-play').onclick = () => api && api.toggle();
$('.p-mute').onclick = () => api && api.mute(!api.muted);
$('.p-sound').onclick = () => api && api.mute(false);
$('.p-full').onclick = () => {
  try { const f = document.fullscreenElement ? document.exitFullscreen() : P.requestFullscreen(); if (f && f.catch) f.catch(() => {}); } catch (e) {}
};
// scrub: press and drag along the timeline (mouse, pen or finger); the picture follows while you drag
(() => {
  const tr = $('.p-track'); let lastSeek = 0;
  const frac = e => { const r = tr.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
  const preview = f => { $('.p-fill').style.width = f * 100 + '%'; if (dur) $('.p-time').textContent = tc(f * dur); };
  tr.addEventListener('pointerdown', e => {
    if (!api) return; scrubbing = true; tr.setPointerCapture(e.pointerId); P.classList.add('scrub'); wake();
    const f = frac(e); preview(f); api.seek(f); lastSeek = performance.now(); e.preventDefault();
  });
  tr.addEventListener('pointermove', e => {
    if (!scrubbing) return; const f = frac(e); preview(f); wake();
    if (performance.now() - lastSeek > 120) { api && api.seek(f); lastSeek = performance.now(); }
  });
  const end = e => { if (!scrubbing) return; scrubbing = false; P.classList.remove('scrub'); api && api.seek(frac(e)); };
  tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
})();
function wake() { P.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => P.classList.add('idle'), 2600); }
P.addEventListener('mousemove', wake); P.addEventListener('touchstart', wake, { passive: true });

/* ---------- keyboard ---------- */
addEventListener('keydown', e => {
  if (P.classList.contains('on')) {
    if (e.key === 'Escape') closePlayer();
    else if (e.key === ' ') { e.preventDefault(); api && api.toggle(); }
    else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'm') api && api.mute(!api.muted);
    wake(); return;
  }
  if (pageOpen()) { if (e.key === 'Escape') { closeAbout(); markNav('work'); } return; }
  if (!$('#slider').classList.contains('on')) return;
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) go(idx + 1);
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) go(idx - 1);
  if (e.key === 'Enter' && e.target === document.body) openPlayer(items, idx);
});

/* ---------- 'Play' label that drifts after the cursor over the frame ---------- */
const cur = $('#cursor'), fr = $('.frame');
let cx = innerWidth / 2, cy = innerHeight / 2, mx = cx, my = cy, curOn = false;
addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
fr.addEventListener('mouseenter', e => { if (!curOn) { cx = e.clientX; cy = e.clientY; } curOn = true; cur.classList.add('on'); });
fr.addEventListener('mouseleave', () => { curOn = false; cur.classList.remove('on'); });
(function follow() {
  const k = reduce ? 1 : 0.09; cx += (mx - cx) * k; cy += (my - cy) * k;
  cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
  requestAnimationFrame(follow);
})();

/* ---------- Berlin time as running timecode (25 fps) ---------- */
const berlin = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
setInterval(() => { const d = new Date(); $('#tc').textContent = berlin.format(d) + ':' + pad(Math.floor(d.getMilliseconds() / 40)); }, 40);

$('[data-intro]').onclick = () => intro();
startIntro();
}
