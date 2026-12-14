/* FondOf: menu tabs and the hours dial always work; everything below the reduced-motion check is the scroll show. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;

  /* ---------- menu tabs (always) ---------- */
  const menu = $('.menu');
  const panels = $$('.mp');
  const tabs = $('.tabs');
  if (menu && tabs && panels.length) {
    menu.classList.add('has-tabs');
    const btns = panels.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.textContent = p.dataset.name;
      b.id = `tab-${i}`; b.setAttribute('aria-controls', `mp-${i}`); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1;
      p.id = `mp-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      tabs.appendChild(b); return b;
    });
    const showTab = (n, animate) => {
      btns.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; });
      panels.forEach((p, i) => { p.hidden = i !== n; });
      if (animate && window.gsap && !reduce) gsap.fromTo($$('li, h3', panels[n]), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.025, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 60);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(i, true));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        showTab(n, true); btns[n].focus();
      });
    });
    showTab(0, false);
  }

  /* ---------- hours dial (always): ticks, live hand, open or closed in Hyderabad time ---------- */
  const dial = $('#dial');
  if (dial) {
    const g = $('.dial__ticks', dial);
    let t = '';
    for (let h = 0; h < 24; h++) {
      const a = (h / 24) * Math.PI * 2, r1 = h % 6 ? 90 : 87, r2 = 94;
      t += `<line x1="${(100 + Math.sin(a) * r1).toFixed(2)}" y1="${(100 - Math.cos(a) * r1).toFixed(2)}" x2="${(100 + Math.sin(a) * r2).toFixed(2)}" y2="${(100 - Math.cos(a) * r2).toFixed(2)}"/>`;
    }
    g.innerHTML = t;
    const tick = () => {
      let parts;
      try { parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()); } catch (e) { return; }
      const h = +parts.find((p) => p.type === 'hour').value % 24, m = +parts.find((p) => p.type === 'minute').value;
      const mins = h * 60 + m;
      $('#hand').style.transform = `rotate(${(mins / 1440) * 360}deg)`;
      const open = mins >= 450 && mins < 1350;
      $('#state').textContent = open ? 'Open now' : 'Closed now';
    };
    tick(); setInterval(tick, 60000);
  }

  /* ---------- scroll show ---------- */
  if (reduce || !hasGsap) return;
  const root = document.documentElement;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);
  const small = () => innerWidth < 992;

  const mnav = $('#mnav');
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : $(id);
      if (el === null) return;
      e.preventDefault();
      if (mnav) mnav.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.6, force: true });
    }));
    if (mnav) {
      mnav.addEventListener('toggle', () => (mnav.open ? lenis.stop() : lenis.start()));
      document.addEventListener('click', (e) => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) mnav.open = false; });
    }
  }

  // split headings into words (mask reveal) and the manifesto into dim words
  $$('.split').forEach((h) => {
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });
  const mani = $('#mani');
  if (mani) mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="mw">${w}</span>`).join(' ');
  gsap.set('.split .w > span, .hero__word i, .foot__word i', { y: 0, yPercent: 115 });

  gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  $$('.split').forEach((h) => {
    gsap.to($$('.w > span', h), { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* ----- preloader: an iris opens on the hero ----- */
  const n = { v: 0 };
  const numEl = $('#preN');
  const pre = $('.pre');
  const rx0 = () => (small() ? '27%' : '12%'), ry0 = () => (small() ? '24%' : '31%'), cy0 = () => (small() ? '57%' : '56%');
  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero__word i', { yPercent: 0, duration: 1.3, stagger: 0.08 }, 0)
      .fromTo('.bean', { '--rx': '0%', '--ry': '0%' }, { '--rx': rx0(), '--ry': ry0(), duration: 1.6, ease: 'expo.out' }, 0)
      .fromTo('.bean img', { scale: 1.5 }, { scale: 1.05, duration: 2.2, ease: 'power3.out' }, 0)
      .fromTo('.hero__kicker', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 1 }, 0.3)
      .fromTo('.orb', { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 1.2, stagger: 0.15, ease: 'back.out(1.6)' }, 0.6)
      .fromTo('.badge', { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.8)
      .fromTo(['.hero__sub', '.hero__hint'], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
  };
  const done = () => { if (lenis) lenis.start(); pre.style.display = 'none'; ScrollTrigger.refresh(); };
  // hide the bean until the intro draws it
  gsap.set('.bean', { '--rx': '0%', '--ry': '0%' });
  const maxR = Math.hypot(innerWidth, innerHeight) / 2 + 40;
  const preTl = gsap.timeline({ onComplete: done });
  preTl.to(n, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { numEl.textContent = Math.round(n.v); } })
    .fromTo('.pre__bean', { rotation: -25 }, { rotation: 335, duration: 1.7, ease: 'power2.inOut' }, 0)
    .to('.pre__core', { opacity: 0, scale: 0.85, duration: 0.45, ease: 'power2.in' })
    .to(pre, { '--r': maxR + 'px', duration: 1.3, ease: 'expo.inOut' }, '>-0.05')
    .call(heroIntro, null, '<0.3');

  /* ----- hero: the bean widens until the counter fills the screen ----- */
  const hero = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 1 : 1.25)), pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
  });
  const F = { immediateRender: false };
  hero.fromTo('.hero__word i', { yPercent: 0 }, { yPercent: -125, stagger: 0.05, duration: 0.5, ...F }, 0)
    .fromTo('.hero__kicker', { opacity: 1 }, { opacity: 0, duration: 0.3, ...F }, 0)
    .fromTo('.orb--a', { x: 0, y: 0, scale: 1 }, { x: () => -innerWidth * 0.55, y: -90, scale: 0.5, duration: 0.7, ...F }, 0)
    .fromTo('.orb--b', { x: 0, y: 0, scale: 1 }, { x: () => innerWidth * 0.55, y: -60, scale: 0.5, duration: 0.7, ...F }, 0)
    .fromTo(['.badge', '.hero__sub', '.hero__hint'], { opacity: 1 }, { opacity: 0, duration: 0.3, ...F }, 0)
    .fromTo('.bean', { '--rx': rx0, '--ry': ry0, '--cy': cy0 }, { '--rx': '80%', '--ry': '80%', '--cy': '50%', duration: 1, ...F }, 0.05)
    .fromTo('.bean img', { scale: 1.05 }, { scale: 1.0, duration: 1, ...F }, 0.05)
    .fromTo('.bean__veil', { opacity: 0 }, { opacity: 1, duration: 0.4, ...F }, 0.6)
    .fromTo('.bean__line', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4, ...F }, 0.7)
    .to({}, { duration: 0.35 });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const qa = gsap.quickTo('.orb--a', 'xPercent', { duration: 0.8 }), qb = gsap.quickTo('.orb--b', 'xPercent', { duration: 0.8 });
    addEventListener('pointermove', (e) => { const k = e.clientX / innerWidth - 0.5; qa(k * -22); qb(k * 26); });
    const cur = $('.cursor');
    const mx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' }), my = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); });
    $$('a, button, summary').forEach((el) => { el.addEventListener('pointerenter', () => cur.classList.add('is-big')); el.addEventListener('pointerleave', () => cur.classList.remove('is-big')); });
    $$('.nav__cta, .actions .btn').forEach((b) => {
      const bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.3); by((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
  }

  /* ----- ticker ----- */
  const track = $('.ticker__track');
  let tx = 0, boost = 0;
  ScrollTrigger.create({ onUpdate: (s) => { boost = gsap.utils.clamp(-16, 16, s.getVelocity() / 130); } });
  gsap.ticker.add(() => {
    boost *= 0.92; tx -= 0.8 + Math.abs(boost);
    const half = track.scrollWidth / 2;
    if (tx <= -half) tx += half;
    gsap.set(track, { x: tx });
  });

  /* ----- manifesto: words light up, bean turns with the scroll ----- */
  gsap.fromTo('.mw', { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.mani__text', start: 'top 82%', end: 'bottom 52%', scrub: true } });
  gsap.fromTo('.mani__bean', { rotation: -90, opacity: 0.2 }, { rotation: 90, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.mani', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ----- the lounge: horizontal reel ----- */
  const reel = $('.reel'), rtrack = $('.reel__track');
  reel.classList.add('is-pinned');
  const dist = () => Math.max(0, rtrack.scrollWidth - innerWidth + 24);
  const panelsEls = $$('.panel');
  const rn = $('#reelN');
  const slide = gsap.to(rtrack, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: reel, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { rn.textContent = String(Math.min(panelsEls.length, Math.round(s.progress * (panelsEls.length - 1)) + 1)).padStart(2, '0'); } },
  });
  panelsEls.forEach((p) => {
    gsap.fromTo($('img', p), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(p, { rotation: 2.5, y: 30 }, { rotation: 0, y: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 105%', end: 'left 60%', scrub: true } });
  });

  /* ----- signature: the camera moves across the table, one dish at a time ----- */
  const tbl = $('.table');
  const inner = $('.table__inner'), frame = $('.table__frame');
  const dots = $$('.dot', inner);
  const items = $$('.table__list li').map((li) => ({ t: $('b', li).textContent, p: $('span', li).textContent }));
  const tN = $('#tabN'), tT = $('#tabT'), tP = $('#tabP');
  tbl.classList.add('is-pinned');
  const focus = (i) => {
    const iw = inner.offsetWidth, ih = inner.offsetHeight, fw = frame.clientWidth, fh = frame.clientHeight;
    let s = 1, x, y;
    if (i < 0) { x = (fw - iw) / 2; y = (fh - ih) / 2; }
    else {
      s = small() ? 1.9 : 1.7;
      const px = parseFloat(dots[i].style.getPropertyValue('--x')) / 100, py = parseFloat(dots[i].style.getPropertyValue('--y')) / 100;
      x = gsap.utils.clamp(fw - iw * s, 0, fw / 2 - px * iw * s); y = gsap.utils.clamp(fh - ih * s, 0, fh / 2 - py * ih * s);
    }
    gsap.to(inner, { x, y, scale: s, duration: 1.1, ease: 'power3.inOut', overwrite: true, onUpdate: () => gsap.set(dots, { scale: 1 / gsap.getProperty(inner, 'scale') }) });
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    if (i >= 0) { tN.textContent = i + 1; tT.textContent = items[i].t; tP.textContent = items[i].p; }
  };
  let curStep = -2;
  gsap.set(inner, { transformOrigin: '0 0' });
  ScrollTrigger.create({
    trigger: tbl, start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 3.2 : 3.4)), pin: true, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (st) => {
      const p = st.progress, N = items.length;
      const step = p < 0.06 ? -1 : Math.min(N - 1, Math.floor(((p - 0.06) / 0.94) * N));
      if (step !== curStep) { curStep = step; focus(step); }
    },
    onRefresh: () => { if (curStep !== -2) { const c = curStep; curStep = -2; focus(c); } else { focus(-1); } },
  });
  focus(-1);

  /* ----- signature: the pizza is revealed one slice at a time ----- */
  const sl = $('.slice'), sN = $('#sliceN');
  sl.classList.add('is-pinned');
  gsap.fromTo('.slice__img img', { '--a': '0deg' }, { '--a': '360deg', ease: 'none', scrollTrigger: { trigger: sl, start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.6), pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (s) => { sN.textContent = Math.max(0, Math.min(8, Math.floor(s.progress * 8.999))); } } });
  sN.textContent = '0';

  /* ----- sips cards ----- */
  $$('.card').forEach((c, i) => {
    gsap.from(c, { y: 90, opacity: 0, rotation: i % 2 ? 3 : -3, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
    gsap.fromTo($('.card__img img', c), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ----- menu ----- */
  gsap.from('.menu__lead, .tabs', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.menu__lead', start: 'top 90%' } });
  gsap.from($$('.mp:not([hidden]) li, .mp:not([hidden]) h3'), { y: 24, opacity: 0, duration: 0.8, stagger: 0.03, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.panels', start: 'top 85%' } });

  /* ----- visit: the dial draws itself ----- */
  const arc = $('#dialArc');
  gsap.fromTo(arc, { strokeDasharray: '0 502.65' }, { strokeDasharray: '314.16 502.65', ease: 'none', scrollTrigger: { trigger: '#dial', start: 'top 85%', end: 'bottom 45%', scrub: 0.6 } });
  gsap.from('#dial', { rotation: -25, scale: 0.85, opacity: 0, duration: 1.2, ease: 'back.out(1.3)', scrollTrigger: { trigger: '#dial', start: 'top 90%' } });
  gsap.from('.visit__col > *, .facts > div', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__col', start: 'top 85%' } });

  /* ----- footer ----- */
  gsap.to('.foot__word i', { yPercent: 0, duration: 1.3, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: '.foot__word', start: 'top 92%' } });
  gsap.from('.foot__bean', { rotation: -120, scale: 0.5, opacity: 0, duration: 1.4, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  $$('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
