/* Experimental cursor: the digits 6 and 7 that bounce up and down out of sync and trail the mouse.
   Off by default. Turn on with ?cursor=digits in the address (remembered on this browser),
   turn off with ?cursor=off. Desktop (mouse) only. */
(() => {
  const q = new URLSearchParams(location.search).get('cursor');
  if (q === 'digits') localStorage.setItem('ap-cursor', 'digits');
  if (q === 'off') localStorage.removeItem('ap-cursor');
  if (localStorage.getItem('ap-cursor') !== 'digits') return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const css = document.createElement('style');
  css.textContent = `
  html.dc, html.dc *{cursor:none!important}
  .dcur{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;display:flex;gap:2px;
    font:500 15px/1 'JetBrains Mono',ui-monospace,monospace;color:#eae6de;mix-blend-mode:difference;
    opacity:0;transition:opacity .3s;will-change:transform}
  .dcur.on{opacity:1}
  .dcur b{display:inline-block;width:.62em;text-align:center;font-weight:500;
    animation:dc-hop var(--t) cubic-bezier(.45,0,.55,1) var(--d) infinite alternate}
  @keyframes dc-hop{from{transform:translateY(calc(var(--a) * -1))}to{transform:translateY(var(--a))}}
  .dcur.press b{animation-duration:.18s!important}`;
  document.head.appendChild(css);

  const el = document.createElement('div'); el.className = 'dcur'; el.setAttribute('aria-hidden', 'true');
  // two digits, each on its own tempo, so they never hop together
  el.innerHTML = `<b style="--t:.42s;--d:0s;--a:5px">6</b><b style="--t:.57s;--d:-.21s;--a:6px">7</b>`;
  document.body.appendChild(el);
  document.documentElement.classList.add('dc');


  let mx = innerWidth / 2, my = innerHeight / 2, x = mx, y = my, seen = false;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!seen) { seen = true; x = mx; y = my; el.classList.add('on'); } }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('on'));
  document.addEventListener('pointerenter', () => seen && el.classList.add('on'));
  addEventListener('pointerdown', () => el.classList.add('press'));
  addEventListener('pointerup', () => el.classList.remove('press'));
  (function tick() {
    x += (mx - x) * .22; y += (my - y) * .22;           // soft trail behind the pointer
    const w = el.offsetWidth;
    el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - 8).toFixed(1)}px,0)`;
    requestAnimationFrame(tick);
  })();
})();
