/* FondOf motion: Lenis smooth scroll + GSAP ScrollTrigger scenes.
   Everything is visible without this file; it only adds motion. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      if (menu && menu.open) menu.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.4, force: true });
    }));
    // the open menu sheet owns the scroll
    const menu = document.querySelector('.menu');
    if (menu) {
      menu.querySelector('.menu__sheet')?.setAttribute('data-lenis-prevent', '');
      menu.addEventListener('toggle', () => (menu.open ? lenis.stop() : lenis.start()));
    }
  }

  const split = (el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    return el.querySelectorAll('.w > span');
  };
  const rise = (el, trigger = el, start = 'top 85%') => gsap.fromTo(split(el), { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 1.1, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger, start } });

  // hero: headline rises word by word, the mat opens, the rest settles in
  const heroWords = split(document.querySelector('.hero h1'));
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .fromTo(heroWords, { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 1.2, stagger: 0.08 })
    .fromTo('.hero .mat', { clipPath: 'inset(-60px -60px 100% -60px)' }, { clipPath: 'inset(-60px -60px -60px -60px)', duration: 1.5, ease: 'expo.out' }, 0.1)
    .fromTo('.hero__text > :not(h1)', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0.45);
  gsap.fromTo('.hero .mat img', { scale: 1.12, yPercent: -3 }, { scale: 1.12, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // real numbers count up
  document.querySelectorAll('.hero__meta dd').forEach((dd) => {
    const m = dd.textContent.match(/^(\d+\.\d)(K?)(.*)$/) || dd.textContent.match(/^(\d+\.\d)( from )(\d+\.\d)(K)(.*)$/);
    if (!m || !/from/.test(dd.textContent)) return;
    const [, a, , b, k, rest] = dd.textContent.match(/^(\d+\.\d)( from )(\d+\.\d)(K)(.*)$/);
    dd.innerHTML = `<span class="num">${a}</span> from <span class="num">${b}</span>${k}${rest}`;
    const [x, y] = dd.querySelectorAll('.num');
    const v = { a: 0, b: 0 };
    gsap.to(v, { a: +a, b: +b, duration: 1.8, ease: 'power2.out', delay: 0.9, onUpdate: () => { x.textContent = v.a.toFixed(1); y.textContent = v.b.toFixed(1); } });
  });

  // the room: signature scene. On a tall desktop it pins and the curtain draws across the photograph.
  const mm = gsap.matchMedia();
  mm.add('(min-width: 61rem) and (min-height: 860px)', () => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.room', start: 'top 76px', end: '+=100%', pin: true, scrub: 0.8, anticipatePin: 1 },
    });
    tl.fromTo('.room .frame', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4 })
      .fromTo('.room .frame img', { scale: 1.25 }, { scale: 1.02, duration: 1.8 }, '<')
      .fromTo(split(document.querySelector('.room h2')), { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' }, 0.5)
      .fromTo('.room .ruled > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.5, ease: 'power3.out' }, 0.9);
  });
  mm.add('(max-width: 60rem), (max-height: 859px)', () => {
    const st = { trigger: '.room .photo', start: 'top 80%' };
    gsap.fromTo('.room .frame', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: st });
    gsap.fromTo('.room .frame img', { scale: 1.25 }, { scale: 1.02, duration: 1.8, ease: 'power3.out', scrollTrigger: st });
    rise(document.querySelector('.room h2'), '.room__text', 'top 85%');
    gsap.fromTo('.room .ruled > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.room .ruled', start: 'top 88%' } });
  });

  // coffee: the strips drop onto the rail one after another, then the label settles
  rise(document.querySelector('.coffee h2'), '.coffee__head');
  gsap.fromTo('.coffee__head p', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.coffee__head', start: 'top 85%' } });
  gsap.fromTo('.strip', { '--drop': 1 }, { '--drop': 0, duration: 1.3, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.rail-strips', start: 'top 80%' } });
  gsap.fromTo('.label', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.label', start: 'top 90%' } });

  // kitchen: the photograph rises from below, the dishes slide in
  rise(document.querySelector('.kitchen h2'), '.kitchen__text');
  const kst = { trigger: '.kitchen .photo', start: 'top 80%' };
  gsap.fromTo('.kitchen .frame', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', scrollTrigger: kst });
  gsap.fromTo('.kitchen .frame img', { scale: 1.25 }, { scale: 1.02, duration: 1.9, ease: 'power3.out', scrollTrigger: kst });
  gsap.fromTo('.dishes li', { x: -28, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.09, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.dishes', start: 'top 85%' } });
  gsap.fromTo('.kitchen .note', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.kitchen .note', start: 'top 92%' } });

  // desserts: two cards deal onto the table
  rise(document.querySelector('.desserts h2'), '.desserts .container', 'top 80%');
  gsap.fromTo('.card', { y: 80, rotation: 2, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, stagger: 0.18, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.desserts .container', start: 'top 75%' } });

  // visit
  rise(document.querySelector('.visit h2'), '.visit__head');
  gsap.fromTo('.visit__head .actions', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.visit__head', start: 'top 80%' } });
  gsap.fromTo('.visit .ruled > *', { y: 28, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.visit .ruled', start: 'top 88%' } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
