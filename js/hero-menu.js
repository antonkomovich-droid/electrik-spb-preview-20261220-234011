(() => {
  const toggle = document.querySelector('.el-hero-menu-toggle');
  if (!toggle) return;

  const header = toggle.closest('.el-hero-header');
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  const compact = matchMedia('(width < 1200px)');
  header.setAttribute('data-menu-ready', '');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') === 'false'));
  compact.addEventListener('change', () => setOpen(false));

  panel.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a[href]')) setOpen(false);
  });

  document.addEventListener('click', event => {
    if (compact.matches && !header.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    setOpen(false);
    toggle.focus();
  });
})();
