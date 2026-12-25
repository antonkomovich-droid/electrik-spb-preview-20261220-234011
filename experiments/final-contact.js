(() => {
  const form = document.querySelector('[data-contact-request]');
  if (!form) return;

  const phone = form.elements.phone;
  const photo = form.elements.photo;
  const consent = form.querySelector('[data-contact-consent]');
  const consentDialog = document.querySelector('#el-final-contact-consent');
  const submit = form.querySelector('[type="submit"]');
  const remove = form.querySelector('[data-contact-remove]');
  const fileName = form.querySelector('[data-contact-file-name]');
  const status = form.querySelector('[role="status"]');
  const maxPhotoSize = 10 * 1024 * 1024;
  let submitting = false;

  const consentUrl = form.dataset.consentUrl.trim();
  const agreementUrl = form.dataset.agreementUrl.trim();
  const agreement = form.querySelector('[data-contact-agreement]');
  const documentTitle = consentDialog.querySelector('h2');
  for (const [link, url, title] of [
    [consent, consentUrl, 'Обработка персональных данных'],
    [agreement, agreementUrl, 'Пользовательское соглашение']
  ]) {
    if (url) {
      link.href = url;
      continue;
    }
    link.addEventListener('click', event => {
      event.preventDefault();
      documentTitle.textContent = title;
      consentDialog.showModal();
    });
  }

  function updatePhoneValidity() {
    const value = phone.value.trim();
    const digits = value.replace(/\D/g, '');
    const valid = !value || (/^\+?[\d\s()-]+$/.test(value) && (
      value.startsWith('+') ? digits.length >= 10 && digits.length <= 15 :
        digits.length === 10 || (/^[78]/.test(digits) && digits.length === 11)
    ));
    phone.setCustomValidity(valid ? '' : 'Введите номер телефона в формате +7 (___) ___-__-__.');
  }

  function clearPhoto() {
    photo.value = '';
    fileName.textContent = '';
    remove.hidden = true;
  }

  phone.addEventListener('input', updatePhoneValidity);
  phone.addEventListener('change', updatePhoneValidity);
  photo?.addEventListener('change', () => {
    const file = photo.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/') || file.size > maxPhotoSize) {
      clearPhoto();
      status.textContent = 'Выберите фотографию размером до 10 МБ.';
      return;
    }
    fileName.textContent = file.name;
    remove.hidden = false;
    status.textContent = '';
  });

  remove?.addEventListener('click', () => {
    clearPhoto();
    status.textContent = 'Фотография удалена.';
    photo.focus();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;

    updatePhoneValidity();
    if (!form.reportValidity()) return;

    const endpoint = form.dataset.endpoint.trim();
    if (!endpoint || !consentUrl || !agreementUrl) {
      status.textContent = 'Отправка с сайта пока недоступна. Позвоните по номеру рядом с формой.';
      return;
    }

    submitting = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Отправляем заявку…';

    try {
      const data = new FormData(form);
      if (!photo?.files.length) data.delete('photo');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data
      });
      const result = response.ok ? await response.json() : null;
      if (result?.ok !== true) throw new Error('Request was not confirmed');

      form.reset();
      if (photo) clearPhoto();
      status.textContent = 'Заявка отправлена.';
    } catch {
      status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.';
    } finally {
      submitting = false;
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });

  submit.disabled = false;
})();
