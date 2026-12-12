// Scroll and entrance animations (GSAP + ScrollTrigger).
// Everything here is skipped when GSAP is missing or the visitor prefers reduced motion,
// in which case the CSS shows all content in its final state.
(function () {
  const OTC = (window.OTC = window.OTC || {});
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Lazy images fade in once loaded (runs even without GSAP)
  $$('img.lazy').forEach(img => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
  });

  // Custom cursor on mouse devices
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && window.gsap && !OTC.reduceMotion) {
    const cursor = $('.cursor');
    const label = $('.cursor__label');
    document.documentElement.classList.add('has-cursor');
    const xTo = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
    window.addEventListener('pointermove', e => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const view = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, input, select');
      cursor.classList.toggle('is-view', !!view);
      cursor.classList.toggle('is-link', !view && !!link);
      if (view) label.textContent = view.dataset.cursor;
    });
  }

  if (!document.documentElement.classList.contains('anim')) return;

  // ---- Text splitting -------------------------------------------------------
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="word" aria-hidden="true"><span class="word__inner">${w}</span></span>`).join(' ');
    return $$('.word__inner', el);
  }
  function splitChars(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w =>
      `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="char"><span class="char__inner">${c}</span></span>`).join('')}</span>`
    ).join(' ');
    return $$('.char__inner', el);
  }

  // ---- Hero entrance (plays when the loader lifts) ---------------------------
  const heroChars = splitChars($('.wordmark__block'));
  const heroScript = $('[data-hero-script]');
  const heroLine = $('[data-hero-line]');
  gsap.set(heroChars, { yPercent: 115 });
  gsap.set(heroLine, { yPercent: 115 });
  gsap.set(heroScript, { clipPath: 'inset(-30% 100% -30% -10%)' });
  gsap.set('[data-hero]', { y: 24 });

  function heroIntro() {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 1 }, 0)
      .to(heroChars, { yPercent: 0, duration: 1.3, stagger: .045 }, .05)
      .to(heroScript, { clipPath: 'inset(-30% -10% -30% -10%)', duration: 1.5, ease: 'power3.inOut' }, .35)
      .to('.estd', { opacity: 1, y: 0, duration: 1 }, .7)
      .to(heroLine, { yPercent: 0, duration: 1.2 }, .8)
      .to('.hero__cta, .hero__meta', { opacity: 1, y: 0, duration: 1.1, stagger: .1 }, 1);
  }
  if (OTC.loaded) heroIntro(); else document.addEventListener('otc:loaded', heroIntro, { once: true });

  // Hero content drifts up and fades as you scroll away
  gsap.to('.hero__content', {
    yPercent: -18, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // ---- Nav: hide on scroll down, show on scroll up --------------------------
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', self.direction === 1 && y > innerHeight * .7);
    }
  });

  // ---- Headings: words rise out of a mask -----------------------------------
  $$('[data-split="words"]').forEach(el => {
    const words = splitWords(el);
    gsap.from(words, {
      yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: .07,
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });
  $$('[data-split="chars"]').forEach(el => {
    if (el.closest('.hero')) return;
    const chars = splitChars(el);
    gsap.from(chars, {
      yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: .05,
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  // ---- Generic fade-up and clip reveals -------------------------------------
  $$('[data-reveal]:not([data-reveal="clip"])').forEach(el => {
    gsap.fromTo(el, { opacity: 0, y: 50 }, {
      opacity: 1, y: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });
  $$('[data-reveal="clip"]').forEach(el => {
    const img = $('img', el);
    // the window opens with the scroll itself, so it is never caught half-drawn
    // keep the clip's corner radius equal to the element's own, so the top corners stay as round as the bottom ones
    const r = getComputedStyle(el).borderTopLeftRadius;
    gsap.fromTo(el, { clipPath: `inset(14% 12% 14% 12% round ${r})` }, {
      clipPath: `inset(0% 0% 0% 0% round ${r})`, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 35%', scrub: .6 }
    });
    if (img) gsap.fromTo(img, { scale: 1.22, yPercent: -6 }, {
      scale: 1.16, yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // ---- Manifesto: photo grows from between the words ------------------------
  const manifesto = $('.manifesto');
  if (manifesto) {
    gsap.set('.manifesto__caption', { xPercent: -50, y: 40 });
    // the photo starts as a small window: wider on phones so it still reads
    const startClip = () => innerWidth < 600 ? 'inset(34% 16% 34% 16% round 18px)'
      : innerWidth < 1024 ? 'inset(30% 26% 30% 26% round 22px)' : 'inset(30% 36% 30% 36% round 24px)';
    gsap.timeline({
      scrollTrigger: { trigger: manifesto, start: 'top top', end: '+=150%', pin: true, scrub: 1, invalidateOnRefresh: true }
    })
      .fromTo('.manifesto__media',
        { clipPath: startClip },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 }, 0)
      .fromTo('.manifesto__media img', { scale: 1.35 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .to('.manifesto__left', { xPercent: -130, ease: 'none', duration: 1 }, 0)
      .to('.manifesto__right', { xPercent: 130, ease: 'none', duration: 1 }, 0)
      .to('.manifesto__caption', { opacity: 1, y: 0, duration: .35, ease: 'power2.out' }, .75);
  }

  // ---- Race bibs: dealt onto the table --------------------------------------
  const tilts = [-7, 5, -4, 6];
  gsap.set('[data-bib]', { y: 140, rotate: i => tilts[i % 4] });
  ScrollTrigger.batch('[data-bib]', {
    start: 'top 90%', once: true,
    onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: .12 })
  });

  // ---- Quote: each word fills in as you scroll ------------------------------
  $$('[data-fill]').forEach(el => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map(w => `<span class="fill-word" aria-hidden="true">${w}</span>`).join(' ');
    gsap.to($$('.fill-word', el), {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true }
    });
  });

  // ---- Moments: horizontal scroll on desktop --------------------------------
  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    const track = $('.moments__track');
    const distance = () => track.scrollWidth - innerWidth;
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: '.moments', start: 'top top', end: () => '+=' + distance(),
        pin: true, scrub: 1, invalidateOnRefresh: true
      }
    });
    $$('.tile__img img', track).forEach(img => {
      gsap.fromTo(img, { xPercent: -9 }, {
        xPercent: 0, ease: 'none',
        scrollTrigger: { trigger: img.closest('.tile'), containerAnimation: slide, start: 'left right', end: 'right left', scrub: true }
      });
    });
  });

  // ---- First run: background parallax and track lanes drawing in ------------
  $$('[data-parallax]').forEach(el => {
    gsap.fromTo(el, { yPercent: -8 }, {
      yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  $$('.first__lanes path').forEach((p, i) => {
    const len = p.getTotalLength();
    gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '.first', start: 'top 80%', end: 'center 40%', scrub: 1 + i * .3 }
    });
  });

  // ---- Sponsors -------------------------------------------------------------
  gsap.set('[data-logo]', { y: 60, scale: .94 });
  ScrollTrigger.batch('[data-logo]', {
    start: 'top 90%', once: true,
    onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'expo.out', stagger: .1 })
  });

  // ---- Footer logo rises in and wipes open -----------------------------------
  gsap.fromTo('.footer__logo',
    { yPercent: 30, opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' },
    { yPercent: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: '.footer__mark', start: 'top 95%' } });

  // ---- Marquees: speed up with scroll velocity, flip with direction ---------
  const marquees = $$('.marquee').map(m => {
    const rev = m.classList.contains('reverse');
    return gsap.fromTo($('.marquee__track', m), { xPercent: rev ? -50 : 0 }, { xPercent: rev ? 0 : -50, duration: 32, ease: 'none', repeat: -1 });
  });
  let dir = 1;
  ScrollTrigger.create({
    onUpdate(self) {
      dir = self.direction;
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 220, 7);
      marquees.forEach(t => {
        gsap.to(t, { timeScale: dir * boost, duration: .2, overwrite: true,
          onComplete: () => gsap.to(t, { timeScale: dir, duration: 1.4, ease: 'power2.out' }) });
      });
    }
  });

  // Recalculate positions once images and fonts have settled
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
