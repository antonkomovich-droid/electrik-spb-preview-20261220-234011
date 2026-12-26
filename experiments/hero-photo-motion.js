(() => {
  const hero = document.querySelector('#hero');
  const artwork = hero?.querySelector('.el-wf-hero-art');
  const header = hero?.querySelector('.el-hero-header');
  const diagnostics = document.querySelector('#diagnostics-photo');
  const warranty = document.querySelector('#warranty .el-warranty-panel');
  if (header) {
    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty('--fixed-header-height', header.offsetHeight + 'px');
    };
    updateHeaderHeight();
    new ResizeObserver(updateHeaderHeight).observe(header);
  }
  if (!artwork) return;

  const stage = diagnostics?.querySelector('.el-diagnostics-photo-stage');
  const steps = stage?.querySelector('.el-diagnostics-photo-grid');
  const pinnedLayout = matchMedia('(width > 850px) and (height >= 650px)');

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactLayout = matchMedia('(width < 960px)');
  let frame = 0;

  function render() {
    frame = 0;
    if (reducedMotion.matches || compactLayout.matches) return;

    const { top, height } = hero.getBoundingClientRect();
    const distance = Math.max(0, Math.min(-top, height));
    const shift = Math.min(distance * .29, 100, (header?.offsetHeight ?? 0) + 20);

    artwork.style.setProperty('--hero-photo-shift', shift + 'px');
    hero.style.setProperty('--hero-hold-offset', distance * .85 + 'px');

    if (diagnostics) {
      const bounds = diagnostics.getBoundingClientRect();
      const travel = Math.max(1, Math.min(innerHeight, bounds.height));
      const progress = .5 - bounds.top / travel;
      const photoShift = Math.min(1, Math.max(0, progress)) * 230 - 115;
      diagnostics.style.setProperty('--diagnostics-photo-shift', photoShift + 'px');
    }

    if (warranty) {
      const bounds = warranty.getBoundingClientRect();
      const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height);
      const shift = Math.min(1, Math.max(0, progress)) * 80 - 40;
      warranty.style.setProperty('--warranty-photo-shift', shift + 'px');
    }

    if (steps) {
      const top = steps.getBoundingClientRect().top;
      const interval = Math.min(64, innerHeight * .08);
      const section = diagnostics.getBoundingClientRect();
      const pinnedTravel = Math.max(1, section.height - stage.offsetHeight);
      Array.from(steps.children).forEach((step, index) => {
        const visible = pinnedLayout.matches
          ? (header?.offsetHeight ?? 0) - section.top >= pinnedTravel * (index + 1) / 5
          : top + step.offsetTop <= innerHeight * .94 - index * interval;
        step.toggleAttribute('data-step-visible', visible);
      });
    }
  }

  function schedule() {
    if (compactLayout.matches || reducedMotion.matches) return;
    if (!frame) frame = requestAnimationFrame(render);
  }

  function updatePreference() {
    const enabled = !reducedMotion.matches && !compactLayout.matches;
    artwork.toggleAttribute('data-hero-motion', enabled);
    diagnostics?.toggleAttribute('data-diagnostics-motion', enabled);
    if (!enabled) warranty?.style.removeProperty('--warranty-photo-shift');
    render();
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reducedMotion.addEventListener('change', updatePreference);
  compactLayout.addEventListener('change', updatePreference);
  updatePreference();

})();
