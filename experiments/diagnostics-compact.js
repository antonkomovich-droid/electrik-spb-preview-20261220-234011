(() => {
  const sequence = document.querySelector('.el-diagnostics-sequence');
  if (!sequence) return;
  const steps = [...sequence.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 850px)');
  const clamp = value => Math.max(0, Math.min(1, value));
  let frame = 0;

  function update() {
    frame = 0;
    const rect = sequence.getBoundingClientRect();
    const height = window.innerHeight;
    if (reduced.matches) {
      for (const step of steps) {
        step.style.removeProperty('--fill');
      }
      return;
    }
    const mobile = narrow.matches;
    const positions = mobile ? steps.map(step => {
      const marker = step.firstElementChild.getBoundingClientRect();
      return marker.top + marker.height / 2;
    }) : [];
    const progress = clamp((height * .85 - rect.top) / (height * .48));
    steps.forEach((step, index) => {
      const offset = mobile ? height * .65 - positions[index] : progress * (steps.length - 1) - index;
      const span = mobile ? (positions[index + 1] - positions[index] || 1) : 1;
      step.style.setProperty('--fill', clamp(offset / span));
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(sequence);
  update();
})();