(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const cfg = window.cozy || { routes: {}, assets: {}, strings: {} };
  let motionPaused = false;
  try { motionPaused = localStorage.getItem('cozy-motion') === 'off'; } catch (e) {}

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let tt;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => toastEl.classList.remove('on'), 3200);
  };

  /* ---------- dialogs: menu and cart drawer ---------- */
  document.addEventListener('click', (e) => {
    const close = e.target.closest('[data-close]');
    if (close) { const d = close.closest('dialog'); if (d) d.close(); }
    if (e.target.tagName === 'DIALOG') e.target.close();
  });
  const menuBtn = $('#menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', () => $('#menuDlg').showModal());

  /* ---------- gentle motes over the hero ---------- */
  const motes = (() => {
    const cv = $('#motes');
    if (!cv || !cv.getContext) return { pause() {} };
    const ctx = cv.getContext('2d');
    let run = false, raf = 0, vis = false, paused = motionPaused;
    const zones = [[160, 30, 560, 300], [1110, 30, 1500, 280], [200, 846, 1480, 930]];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (p, init) => {
      const z = zones[Math.random() < 0.4 ? 0 : Math.random() < 0.67 ? 1 : 2];
      Object.assign(p, { x: rnd(z[0], z[2]), y: rnd(z[1], z[3]), r: rnd(0.9, 2.3), vx: rnd(-0.07, 0.07), vy: rnd(-0.2, -0.05), max: rnd(0.25, 0.6), span: rnd(420, 900) });
      p.life = init ? rnd(0, p.span) : 0;
      return p;
    };
    const ps = Array.from({ length: 34 }, () => spawn({}, true));
    const size = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      const s = r.width / 1670 * d; ctx.setTransform(s, 0, 0, s, 0, 0);
    };
    const frame = () => {
      ctx.clearRect(0, 0, 1670, 942); ctx.fillStyle = '#F7E9CC';
      for (const p of ps) {
        p.life++; p.x += p.vx; p.y += p.vy;
        const k = p.life / p.span;
        if (k >= 1) { spawn(p); continue; }
        const a = p.max * Math.sin(Math.PI * k);
        ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        ctx.globalAlpha = a * 0.22; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (run || paused || reduce.matches || !vis) return; run = true; raf = requestAnimationFrame(frame); };
    const stop = () => { run = false; cancelAnimationFrame(raf); };
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; vis ? start() : stop(); }).observe(cv);
    reduce.addEventListener?.('change', () => { reduce.matches ? (stop(), ctx.clearRect(0, 0, 1670, 942)) : start(); });
    return { pause(v) { paused = v; if (v) { stop(); ctx.clearRect(0, 0, 1670, 942); } else start(); } };
  })();

  const motionBtn = $('#motionBtn');
  if (motionBtn) {
    const sync = () => { motionBtn.setAttribute('aria-pressed', motionPaused); motionBtn.textContent = motionPaused ? 'Play gentle motion' : 'Pause gentle motion'; };
    sync();
    motionBtn.addEventListener('click', () => {
      motionPaused = !motionPaused; motes.pause(motionPaused); sync();
      try { localStorage.setItem('cozy-motion', motionPaused ? 'off' : 'on'); } catch (e) {}
    });
  }

  /* ---------- door portal transition (decorative; navigation continues) ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-door]');
    if (!a || reduce.matches || motionPaused || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const r = a.getBoundingClientRect();
    if (!r.width) return;
    e.preventDefault();
    const o = document.createElement('div');
    o.className = 'portal';
    Object.assign(o.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', backgroundImage: `url(${cfg.assets.doorBase}door-${a.dataset.door}.webp)` });
    const v = document.createElement('div');
    v.className = 'veil';
    v.style.setProperty('--x', (r.left + r.width / 2) + 'px');
    v.style.setProperty('--y', (r.top + r.height / 2) + 'px');
    document.body.append(v, o);
    const s = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.15;
    const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
    o.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: 0.9 }], { duration: 520, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'forwards' });
    v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, fill: 'forwards' });
    const dest = a.getAttribute('href'); setTimeout(() => { location.href = dest; }, 420);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) $$('.portal,.veil').forEach((n) => n.remove()); });

  /* ---------- mobile door rail ---------- */
  const rail = $('#rail');
  if (rail) {
    const cards = $$('.dcard', rail), dots = $$('#dots button');
    const names = cards.map((c) => c.querySelector('.sr').textContent);
    const idx = () => { const c = rail.scrollLeft + rail.clientWidth / 2; let best = 0, bd = 1e9; cards.forEach((el, i) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } }); return best; };
    const go = (i) => { i = Math.max(0, Math.min(cards.length - 1, i)); rail.scrollTo({ left: cards[i].offsetLeft + cards[i].offsetWidth / 2 - rail.clientWidth / 2, behavior: reduce.matches ? 'auto' : 'smooth' }); };
    const sync = () => { const i = idx(); dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); $('#mCap').textContent = names[i]; };
    let rt;
    rail.addEventListener('scroll', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(sync); }, { passive: true });
    $('#railPrev').addEventListener('click', () => go(idx() - 1));
    $('#railNext').addEventListener('click', () => go(idx() + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    rail.addEventListener('keydown', (e) => { if (e.target !== rail) return; if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); } });
    sync();
  }

  /* ---------- quantity steppers ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.qty [data-step]');
    if (!b) return;
    const box = b.closest('.qty'), input = box.querySelector('input');
    const min = +(input.min || 1), max = input.max ? +input.max : 99;
    input.value = Math.max(min, Math.min(max, (+input.value || min) + +b.dataset.step));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* ---------- cart drawer (Shopify AJAX cart) ---------- */
  const cartDlg = $('#cartDlg');
  const refreshCart = async (open) => {
    if (!cartDlg) return;
    const res = await fetch(`${cfg.routes.cart}?section_id=cart-drawer`);
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fresh = doc.querySelector('#cartIn');
    if (fresh) $('#cartIn').replaceWith(fresh);
    const count = doc.querySelector('[data-cart-count]');
    if (count) { const n = +count.dataset.cartCount; $('#cartCount').textContent = n || ''; $('#cartBtn').setAttribute('aria-label', `Shopping bag, ${n} item${n === 1 ? '' : 's'}`); }
    if (open && !cartDlg.open) cartDlg.showModal();
  };
  const cartBtn = $('#cartBtn');
  if (cartBtn && cartDlg) cartBtn.addEventListener('click', (e) => { e.preventDefault(); refreshCart(true); });

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[action$="/cart/add"]');
    if (!form || !cartDlg || form.dataset.noAjax !== undefined) return;
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    if (btn) btn.disabled = true;
    try {
      const res = await fetch(cfg.routes.cartAdd + '.js', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const data = await res.json();
      if (!res.ok) { toast(data.description || data.message || cfg.strings.error); return; }
      toast(cfg.strings.added);
      await refreshCart(true);
    } catch (err) { toast(cfg.strings.error); }
    finally { if (btn) btn.disabled = false; }
  });

  document.addEventListener('change', async (e) => {
    const input = e.target.closest('#cartIn input[data-line]');
    if (!input) return;
    const res = await fetch(cfg.routes.cartChange + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ line: +input.dataset.line, quantity: +input.value }) });
    if (!res.ok) { const d = await res.json().catch(() => ({})); toast(d.description || cfg.strings.error); }
    refreshCart(false);
  });
  document.addEventListener('click', async (e) => {
    const rm = e.target.closest('#cartIn [data-remove]');
    if (!rm) return;
    e.preventDefault();
    await fetch(cfg.routes.cartChange + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ line: +rm.dataset.remove, quantity: 0 }) });
    refreshCart(false);
  });

  /* ---------- product page: variant picker keeps price, stock and URL in step ---------- */
  $$('[data-product-form]').forEach((root) => {
    const json = root.querySelector('script[type="application/json"][data-variants]');
    if (!json) return;
    const variants = JSON.parse(json.textContent);
    const idInput = root.querySelector('input[name="id"]');
    const priceEl = document.querySelector('[data-price]');
    const stockEl = document.querySelector('[data-stock]');
    const btn = root.querySelector('[type=submit]');
    const update = () => {
      const chosen = $$('[data-option]', root).map((f) => (f.tagName === 'SELECT' ? f.value : (f.querySelector('input:checked') || {}).value));
      const v = variants.find((x) => x.options.every((o, i) => o === chosen[i]));
      if (!v) { if (btn) { btn.disabled = true; btn.textContent = 'Unavailable'; } return; }
      idInput.value = v.id;
      if (priceEl) priceEl.textContent = v.price_formatted;
      if (stockEl) { stockEl.textContent = v.stock_text; stockEl.classList.toggle('low', !!v.low); }
      if (btn) { btn.disabled = !v.available; btn.textContent = v.available ? btn.dataset.label : 'Sold out'; }
      const url = new URL(location.href); url.searchParams.set('variant', v.id); history.replaceState(null, '', url);
    };
    root.addEventListener('change', (e) => { if (e.target.closest('[data-option]')) update(); });
  });

  /* ---------- collection filters submit on change ---------- */
  $$('form[data-filters]').forEach((f) => f.addEventListener('change', () => f.requestSubmit ? f.requestSubmit() : f.submit()));
})();
