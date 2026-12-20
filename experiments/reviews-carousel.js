(() => {
  const section = document.querySelector('#reviews');
  if (!section) return;

  const track = section.querySelector('.el-reviews-track');
  const previous = section.querySelector('[data-review-prev]');
  const next = section.querySelector('[data-review-next]');
  const progress = section.querySelector('.el-reviews-progress span');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    const { clientWidth, scrollWidth } = track;
    const max = scrollWidth - clientWidth;
    const offset = Math.max(0, Math.min(max, track.scrollLeft));
    const visible = scrollWidth ? clientWidth / scrollWidth : 1;
    progress.style.width = (visible * 100) + '%';
    progress.style.insetInlineStart = (max > 0 ? offset / max * (1 - visible) * 100 : 0) + '%';
    previous.disabled = offset <= 1;
    next.disabled = offset >= max - 1;
  }

  function scrollOne(direction) {
    const first = track.firstElementChild;
    const second = first.nextElementSibling;
    if (!second) return;
    track.scrollBy({
      left: direction * (second.offsetLeft - first.offsetLeft),
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }

  previous.addEventListener('click', () => scrollOne(-1));
  next.addEventListener('click', () => scrollOne(1));
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
})();
