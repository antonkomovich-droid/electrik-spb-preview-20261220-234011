(() => {
  const section = document.querySelector('#diagnostics');
  if (!section || section.hidden) return;
  const panel = section.querySelector('.el-wf-wrap');
  const steps = [...panel.querySelector('.el-content-steps').children];
  const wideScreen = window.matchMedia('(width > 850px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function render() {
    frame = 0;
    if (!section.hasAttribute('data-diagnostics-scroll')) return;

    const { top, height } = section.getBoundingClientRect();
    const travel = height - panel.getBoundingClientRect().height;
    if (travel <= 0) return;

    const progress = Math.max(0, Math.min(1, -top / travel));
    steps.forEach((step, index) => {
      step.toggleAttribute('data-step-reached', progress >= index * 0.23);
    });
  }

  function scheduleRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function measure() {
    const fits = panel.getBoundingClientRect().height <= window.innerHeight + 1;
    const enabled = wideScreen.matches && !reducedMotion.matches && fits;
    section.toggleAttribute('data-diagnostics-scroll', enabled);
    scheduleRender();
  }

  window.addEventListener('scroll', scheduleRender, { passive: true });
  window.addEventListener('resize', measure);
  wideScreen.addEventListener('change', measure);
  reducedMotion.addEventListener('change', measure);
  new ResizeObserver(measure).observe(panel);
  measure();
})();
