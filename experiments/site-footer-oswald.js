(() => {
  const wordmark = document.querySelector('.el-site-footer-wordmark');
  const context = document.createElement('canvas').getContext('2d');
  if (!wordmark || !context) return;

  function fitWordmark() {
    const style = getComputedStyle(wordmark.firstElementChild);
    context.font = style.fontWeight + ' 100px ' + style.fontFamily;
    const textWidth = context.measureText(wordmark.textContent.trim()).width;
    if (textWidth > 0 && wordmark.clientWidth > 0) {
      wordmark.style.setProperty('--site-footer-wordmark-size', (99.5 * wordmark.clientWidth / textWidth) + 'px');
    }
  }

  new ResizeObserver(fitWordmark).observe(wordmark);
  document.fonts.ready.then(fitWordmark);

  const footer = wordmark.closest('footer');
  const header = document.querySelector('.el-hero-header');
  const revealLayout = matchMedia('(width >= 960px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  function updateFooterReveal() {
    const availableHeight = document.documentElement.clientHeight - (header?.offsetHeight ?? 0);
    footer.toggleAttribute('data-footer-reveal', revealLayout.matches && footer.offsetHeight <= availableHeight);
  }

  const revealObserver = new ResizeObserver(updateFooterReveal);
  revealObserver.observe(footer);
  if (header) revealObserver.observe(header);
  window.addEventListener('resize', updateFooterReveal);
  revealLayout.addEventListener('change', updateFooterReveal);
  updateFooterReveal();
})();
