(() => {
  const section = document.querySelector('#cases-carousel');
  const track = section.querySelector('.el-case-carousel-track');
  const template = section.querySelector('template');
  const progress = section.querySelector('.el-case-carousel-progress span');
  const [previous, next] = section.querySelectorAll('[data-shift]');
  const fields = { meta: '.el-work-meta', name: 'h3' };

  const featuredCount = Number(section.dataset.featuredCases) || 3;
  const featuredCases = Array.from(document.querySelectorAll('#cases .el-work-card')).slice(0, featuredCount);
  for (const original of featuredCases) {
    const dialogId = original.querySelector('[data-open-dialog]').dataset.openDialog;
    const dialog = document.getElementById(dialogId);
    if (!dialog) continue;

    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.openDialog = dialogId;
    for (const [field, selector] of Object.entries(fields)) {
      card.querySelector('.el-case-carousel-' + field).textContent =
        original.querySelector(selector).textContent.trim();
    }
    const photo = dialog.querySelector('.el-content-gallery .el-content-photo[data-stock-photo]');
    if (photo) card.querySelector('.el-case-carousel-photo').dataset.stockPhoto = photo.dataset.stockPhoto;
    track.append(card);
  }
  if (!track.firstElementChild) return;
  track.append(...Array.from(track.children, card => card.cloneNode(true)));
  section.hidden = false;

  function update() {
    const max = track.scrollWidth - track.clientWidth;
    const offset = Math.max(0, Math.min(max, track.scrollLeft));
    progress.style.width = (100 * track.clientWidth / track.scrollWidth) + '%';
    progress.style.left = (100 * offset / track.scrollWidth) + '%';
    previous.disabled = offset <= 1;
    next.disabled = max <= 1;
  }

  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      const gap = parseFloat(getComputedStyle(track).columnGap);
      const step = track.firstElementChild.getBoundingClientRect().width + gap;
      const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      const direction = Number(button.dataset.shift);
      if (direction > 0 && track.scrollLeft >= track.scrollWidth - track.clientWidth - 1) {
        track.scrollTo({ left: 0, behavior: 'instant' });
      }
      track.scrollBy({ left: step * direction, behavior });
    });
  }
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
})();