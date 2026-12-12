# OFF THE COUCH · Run Club — landing page

Static landing page: plain HTML, CSS and JavaScript, with no build step. Motion libraries load from a CDN:
GSAP + ScrollTrigger (scroll animations), Lenis (smooth scrolling) and Three.js (hero 3D objects).

## Run it

The hero's 3D scene is an ES module, so serve the folder over http rather than opening the file directly:

```
python -m http.server 5173
```

Then open http://localhost:5173. Opening `index.html` directly still works, just without the 3D objects.

## Structure

```
theraceclub/
├── index.html                  Page markup (sections in page order)
├── assets/
│   ├── css/
│   │   ├── main.css            Entry file: imports everything below in order
│   │   ├── base/               tokens (colours, fonts, easing), reset, typography, utilities
│   │   ├── components/         button (text-roll), nav, marquee, loader, cursor
│   │   ├── sections/           one file per page section
│   │   └── responsive.css      breakpoints: 1680+, ≤1180, ≤860, ≤560, short landscape
│   ├── js/
│   │   ├── smooth-scroll.js    Lenis + GSAP setup, anchor-link scrolling
│   │   ├── loader.js           loading screen and curtain exit
│   │   ├── animations.js       hero entrance, scroll reveals, pinned sections, marquees, cursor
│   │   ├── hero3d.js           Three.js kettlebell, stopwatch, bottle, dumbbell
│   │   └── interactions.js     countdown, pace picker, "Need a push?", join form
│   └── images/
│       ├── brand/              logo.png (for light backgrounds), logo-light.png (for dark)
│       ├── photos/             section backgrounds and gallery photos
│       └── sponsors/           partner logos
└── design/
    ├── logo-original.png       the source logo artwork
    └── screenshots/            reference screenshots (not used by the page)
```

## Motion

| Where | What |
|---|---|
| Loader | counter to 100, runner dot on a track line, curtain lifts |
| Hero | letters rise, script wordmark writes in, 3D objects pop in and follow the pointer |
| Manifesto | pinned: photo grows from a small window to full screen as the words part |
| Why | race-bib cards are dealt in |
| Quote | words fill in as you scroll |
| Moments | pinned horizontal gallery on desktop, swipe row on phones |
| First run | parallax background, track lanes draw in, live countdown |
| Everywhere | smooth scrolling, masked heading reveals, scroll-speed marquees, text-roll hovers |

Visitors with "reduce motion" turned on get the full content with no animation. If the CDN is unreachable,
the page still shows everything in its final state.

## Conventions

- Colours, fonts and easing live only in `assets/css/base/tokens.css`.
- New section → markup in `index.html`, a file in `assets/css/sections/`, an `@import` in `main.css`,
  and any scroll animation in `animations.js`.
- Mark text to animate with attributes, not classes: `data-split="words"`, `data-reveal`, `data-reveal="clip"`, `data-parallax`.
- Images: lowercase, hyphenated, descriptive names.
- Copy marked `PLACEHOLDER` in `index.html` and `interactions.js` needs real content before launch
  (the join form is not connected to a backend yet).
