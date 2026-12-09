/* Our work page: fit the app screens to their frames, reveal pieces as they
   scroll in, count numbers up, tilt frames under the mouse, and enlarge on tap. */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Each .mk holds a screen drawn at a fixed design width (data-w). Scale it to fit. */
function fit(mk, minScale = 0) {
  const screen = mk.firstElementChild;
  const designW = Number(mk.dataset.w);
  screen.style.width = `${designW}px`;
  const scale = Math.max(minScale, mk.clientWidth / designW);
  screen.style.transform = `scale(${scale})`;
  mk.style.height = `${screen.offsetHeight * scale}px`;
}
const screens = [...document.querySelectorAll('.page .mk')];
const fitAll = () => screens.forEach((mk) => fit(mk));
fitAll();
new ResizeObserver(fitAll).observe(document.body);
document.fonts.ready.then(fitAll);

/* Count numbers up from zero the first time they are seen. */
function countUp(root) {
  if (reduceMotion) return;
  root.querySelectorAll('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const fmt = (n) => (el.dataset.fmt === 'in' ? n.toLocaleString('en-IN') : n.toLocaleString('en-US'));
    const start = performance.now();
    const dur = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* Reveal on scroll. */
const reveal = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      countUp(entry.target);
      seen.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  reveal.forEach((el) => seen.observe(el));
} else {
  reveal.forEach((el) => el.classList.add('in'));
}
/* The hero screen is on view from the start. */
setTimeout(() => countUp(document.querySelector('.cw-hero-shot')), 900);

/* Tilt and glare under the mouse, on devices with a real pointer. */
if (!reduceMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.cw-frame').forEach((frame) => {
    const glare = document.createElement('span');
    glare.className = 'cw-glare';
    frame.append(glare);
    frame.addEventListener('pointermove', (event) => {
      const box = frame.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      frame.classList.add('tilt');
      frame.style.transform = `perspective(1600px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-6px)`;
      frame.style.setProperty('--gx', `${x * 100}%`);
      frame.style.setProperty('--gy', `${y * 100}%`);
    });
    frame.addEventListener('pointerleave', () => {
      frame.classList.remove('tilt');
      frame.style.transform = '';
    });
  });
}

/* Tap a screen to see it large. */
const zoom = document.getElementById('zoom');
const zoomBody = zoom.querySelector('.cw-zoom-body');

function openZoom(source) {
  const isPhone = source.classList.contains('cw-phone-btn');
  /* Phones are shown in their iPhone frame; desktop screens on their own. */
  const copy = (isPhone ? source : source.querySelector('.mk')).cloneNode(true);
  copy.removeAttribute('tabindex');
  copy.removeAttribute('role');
  copy.style.height = '';
  zoomBody.replaceChildren(copy);
  zoomBody.classList.add('in');
  zoom.classList.toggle('is-phone', isPhone);
  zoom.showModal();
  /* On a small screen keep the text readable and let it scroll sideways. */
  fitZoom();
  zoom.querySelector('.cw-zoom-close').focus();
}
function fitZoom() {
  const mk = zoomBody.querySelector('.mk');
  if (mk) fit(mk, zoom.classList.contains('is-phone') ? 0 : 0.62);
}

document.querySelectorAll('.cw-frame, .cw-phone-btn').forEach((source) => {
  source.tabIndex = 0;
  source.addEventListener('click', () => openZoom(source));
  source.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openZoom(source);
    }
  });
});
zoom.querySelector('.cw-zoom-close').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', (event) => {
  if (event.target === zoom) zoom.close();
});
window.addEventListener('resize', () => {
  if (zoom.open) fitZoom();
});
