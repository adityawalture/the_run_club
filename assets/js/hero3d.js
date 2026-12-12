// Hero 3D objects: a kettlebell, stopwatch, water bottle and dumbbell, modelled from
// primitives with physically based materials and studio lighting so they read as real
// gym kit rather than cartoon stickers. They float, follow the pointer, the stopwatch
// keeps real time, and they drift apart as you scroll out of the hero.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('hero3d');
const OTC = (window.OTC = window.OTC || {});
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && supportsWebGL()) init();

function supportsWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.z = 14;

  const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(4, 6, 8);
  const rim = new THREE.DirectionalLight(0xe8954a, 1.3); rim.position.set(-6, -2, -4);
  scene.add(key, rim, new THREE.HemisphereLight(0xfff8ee, 0x7a4a12, 0.45));

  // ---- Materials ------------------------------------------------------------
  const M = {
    chrome:  new THREE.MeshStandardMaterial({ color: 0xf4f2ee, metalness: 1, roughness: 0.12 }),
    brushed: new THREE.MeshStandardMaterial({ color: 0xcfc8bd, metalness: 1, roughness: 0.34 }),
    knurl:   new THREE.MeshStandardMaterial({ color: 0xb9b2a6, metalness: 1, roughness: 0.6 }),
    rubber:  new THREE.MeshStandardMaterial({ color: 0x1f1b19, metalness: 0, roughness: 0.8, flatShading: true }),
    matte:   new THREE.MeshStandardMaterial({ color: 0x1b1816, metalness: 0.1, roughness: 0.55 }),
    maroon:  new THREE.MeshPhysicalMaterial({ color: 0x7a1e2a, metalness: 0.15, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    olive:   new THREE.MeshPhysicalMaterial({ color: 0x5b6a2e, metalness: 0.25, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
    orange:  new THREE.MeshPhysicalMaterial({ color: 0xe8954a, metalness: 0.1, roughness: 0.4, clearcoat: 0.4, flatShading: true }),
    glass:   new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, envMapIntensity: 1.6 }),
    hand:    new THREE.MeshStandardMaterial({ color: 0x231f1c, metalness: 0.4, roughness: 0.4 }),
    second:  new THREE.MeshStandardMaterial({ color: 0x7a1e2a, metalness: 0.3, roughness: 0.4 })
  };

  // ---- Canvas textures (drawn again once web fonts are ready) ----------------
  const dialCanvas = document.createElement('canvas'); dialCanvas.width = dialCanvas.height = 1024;
  const labelCanvas = document.createElement('canvas'); labelCanvas.width = 2048; labelCanvas.height = 512;
  const dialTex = new THREE.CanvasTexture(dialCanvas);
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  [dialTex, labelTex].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
  function drawTextures() {
    drawDial(dialCanvas.getContext('2d'));
    drawLabel(labelCanvas.getContext('2d'));
    dialTex.needsUpdate = labelTex.needsUpdate = true;
  }
  drawTextures();
  if (document.fonts) document.fonts.ready.then(drawTextures);

  // ---- Objects --------------------------------------------------------------
  const mesh = (geo, mat) => new THREE.Mesh(geo, mat);

  function kettlebell() {
    const g = new THREE.Group();
    const body = mesh(new THREE.SphereGeometry(1, 64, 48), M.maroon); body.scale.set(1, 0.94, 1);
    const base = mesh(new THREE.CylinderGeometry(0.6, 0.64, 0.12, 48), M.maroon); base.position.y = -0.9;
    const handle = mesh(new THREE.TorusGeometry(0.6, 0.13, 24, 64, Math.PI), M.maroon); handle.position.y = 0.72;
    g.add(body, base, handle);
    g.position.y = -0.2;
    return wrap(g);
  }

  let secondPivot, minutePivot;
  function stopwatch() {
    const g = new THREE.Group();
    const body = mesh(new THREE.CylinderGeometry(1, 1, 0.34, 64), M.chrome); body.rotation.x = Math.PI / 2;
    const bezel = mesh(new THREE.TorusGeometry(0.98, 0.07, 16, 64), M.chrome); bezel.position.z = 0.17;
    const dial = mesh(new THREE.CircleGeometry(0.93, 64), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.55 })); dial.position.z = 0.172;
    const glass = mesh(new THREE.CircleGeometry(0.96, 64), M.glass); glass.position.z = 0.235;
    minutePivot = new THREE.Group(); minutePivot.position.z = 0.19;
    const minute = mesh(new THREE.BoxGeometry(0.055, 0.58, 0.02), M.hand); minute.position.y = 0.26; minutePivot.add(minute);
    secondPivot = new THREE.Group(); secondPivot.position.z = 0.205;
    const second = mesh(new THREE.BoxGeometry(0.025, 0.95, 0.015), M.second); second.position.y = 0.3; secondPivot.add(second);
    const cap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 24), M.chrome); cap.rotation.x = Math.PI / 2; cap.position.z = 0.215;
    const stem = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 24), M.chrome); stem.position.y = 1.04;
    const crown = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 32), M.knurl); crown.position.y = 1.2;
    const ring = mesh(new THREE.TorusGeometry(0.2, 0.045, 16, 48), M.chrome); ring.position.y = 1.48;
    g.add(body, bezel, dial, glass, minutePivot, secondPivot, cap, stem, crown, ring);
    [-1, 1].forEach(s => { // side pushers
      const a = Math.PI / 2 + s * 0.75;
      const p = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 24), M.chrome);
      p.position.set(Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0);
      p.rotation.z = a - Math.PI / 2;
      g.add(p);
    });
    g.position.y = -0.2;
    return wrap(g);
  }

  function bottle() {
    const g = new THREE.Group();
    const profile = [[0, -1.35], [0.38, -1.35], [0.46, -1.31], [0.5, -1.2], [0.5, 0.55], [0.47, 0.78], [0.36, 0.98], [0.31, 1.04], [0.31, 1.12]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const body = mesh(new THREE.LatheGeometry(profile, 72), M.olive);
    const label = mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.72, 72, 1, true), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.6 }));
    label.position.y = -0.3;
    const foot = mesh(new THREE.CylinderGeometry(0.505, 0.47, 0.16, 72), M.brushed); foot.position.y = -1.27;
    const cap = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.34, 48), M.matte); cap.position.y = 1.29;
    const capTop = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 48), M.brushed); capTop.position.y = 1.47;
    const loop = mesh(new THREE.TorusGeometry(0.17, 0.05, 16, 40), M.matte); loop.position.y = 1.56; loop.rotation.y = Math.PI / 2;
    g.add(body, label, foot, cap, capTop, loop);
    g.position.y = -0.1;
    return wrap(g);
  }

  function dumbbell() {
    const g = new THREE.Group();
    const bar = mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.5, 32), M.chrome); bar.rotation.z = Math.PI / 2;
    const grip = mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.9, 32), M.knurl); grip.rotation.z = Math.PI / 2;
    g.add(bar, grip);
    [-1, 1].forEach(s => {
      const head = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.56, 6), M.rubber);
      head.rotation.z = Math.PI / 2; head.position.x = s * 1.0;
      const stripe = mesh(new THREE.CylinderGeometry(0.468, 0.468, 0.07, 6), M.orange);
      stripe.rotation.z = Math.PI / 2; stripe.position.x = s * 0.82;
      const collar = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 32), M.chrome);
      collar.rotation.z = Math.PI / 2; collar.position.x = s * 0.67;
      const cap = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 32), M.chrome);
      cap.rotation.z = Math.PI / 2; cap.position.x = s * 1.3;
      g.add(head, stripe, collar, cap);
    });
    return wrap(g);
  }

  function wrap(inner) { const outer = new THREE.Group(); outer.add(inner); return outer; }

  // Soft contact shadow under each object
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(35,25,15,0.55)'); grd.addColorStop(1, 'rgba(35,25,15,0)');
    x.fillStyle = grd; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();

  // nx/ny: position as a fraction of the visible half-width/height. rot: resting tilt.
  const items = [
    { build: kettlebell, nx: -0.7, ny: 0.4,  z: 0,    scale: 0.82, rot: [0.25, 0.6, 0.12],  spin: 0.18 },
    { build: stopwatch,  nx: 0.7,  ny: 0.42, z: 0.4,  scale: 0.78, rot: [0.15, -0.45, -0.12], spin: 0 },
    { build: bottle,     nx: -0.72, ny: -0.4, z: 0.3, scale: 0.8,  rot: [0.2, 0.3, 0.32],   spin: 0.22 },
    { build: dumbbell,   nx: 0.68, ny: -0.42, z: -0.3, scale: 0.72, rot: [0.55, -0.5, 0.38], spin: -0.2 }
  ].map((it, i) => {
    it.obj = it.build();
    it.phase = i * 1.7;
    it.base = new THREE.Vector3();
    it.shadow = mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 }));
    scene.add(it.obj, it.shadow);
    return it;
  });

  // ---- Layout: re-place objects for the viewport shape ------------------------
  let sizeFactor = 1;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 768 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    const aspect = w / h;
    // portrait phones: objects tuck into the corners above and below the wordmark
    const portrait = aspect < 0.8, tablet = aspect >= 0.8 && aspect < 1.3;
    sizeFactor = portrait ? Math.max(0.42, halfW / 5.2) : tablet ? 0.68 : Math.min(1.05, 0.75 + (aspect - 1.3) * 0.35);
    // narrower desktop windows (4:3 up to 16:10) push objects further out from the wordmark
    const spread = aspect < 1.65 ? 1.12 : 1;
    items.forEach(it => {
      const nx = portrait ? Math.sign(it.nx) * 0.62 : tablet ? it.nx * 1.1 : it.nx * spread;
      const ny = portrait ? Math.sign(it.ny) * 0.66 : tablet ? it.ny * 1.25 : it.ny;
      it.base.set(nx * halfW, ny * halfH, it.z);
    });
  }
  layout();
  new ResizeObserver(layout).observe(canvas);

  // ---- Interaction state ----------------------------------------------------
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (matchMedia('(hover:hover)').matches) {
    window.addEventListener('pointermove', e => {
      mouse.tx = (e.clientX / innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
    }, { passive: true });
  }
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  let introStart = null;
  const startIntro = () => { if (introStart === null) introStart = clock.getElapsedTime(); };
  if (OTC.loaded || !document.getElementById('loader')) startIntro();
  else document.addEventListener('otc:loaded', startIntro, { once: true });

  const easeOutBack = x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const clamp01 = x => Math.min(1, Math.max(0, x));

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    const motion = reduce ? 0 : 1;
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const scroll = clamp01(window.scrollY / (innerHeight * 0.9));

    items.forEach((it, i) => {
      const intro = introStart === null ? 0 : (reduce ? 1 : clamp01((t - introStart - 0.25 - i * 0.12) / 1.1));
      const s = it.scale * sizeFactor * (intro > 0 ? easeOutBack(intro) : 0);
      const bob = Math.sin(t * 0.9 + it.phase) * 0.16 * motion;
      const o = it.obj;
      o.scale.setScalar(Math.max(s, 0.0001));
      o.position.set(
        it.base.x + mouse.x * 0.3 + Math.sign(it.base.x) * scroll * 2.2,
        it.base.y + bob + mouse.y * 0.22 + scroll * 1.6,
        it.base.z
      );
      o.rotation.set(
        it.rot[0] + Math.sin(t * 0.5 + it.phase) * 0.12 * motion - mouse.y * 0.35 + scroll * 1.2,
        it.rot[1] + t * it.spin * motion + mouse.x * 0.5 + scroll * 1.5 * Math.sign(it.base.x),
        it.rot[2] + Math.cos(t * 0.4 + it.phase) * 0.08 * motion
      );
      // shadow sits below, shrinks and fades as the object lifts
      const lift = (bob + 0.16) / 0.32;
      it.shadow.position.set(o.position.x, it.base.y - 1.55 * it.scale * sizeFactor + scroll * 1.6, it.base.z - 0.5);
      it.shadow.scale.setScalar(it.scale * sizeFactor * (1 - lift * 0.25));
      it.shadow.material.opacity = 0.45 * (1 - lift * 0.4) * (intro > 0 ? Math.min(1, intro * 1.5) : 0) * (1 - scroll);
    });

    // stopwatch keeps real time: sweeping second hand, minute hand
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    if (secondPivot) secondPivot.rotation.z = -sec / 60 * Math.PI * 2;
    if (minutePivot) minutePivot.rotation.z = -(now.getMinutes() + sec / 60) / 60 * Math.PI * 2;

    renderer.render(scene, camera);
  }
  frame();
}

