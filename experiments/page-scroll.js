(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const nativeScroll = matchMedia('(width < 960px), (pointer: coarse)');
  let frame = 0;
  let target = window.scrollY;
  let previousTime = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function tick(time) {
    const distance = target - window.scrollY;
    if (Math.abs(distance) < 1) {
      window.scrollTo({ top: target, behavior: 'instant' });
      frame = 0;
      return;
    }
    const elapsed = Math.min(48, time - previousTime);
    previousTime = time;
    const easing = 1 - Math.exp(-elapsed / 115);
    const step = Math.sign(distance) * Math.max(1, Math.abs(distance) * easing);
    window.scrollBy({ top: step, behavior: 'instant' });
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('wheel', event => {
    if (nativeScroll.matches || reducedMotion.matches || event.defaultPrevented || !event.cancelable ||
        event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

    const localScroll = event.composedPath().some(node =>
      node instanceof Element && node !== document.scrollingElement &&
      (node.matches('dialog') || (
        node.scrollHeight > node.clientHeight + 1 &&
        /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)
      ))
    );
    if (localScroll) return;

    const root = document.scrollingElement;
    const limit = root.scrollHeight - root.clientHeight;
    if (limit <= 0) return;

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const origin = frame ? target : window.scrollY;
    target = Math.round(Math.max(0, Math.min(limit, origin + event.deltaY * unit * .7)));
    event.preventDefault();
    if (!frame) {
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }, { passive: false });

  for (const event of ['pointerdown', 'keydown', 'focusin']) {
    window.addEventListener(event, stop, { passive: true });
  }
  window.addEventListener('resize', stop);
  reducedMotion.addEventListener('change', stop);
  nativeScroll.addEventListener('change', stop);
})();
