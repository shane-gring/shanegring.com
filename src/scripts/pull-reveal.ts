// Pull the page past either end to see what's under it.
//   Top    (Underground.astro): drag down at the top, or keep scrolling up. The drip starts,
//          the valve turns as you pull, and a mouse runs the main once per pull.
//   Bottom (Underwater.astro):  drag up at the bottom, or keep scrolling down. Bubbles leave the
//          outfall (more the further you pull), the weeds sway, and a fish swims by once per pull.
// The page (.sheet) springs back on release. Off under prefers-reduced-motion.

const MAX = 240; // px the page can travel

interface End {
  el: HTMLElement;
  layer: HTMLElement;
  sign: 1 | -1; // +1: page moves down (top end); -1: page moves up (bottom end)
  atEdge: () => boolean;
  onPull: (p: number, first: boolean) => void;
  onRelease: () => void;
  onClose: () => void;
}

const sheet = document.querySelector<HTMLElement>('[data-sheet]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const restart = (el: HTMLElement, cls: string) => {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
};

function topEnd(): End | null {
  const el = document.querySelector<HTMLElement>('[data-ug]');
  const layer = document.querySelector<HTMLElement>('[data-ug-layer]');
  if (!el || !layer) return null;
  return {
    el, layer, sign: 1,
    atEdge: () => window.scrollY <= 0,
    onPull: (p, first) => {
      el.dataset.valve = String(Math.floor(p / 28) % 2);
      el.classList.toggle('is-dripping', p > 60);
      if (first && p > 110) restart(el, 'is-running');
    },
    onRelease: () => el.classList.remove('is-dripping'),
    onClose: () => el.classList.remove('is-dripping', 'is-running'),
  };
}

function bottomEnd(): End | null {
  const el = document.querySelector<HTMLElement>('[data-uw]');
  const layer = document.querySelector<HTMLElement>('[data-uw-layer]');
  if (!el || !layer) return null;
  return {
    el, layer, sign: -1,
    atEdge: () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2,
    onPull: (p, first) => {
      el.classList.toggle('is-bubbling', p > 40);
      el.classList.toggle('is-gushing', p > 150);
      if (first && p > 110) restart(el, 'is-swimming');
    },
    onRelease: () => el.classList.remove('is-gushing'),
    onClose: () => el.classList.remove('is-bubbling', 'is-gushing', 'is-swimming'),
  };
}

const ends = [topEnd(), bottomEnd()].filter((e): e is End => e !== null);

if (sheet && ends.length && !reduce.matches) {
  let active: End | null = null;
  let pull = 0;
  let fired = false; // the once-per-pull event (mouse / fish)
  let releasing = false;

  // Rubber band: easy at first, approaching MAX.
  const resist = (d: number) => MAX * (1 - Math.exp(-d / (MAX * 1.2)));
  const rest = (end: End) => `translate3d(0, ${-end.sign * MAX * 0.5}px, 0)`;

  const setTransition = (on: boolean) => {
    const t = on ? 'transform .55s cubic-bezier(.22,1,.36,1)' : 'none';
    sheet.style.transition = t;
    if (active) active.layer.style.transition = t;
  };

  const set = (end: End, p: number) => {
    pull = p;
    sheet.style.transform = p > 0 ? `translate3d(0, ${end.sign * p}px, 0)` : '';
    sheet.classList.toggle('is-pulled-down', p > 0 && end.sign === 1);
    sheet.classList.toggle('is-pulled-up', p > 0 && end.sign === -1);
    end.layer.style.transform = `translate3d(0, ${-end.sign * (MAX - p) * 0.5}px, 0)`;
    if (p > 0) end.el.classList.add('is-open');
    const before = fired;
    if (p > 110) fired = true;
    end.onPull(p, !before && fired);
  };

  const close = () => {
    releasing = false;
    setTransition(false);
    sheet.style.transform = '';
    sheet.classList.remove('is-pulled-down', 'is-pulled-up');
    if (active) {
      active.layer.style.transform = rest(active);
      active.el.classList.remove('is-open');
      active.onClose();
    }
    active = null;
    pull = 0;
    fired = false;
  };

  const release = () => {
    if (!active || pull <= 0) return close();
    releasing = true;
    setTransition(true);
    pull = 0;
    sheet.style.transform = 'translate3d(0, 0, 0)';
    active.layer.style.transform = rest(active);
    active.onRelease();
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
  let candidates: End[] = [];
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { tracking = false; return; }
    candidates = ends.filter((end) => end.atEdge());
    if (!candidates.length) { tracking = false; return; }
    startY = e.touches[0].clientY;
    tracking = true;
    if (releasing) close();
    grab();
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const d = e.touches[0].clientY - startY;
    if (!active) {
      if (d === 0) return;
      active = candidates.find((end) => Math.sign(d) === end.sign) ?? null;
      if (!active) { tracking = false; return; }
    }
    const amount = d * active.sign;
    if (amount <= 0) {
      if (pull > 0) { e.preventDefault(); set(active, 0); return; }
      tracking = false;
      close();
      return;
    }
    e.preventDefault();
    set(active, resist(amount));
  }, { passive: false });

  const end = () => { if (tracking) { tracking = false; release(); } };
  window.addEventListener('touchend', end, { passive: true });
  window.addEventListener('touchcancel', end, { passive: true });

  // ---- trackpad / wheel ----
  let acc = 0;
  let timer = 0;
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    if (!active || releasing) {
      const next = ends.find((end) => Math.sign(-e.deltaY) === end.sign && end.atEdge());
      if (!next) return;
      if (active && active !== next) close();
      active = next;
      acc = 0;
      grab();
    }
    acc = Math.min(Math.max(acc - e.deltaY * active.sign, 0), MAX * 3);
    e.preventDefault();
    window.clearTimeout(timer);
    if (acc === 0) { release(); return; }
    set(active, resist(acc));
    timer = window.setTimeout(() => { acc = 0; release(); }, 160);
  }, { passive: false });
}
