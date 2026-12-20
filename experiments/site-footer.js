(() => {
  const footer = document.querySelector('[data-site-footer]');
  if (!footer) return;

  const email = footer.dataset.email.trim();
  if (email) {
    const link = footer.querySelector('[data-footer-email]');
    link.href = 'mailto:' + email;
    const clip = document.createElement('span');
    clip.className = 'el-menu-flip';
    const text = document.createElement('span');
    text.className = 'el-menu-flip-text';
    text.textContent = email;
    const hover = document.createElement('span');
    hover.setAttribute('aria-hidden', 'true');
    hover.textContent = email;
    text.append(hover);
    clip.append(text);
    link.replaceChildren(clip);
    footer.querySelector('[data-footer-email-placeholder]').hidden = true;
    link.closest('[data-footer-email-row]').hidden = false;
  }

  // The cases section is currently hidden by the page.
  const cases = footer.querySelector('[data-footer-cases]');
  if (document.querySelector('#cases-carousel')?.hidden) {
    cases.removeAttribute('href');
    cases.setAttribute('aria-disabled', 'true');
  }

  const dialog = document.querySelector('#el-final-contact-consent');
  const title = dialog.querySelector('h2');
  const agreementUrl = document.querySelector('[data-contact-request]').dataset.agreementUrl;
  for (const [selector, url, label] of [
    ['[data-footer-privacy]', footer.dataset.privacyUrl, 'Политика конфиденциальности'],
    ['[data-footer-agreement]', agreementUrl, 'Пользовательское соглашение']
  ]) {
    const link = footer.querySelector(selector);
    if (url?.trim()) {
      link.href = url;
      continue;
    }
    link.addEventListener('click', event => {
      event.preventDefault();
      title.textContent = label;
      dialog.showModal();
    });
  }

})();
