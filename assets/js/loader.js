// Loading screen: counts to 100 while the page loads (minimum ~1.8s), a runner dot
// crosses a track line, then the panel lifts away like a curtain and the hero plays in.
(function () {
  const OTC = (window.OTC = window.OTC || {});
  const html = document.documentElement;
  const loader = document.getElementById('loader');

  function finish() {
    OTC.loaded = true;
    document.dispatchEvent(new Event('otc:loaded'));
  }
  function release() {
    html.classList.remove('is-loading');
    if (loader) loader.style.display = 'none';
    if (OTC.lenis) OTC.lenis.start();
    if (OTC.hasGsap) ScrollTrigger.refresh();
  }
  if (!loader) { finish(); return; }

  html.classList.add('is-loading');
  if (OTC.lenis) OTC.lenis.stop();

  const countEl = document.getElementById('loaderCount');
  const fill = loader.querySelector('.loader__fill');
  const runner = loader.querySelector('.loader__runner');
  const useGsap = OTC.hasGsap && !OTC.reduceMotion;
  const minTime = OTC.reduceMotion ? 300 : 1800;
  const start = 0; // performance.now() counts from navigation, so time spent fetching scripts counts too
  let pageLoaded = document.readyState === 'complete';
  window.addEventListener('load', () => { pageLoaded = true; });
  setTimeout(() => { pageLoaded = true; }, 4500); // never hang on a slow asset

  if (useGsap) {
    gsap.from(loader.querySelectorAll('.loader__block, .loader__script'), {
      yPercent: 110, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .12, delay: .1
    });
  }

  let progress = 0;
  function tick(now) {
    const t = Math.min((now - start) / minTime, 1);
    const target = Math.min(t * 100, pageLoaded ? 100 : 90);
    progress += (target - progress) * 0.12;
    if (target === 100 && progress > 99.4) progress = 100;
    countEl.textContent = Math.round(progress);
    fill.style.transform = `scaleX(${progress / 100})`;
    runner.style.left = progress + '%';
    if (progress < 100) requestAnimationFrame(tick);
    else exit();
  }
  requestAnimationFrame(tick);

  function exit() {
    if (!useGsap) {
      loader.style.transition = 'opacity .5s';
      loader.style.opacity = '0';
      finish();
      setTimeout(release, 500);
      return;
    }
    gsap.timeline({ onComplete: release })
      .to(loader.querySelectorAll('.loader__block, .loader__script'), { yPercent: -110, duration: .7, ease: 'expo.in', stagger: .06 })
      .to(loader.querySelectorAll('.loader__top, .loader__bottom'), { opacity: 0, duration: .4 }, '<')
      .to(loader.querySelector('.loader__panel'), { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=.15')
      .to(loader.querySelector('.loader__curtain'), { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<.14')
      .add(finish, '-=.75');
  }
})();
