(() => {
  const catalog = electricianPriceCatalog;
  const byCode = new Map(catalog.flatMap(([, entries]) => entries.map(entry => [entry[0], entry])));
  const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0 });

  function formatPrice(amount, startingAt) {
    return (startingAt ? 'от ' : '') + money.format(amount);
  }

  for (const element of document.querySelectorAll('[data-price-codes]')) {
    const variants = element.dataset.priceCodes.split(' ').map(code => byCode.get(code));
    if (variants.some(entry => !entry)) continue;

    const minimum = variants.reduce((lowest, entry) => entry[3] < lowest[3] ? entry : lowest);
    element.textContent = formatPrice(minimum[3], variants.length > 1 || minimum[4]);
  }

  const dialog = document.querySelector('#el-full-price');
  const categories = dialog.querySelector('[data-price-categories]');
  const categorySelect = dialog.querySelector('[data-price-category-select]');
  const search = dialog.querySelector('[data-price-search]');
  const rows = dialog.querySelector('[data-price-rows]');
  const resultTitle = dialog.querySelector('[data-price-heading]');
  const status = dialog.querySelector('[data-price-status]');
  const scrollArea = dialog.querySelector('.el-full-price-scroll');

  let activeCategory = catalog[0][0];
  const buttons = new Map();

  for (const title of ['', ...catalog.map(([name]) => name)]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title || 'Все категории';
    button.setAttribute('aria-pressed', String(title === activeCategory));
    button.addEventListener('click', () => {
      buttons.get(activeCategory).setAttribute('aria-pressed', 'false');
      activeCategory = title;
      button.setAttribute('aria-pressed', 'true');
      if (categorySelect) categorySelect.value = title;
      render();
    });
    buttons.set(title, button);
    categories.append(button);
    if (categorySelect) categorySelect.add(new Option(button.textContent, title));
  }

  if (categorySelect) {
    categorySelect.value = activeCategory;
    categorySelect.hidden = false;
    categorySelect.addEventListener('change', () => buttons.get(categorySelect.value)?.click());
  }

  function normalize(text) {
    return text.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  }

  function cell(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }

  function render() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const fragment = document.createDocumentFragment();
    resultTitle.textContent = activeCategory || 'Все категории';
    let count = 0;
    for (const [title, services] of catalog) {
      if (activeCategory && title !== activeCategory) continue;
      const matches = services.filter(([code, name]) => {
        const searchable = normalize(title + ' ' + name + ' ' + code);
        return words.every(word => searchable.includes(word));
      });
      if (!matches.length) continue;

      if (!activeCategory) {
        const heading = document.createElement('tr');
        const label = cell('th', title);
        label.colSpan = 2;
        heading.className = 'el-full-price-category';
        heading.append(label);
        fragment.append(heading);
      }

      let lastGroup = '';
      for (const [, name, unit, amount, startingAt] of matches) {
        const match = name.match(/^(Установка, (?:накладной|встраиваемый) монтаж) — (.+)$/u);
        const group = match
          ? (match[1].includes('накладной') ? 'Накладной монтаж' : 'Встраиваемый монтаж')
          : (title === catalog[0][0] ? 'Другие работы' : '');
        if (group && group !== lastGroup) {
          const subheading = document.createElement('tr');
          subheading.className = 'el-full-price-subcategory';
          const label = cell('th', group);
          label.colSpan = 2;
          subheading.append(label);
          fragment.append(subheading);
        }
        lastGroup = group;

        const row = document.createElement('tr');
        const nameText = match?.[2] ?? name;
        const label = cell('th', nameText[0].toLocaleUpperCase('ru') + nameText.slice(1));
        label.scope = 'row';
        const unitSuffix = unit === 'м²' ? ' / м²' : (/^пог\.\s*м/u.test(unit) ? ' / пог. м' : '');
        row.append(label, cell('td', formatPrice(amount, startingAt) + unitSuffix));
        fragment.append(row);
      }
      count += matches.length;
    }

    rows.replaceChildren(fragment);
    status.textContent = count ? '' : 'По вашему запросу ничего не найдено.';
    scrollArea.hidden = count === 0;
    scrollArea.scrollTop = 0;
  }

  search.addEventListener('input', render);
  render();
})();
