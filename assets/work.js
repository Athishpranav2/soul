/* Our work page: reveal pieces as they scroll in, and enlarge screenshots on tap. */

const reveal = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  reveal.forEach((el) => seen.observe(el));
} else {
  reveal.forEach((el) => el.classList.add('in'));
}

const zoom = document.getElementById('zoom');
const zoomImg = zoom.querySelector('img');
const zoomCap = zoom.querySelector('.cw-zoom-cap');

document.querySelectorAll('[data-zoom]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const shot = btn.querySelector('img');
    zoomImg.src = btn.dataset.zoom;
    zoomImg.alt = shot ? shot.alt : '';
    zoomImg.classList.toggle('is-phone', btn.classList.contains('cw-phone-btn'));
    zoomCap.textContent = btn.dataset.caption || '';
    zoom.showModal();
  });
});
zoom.querySelector('.cw-zoom-close').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', (event) => {
  if (event.target === zoom) zoom.close();
});
