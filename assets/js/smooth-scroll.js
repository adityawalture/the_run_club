// Smooth scrolling with Lenis, driven by GSAP's ticker so ScrollTrigger stays in sync.
// Also turns on the "anim" class, which enables the hidden start states in CSS.
(function () {
  const OTC = (window.OTC = window.OTC || {});
  const html = document.documentElement;
  OTC.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  OTC.hasGsap = !!(window.gsap && window.ScrollTrigger);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  if (OTC.hasGsap && !OTC.reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    // ignore the mobile address bar showing/hiding so pinned sections don't jump
    ScrollTrigger.config({ ignoreMobileResize: true });
    html.classList.add('anim');
  }

  if (window.Lenis && !OTC.reduceMotion) {
    const lenis = new Lenis({
      duration: 1.25,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    OTC.lenis = lenis;
    if (OTC.hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // In-page links glide to their section
  document.querySelectorAll('a[data-scroll]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (OTC.lenis) OTC.lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: OTC.reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();