// ---- 2D drawings used as textures ---------------------------------------------
function drawDial(x) {
  const S = 1024, c = S / 2;
  x.clearRect(0, 0, S, S);
  const grd = x.createRadialGradient(c * 0.8, c * 0.7, 50, c, c, c);
  grd.addColorStop(0, '#FBF9F5'); grd.addColorStop(1, '#E9E2D4');
  x.fillStyle = grd; x.beginPath(); x.arc(c, c, c, 0, Math.PI * 2); x.fill();
  // minute track
  for (let i = 0; i < 120; i++) {
    const a = i / 120 * Math.PI * 2 - Math.PI / 2;
    const major = i % 10 === 0, mid = i % 2 === 0;
    const r1 = c - 28, r2 = r1 - (major ? 62 : mid ? 34 : 18);
    x.strokeStyle = major ? '#231F1C' : 'rgba(35,31,28,.7)';
    x.lineWidth = major ? 9 : mid ? 4 : 2;
    x.beginPath(); x.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); x.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); x.stroke();
  }
  // numerals
  x.fillStyle = '#231F1C'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '400 70px Anton, Impact, sans-serif';
  for (let n = 5; n <= 60; n += 5) {
    const a = n / 60 * Math.PI * 2 - Math.PI / 2, r = c - 150;
    x.fillText(String(n), c + Math.cos(a) * r, c + Math.sin(a) * r);
  }
  // maroon "first run" arc between 0 and 5
  x.strokeStyle = '#7A1E2A'; x.lineWidth = 14;
  x.beginPath(); x.arc(c, c, c - 42, -Math.PI / 2, -Math.PI / 2 + Math.PI / 6); x.stroke();
  // branding + sub-dial
  x.fillStyle = '#7A4A12'; x.font = '400 64px Yellowtail, cursive'; x.fillText('Couch', c, c - 150);
  x.fillStyle = '#231F1C'; x.font = '400 30px "Archivo Black", sans-serif'; x.fillText('OFF THE', c, c - 205);
  x.strokeStyle = 'rgba(35,31,28,.5)'; x.lineWidth = 3;
  x.beginPath(); x.arc(c, c + 175, 78, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * Math.PI * 2;
    const r1 = 78, r2 = i % 5 ? 68 : 58;
    x.beginPath(); x.moveTo(c + Math.cos(a) * r1, c + 175 + Math.sin(a) * r1); x.lineTo(c + Math.cos(a) * r2, c + 175 + Math.sin(a) * r2); x.stroke();
  }
  x.font = '600 22px Poppins, sans-serif'; x.fillStyle = 'rgba(35,31,28,.6)'; x.fillText('ESTD 2026', c, c + 290);
}

function drawLabel(x) {
  const W = 2048, H = 512;
  x.fillStyle = '#F1E9D8'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#7A1E2A'; x.fillRect(0, 0, W, 34); x.fillRect(0, H - 34, W, 34);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  // two repeats so the logo shows from any side
  [W * 0.25, W * 0.75].forEach(cx => {
    x.fillStyle = '#231F1C'; x.font = '400 120px "Archivo Black", sans-serif'; x.fillText('OFF THE', cx, H * 0.38);
    x.fillStyle = '#7A4A12'; x.font = '400 190px Yellowtail, cursive'; x.fillText('Couch', cx, H * 0.66);
  });
}
