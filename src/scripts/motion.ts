// Ambient motion runtime. CSS does the animating (src/styles/motion.css); this file only
//   1. honours prefers-reduced-motion (drops html.mo, which gates every animation),
//   2. marks first view of reveal art with .is-in (starts the pixel dissolve + idle float),
//   3. toggles .mo-on while a watched block is on screen, so off-screen animation is paused.
// Keep REVEAL in sync with the reveal selector list in motion.css.
const REVEAL = '.cs-hero__scene, .om-hero-img, .about-hero__portrait, [data-mo-reveal]';
const WATCH = `${REVEAL}, [data-mo-watch], .home-hero, .step-grid, .sr-hero-art, .ss__stage, .site-footer__art, .mo-clouds`;

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function init() {
  if (reduce.matches) {
    root.classList.remove('mo');
    return;
  }
  root.classList.add('mo', 'mo-ready');
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll(REVEAL).forEach((el) => el.classList.add('is-in'));
    document.querySelectorAll(WATCH).forEach((el) => el.classList.add('mo-watch', 'mo-on'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        el.classList.toggle('mo-on', e.isIntersecting);
        if (e.isIntersecting && el.matches(REVEAL)) el.classList.add('is-in');
      }
    },
    { rootMargin: '80px 0px', threshold: 0.01 },
  );
  document.querySelectorAll<HTMLElement>(WATCH).forEach((el) => {
    el.classList.add('mo-watch');
    io.observe(el);
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) { root.classList.remove('mo'); io.disconnect(); }
  });
}

init();
