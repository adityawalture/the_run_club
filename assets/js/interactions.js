// Small interactive pieces: countdown, pace picker, "Need a push?", join form.
(function () {
  // Countdown to the first run (Sun 27 Dec 2026, 5:20 AM IST)
  const runDate = new Date('2026-12-27T05:20:00+05:30').getTime();
  const cd = {};
  document.querySelectorAll('[data-cd]').forEach(el => { cd[el.dataset.cd] = el; });
  const pad = n => String(n).padStart(2, '0');
  function tickCountdown() {
    let diff = Math.max(0, runDate - Date.now()) / 1000;
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = Math.floor(diff - m * 60);
    if (cd.d) { cd.d.textContent = pad(d); cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s); }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  // Pace selector (PLACEHOLDER descriptions: invented, edit to match the real plan)
  const paces = {
    meet:    "Meet: show up at No Meat Naan, say hi and find your people. No one is a stranger for long.",
    move:    "Move: walk, jog or run at your own pace. Nobody gets left behind.",
    hangout: "Hangout: stay on after for coffee and chat. The best part of the morning."
  };
  const paceInfo = document.getElementById('paceInfo');
  document.querySelectorAll('.pace').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.pace').forEach(x => {
      x.classList.toggle('active', x === b);
      x.setAttribute('aria-pressed', x === b);
    });
    swapText(paceInfo, paces[b.dataset.pace]);
  }));

  // Need a push? (PLACEHOLDER lines)
  const pushes = [
    "Lay your shoes out tonight. Future you will thank you.",
    "Nobody regrets a sunrise run.",
    "Slow is still faster than the couch.",
    "Bring a friend. Excuses hate company.",
    "Just show up. We'll handle the rest."
  ];
  let pi = 0;
  const pushLine = document.getElementById('pushLine');
  document.getElementById('push').addEventListener('click', () => swapText(pushLine, pushes[pi++ % pushes.length]));

  // Join form (front end only, not sent anywhere yet)
  document.getElementById('joinForm').addEventListener('submit', e => {
    e.preventDefault();
    e.target.style.display = 'none';
    const thanks = document.getElementById('thanks');
    thanks.style.display = 'block';
    if (window.gsap) gsap.from(thanks, { y: 30, opacity: 0, duration: .8, ease: 'expo.out' });
  });

  // Fade text out, swap it, fade back in
  function swapText(el, text) {
    if (!window.gsap) { el.textContent = text; return; }
    gsap.to(el, { opacity: 0, y: -8, duration: .2, onComplete() {
      el.textContent = text;
      gsap.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45, ease: 'expo.out' });
    } });
  }
})();
