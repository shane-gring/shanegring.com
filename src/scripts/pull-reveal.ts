// Pull the page down past the top to see the plumbing under it (src/components/Underground.astro).
// Touch: drag down while at the top. Trackpad / wheel: keep scrolling up at the top.
// As the page comes down: the drip starts, the valve turns, and a mouse runs the main once per pull.
// Off under prefers-reduced-motion.

const MAX = 240; // px the page can come down
const DRIP_AT = 60;
const MOUSE_AT = 110;
const VALVE_STEP = 28;

const ug = document.querySelector<HTMLElement>('[data-ug]');
const layer = document.querySelector<HTMLElement>('[data-ug-layer]');
const sheet = document.querySelector<HTMLElement>('[data-sheet]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

if (ug && layer && sheet && !reduce.matches) {
  let pull = 0;
  let ran = false;
  let releasing = false;

  // Rubber band: easy at first, approaching MAX.
  const resist = (d: number) => MAX * (1 - Math.exp(-d / (MAX * 1.2)));

  const setTransition = (on: boolean) => {
    const t = on ? 'transform .55s cubic-bezier(.22,1,.36,1)' : 'none';
    sheet.style.transition = t;
    layer.style.transition = t;
  };

  const set = (p: number) => {
    pull = p;
    sheet.style.transform = p > 0 ? `translate3d(0, ${p}px, 0)` : '';
    sheet.classList.toggle('is-pulled', p > 0);
    layer.style.transform = `translate3d(0, ${(p - MAX) * 0.5}px, 0)`;
    if (p > 0) ug.classList.add('is-open');
    ug.dataset.valve = String(Math.floor(p / VALVE_STEP) % 2);
    ug.classList.toggle('is-dripping', p > DRIP_AT);
    if (p > MOUSE_AT && !ran) {
      ran = true;
      ug.classList.remove('is-running');
      void ug.offsetWidth; // restart the run animation
      ug.classList.add('is-running');
    }
  };

  const close = () => {
    releasing = false;
    setTransition(false);
    set(0);
    sheet.style.transform = '';
    ug.classList.remove('is-open', 'is-dripping', 'is-running');
    ran = false;
  };

  const release = () => {
    if (pull <= 0) return close();
    releasing = true;
    setTransition(true);
    pull = 0;
    sheet.style.transform = 'translate3d(0, 0, 0)';
    layer.style.transform = `translate3d(0, ${-MAX * 0.5}px, 0)`;
    ug.classList.remove('is-dripping');
  };
  sheet.addEventListener('transitionend', (e) => {
    if (e.target === sheet && releasing) close();
  });

  const grab = () => {
    releasing = false;
    setTransition(false);
  };

  // ---- touch ----
  let startY = 0;
  let tracking = false;
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || window.scrollY > 0) { tracking = false; return; }
    startY = e.touches[0].clientY;
    tracking = true;
    grab();
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const d = e.touches[0].clientY - startY;
    if (d <= 0) {
      if (pull > 0) { e.preventDefault(); set(0); return; }
      tracking = false; // scrolling down the page as normal
      return;
    }
    if (window.scrollY > 0) { tracking = false; return; }
    e.preventDefault();
    set(resist(d));
  }, { passive: false });

  const end = () => { if (tracking) { tracking = false; release(); } };
  window.addEventListener('touchend', end, { passive: true });
  window.addEventListener('touchcancel', end, { passive: true });

  // ---- trackpad / wheel ----
  let acc = 0;
  let timer = 0;
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || window.scrollY > 0) return;
    if (e.deltaY >= 0 && acc <= 0) return;
    acc = Math.min(Math.max(acc - e.deltaY, 0), MAX * 3);
    e.preventDefault();
    if (acc === 0) { release(); return; }
    grab();
    set(resist(acc));
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { acc = 0; release(); }, 160);
  }, { passive: false });
}
