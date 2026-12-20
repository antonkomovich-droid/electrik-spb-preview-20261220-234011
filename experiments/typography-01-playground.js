(() => {
  const panel = document.querySelector('[data-playground]');
  const preview = document.body;
  const scopeSelect = panel.querySelector('[data-scope]');
  const controls = panel.querySelector('[data-controls]');
  const pick = panel.querySelector('[data-pick]');
  const currentTarget = panel.querySelector('[data-current-target]');
  const main = preview.querySelector('main');
  const presetSelect = panel.querySelector('[data-presets]');
  const presetName = panel.querySelector('[data-preset-name]');
  const loadButton = panel.querySelector('[data-load]');
  const exportField = panel.querySelector('[data-export-field]');
  const exportText = panel.querySelector('[data-export-text]');
  const status = panel.querySelector('[data-status]');
  const fileStatus = panel.querySelector('[data-file-status]');
  const fileSave = panel.querySelector('[data-file-save]');
  const projectStylesheet = document.querySelector('[data-playground-project-css]');
  const projectVariant = panel.dataset.playground === 'industrial-01' ? 'industrial-01' : 'typography-01';
  const projectEndpoint = '/__playground/' + projectVariant;
  const storageKey = 'el-' + projectVariant + '-playground-v1';
  const global = 'global';
  const contentScopes = ['services', 'prices', 'diagnostics', 'cases', 'quiz'];
  const cardScopes = ['hero', 'services', 'cases', 'quiz'];
  const leadScopes = ['services', 'prices', 'diagnostics'];
  const actionScopes = ['services', 'prices', 'cases', 'quiz'];
  const scopes = new Map([...scopeSelect.options].map(option => [
    option.value, option.value === global ? preview : document.getElementById(option.value),
  ]));
  const settings = [
    ['Максимальная ширина контейнера', '--play-container', 680, 2000, 1, 'px'],
    ['Ширина контейнера', '--play-container-width', 70, 100, .25, '%'],
    ['Боковое поле контейнера', '--play-container-gutter', 0, 100, 1, 'px'],
    ['Заголовок первого экрана', '--type-display', 26, 110, 1, 'px', ['hero']],
    ['Заголовок первого экрана на мобильном', '--type-display-mobile', 24, 58, 1, 'px', ['hero'], 'clamp(30px, 8.5vw, 46px)'],
    ['Межстрочный интервал первого заголовка', '--play-hero-line', .8, 1.5, .01, '', ['hero']],
    ['Заголовок секции', '--type-section', 24, 86, 1, 'px', contentScopes],
    ['Заголовок карточки', '--type-card', 14, 44, 1, 'px', cardScopes],
    ['Межстрочный интервал заголовков секций', '--play-heading-line', .8, 1.65, .01, '', contentScopes],
    ['Межстрочный интервал карточек', '--play-card-line', .85, 1.7, .01, '', cardScopes],
    ['Межбуквенный интервал заголовков', '--play-heading-tracking', -.12, .08, .01, 'em', contentScopes],
    ['Межстрочный интервал пояснений', '--play-lead-line', 1, 2, .01, '', ['hero', ...leadScopes]],
    ['Межстрочный интервал основного текста', '--play-copy-line', 1, 2, .01, '', contentScopes],
    ['Пояснение под заголовком', '--type-lead', 13, 35, 1, 'px', leadScopes],
    ['Описание первого экрана', '--play-hero-lead', 13, 35, 1, 'px', ['hero']],
    ['Заголовок услуги на мобильном', '--play-service-mobile-title', 12, 30, 1, 'px', ['services'], '16px'],
    ['Основной текст', '--type-text', 12, 28, 1, 'px', contentScopes],
    ['Вопрос квиза', '--type-question', 20, 66, 1, 'px', ['quiz']],
    ['Подписи и табы', '--type-meta', 10, 25, 1, 'px'],
    ['Текст стандартной кнопки', '--type-action', 12, 28, 1, 'px', actionScopes],
    ['Вертикальный отступ секции', '--space-section', 20, 180, 1, 'px', ['services', 'prices', 'cases', 'quiz']],
    ['Нижний отступ первого экрана', '--play-hero-padding', 0, 130, 1, 'px', ['hero']],
    ['Вертикальный отступ диагностики', '--play-diagnostics-padding', 16, 150, 1, 'px', ['diagnostics']],
    ['Внутренний отступ карточек услуг', '--space-panel', 8, 64, 1, 'px', ['services']],
    ['Боковой отступ условий визита', '--play-conditions-inline-padding', 8, 64, 1, 'px', ['prices']],
    ['Внутренний отступ квиза', '--play-quiz-padding', 8, 64, 1, 'px', ['quiz'], 'clamp(24px, 3vw, 52px)'],
    ['Промежуток сетки', '--space-grid', 4, 56, 1, 'px', ['prices', 'cases']],
    ['Расстояние между карточками услуг', '--play-service-card-gap', 4, 56, 1, 'px', ['services']],
    ['Промежуток между группами', '--space-content', 12, 96, 1, 'px', ['services', 'prices', 'cases', 'diagnostics', 'hero']],
    ['Промежуток между колонками первого экрана', '--play-hero-gap', 12, 170, 1, 'px', ['hero']],
    ['Высота основной кнопки', '--play-cta-height', 40, 120, 1, 'px', ['hero']],
    ['Ширина основной кнопки', '--play-cta-width', 150, 560, 1, 'px', ['hero']],
    ['Кегль основной кнопки', '--play-cta-text', 14, 32, 1, 'px', ['hero']],
    ['Высота стандартной кнопки', '--play-action-height', 40, 95, 1, 'px', actionScopes],
    ['Высота навигации квиза', '--play-action-compact', 40, 85, 1, 'px', ['quiz']],
    ['Скругление кнопок', '--play-button-radius', 0, 30, 1, 'px'],
    ['Скругление карточек', '--play-card-radius', 0, 36, 1, 'px', cardScopes],
    ['Базовая высота карточек услуг', '--play-service-height', 130, 560, 1, 'px', ['services']],
    ['Минимальная высота квиза', '--play-quiz-height', 0, 850, 1, 'px', ['quiz']],
  ];
  const buttonSelector = 'button, .el-content-tab, .el-content-button';
  const textSelector = 'h1, h2, h3, h4, p, small, strong, a, .el-content-service label, .el-quiz-option-text, .el-hero-phone, .el-hero-hours, .el-hero-brand';
  const boxSelector = '.el-content-photo, .el-wf-wrap, section, article, aside, header, .el-wf-hero-content, .el-quiz-workspace, .el-quiz-options label, .el-content-steps li, .el-hero-principles li, .el-content-tabs, .el-quiz-options';
  const pickable = [buttonSelector, textSelector, boxSelector].join(', ');
  const typographySettings = [
    ['Размер текста', 'font-size', 9, 110, 1, 'px'],
    ['Высота строки', 'line-height', 10, 160, 1, 'px'],
    ['Межбуквенный интервал', 'letter-spacing', -8, 12, .1, 'px'],
    ['Насыщенность', 'font-weight', 400, 700, 100, ''],
    ['Ширина текстовой области', 'max-width', 90, 1600, 1, 'px'],
    ['Отступ сверху', 'margin-block-start', 0, 140, 1, 'px'],
    ['Отступ снизу', 'margin-block-end', 0, 140, 1, 'px'],
  ];
  const boxSettings = [
    ['Ширина', 'width', 40, 1920, 1, 'px'],
    ['Максимальная ширина', 'max-width', 40, 1920, 1, 'px'],
    ['Минимальная высота', 'min-height', 0, 1200, 1, 'px'],
    ['Внутренний отступ сверху', 'padding-block-start', 0, 150, 1, 'px'],
    ['Внутренний отступ снизу', 'padding-block-end', 0, 150, 1, 'px'],
    ['Боковой внутренний отступ', 'padding-inline', 0, 150, 1, 'px'],
  ];
  const buttonSettings = [
    ['Размер текста кнопки', 'font-size', 10, 36, 1, 'px'],
    ['Высота строки', 'line-height', 10, 72, 1, 'px'],
    ['Ширина кнопки', 'min-width', 0, 620, 1, 'px'],
    ['Высота кнопки', 'min-height', 0, 150, 1, 'px'],
    ['Боковой внутренний отступ', 'padding-inline', 0, 90, 1, 'px'],
    ['Скругление', 'border-radius', 0, 40, 1, 'px'],
  ];
  const knownElements = new Map();
  let selectedElement = null;
  let values = {};
  let presets = {};
  let projectBaseline = null;
  let project = null;
  let projectValues = {};
  let saveTimer;
  let saving = false;
  let editCount = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    values = saved.values ?? {};
    presets = saved.presets ?? {};
    projectBaseline = saved.projectBaseline ?? null;
  } catch {
    status.textContent = 'Хранилище недоступно. Настройки действуют в текущей вкладке.';
  }
  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ values, presets, projectBaseline }));
      return true;
    } catch {
      status.textContent = 'Хранилище недоступно. Можно экспортировать текущие значения в CSS.';
      return false;
    }
  }
  function activeIn(scope, allowed) {
    return scope === global || !allowed || allowed.includes(scope);
  }
  function normalized(raw, min, max, step) {
    const rounded = min + Math.round((Number(raw) - min) / step) * step;
    return Number(Math.max(min, Math.min(max, rounded)).toFixed(2));
  }
  function getElementSettings(target) {
    if (target.matches(buttonSelector)) return buttonSettings;
    if (target.matches(textSelector)) return typographySettings;
    return boxSettings;
  }

  function elementSelector(element) {
    const parts = [];
    let item = element;
    while (!item.id && item !== main) {
      const index = [...item.parentElement.children].indexOf(item) + 1;
      parts.unshift(item.localName + ':nth-child(' + index + ')');
      item = item.parentElement;
    }
    parts.unshift(item.id ? '#' + CSS.escape(item.id) : 'main');
    return parts.join(' > ');
  }

  function resolveElement(selector) {
    if (!knownElements.has(selector)) {
      try {
        const element = main.querySelector(selector);
        if (element?.matches(pickable)) knownElements.set(selector, element);
      } catch {
        return null;
      }
    }
    return knownElements.get(selector);
  }

  function groups() {
    const result = [...scopes].map(([key, target]) => [
      key, target, settings.filter(([, , , , , , allowed]) => activeIn(key, allowed)),
    ]);
    for (const key of Object.keys(values).filter(key => key.startsWith('element:'))) {
      resolveElement(key.slice(8));
    }
    for (const [selector, element] of knownElements) {
      result.push(['element:' + selector, element, getElementSettings(element)]);
    }
    return result;
  }

  function applyValues() {
    for (const [scope, target, rows] of groups()) {
      for (const [, property, min, max, step, unit] of rows) {
        const value = values[scope]?.[property];
        if (Number.isFinite(value)) {
          target.style.setProperty(property, normalized(value, min, max, step) + unit);
        } else {
          target.style.removeProperty(property);
        }
      }
    }
  }
  function inheritedValue(scope, property, unit, fallback) {
    const target = scopes.get(scope);
    const own = target.style.getPropertyValue(property);
    target.style.removeProperty(property);
    const declared = getComputedStyle(target).getPropertyValue(property).trim() || fallback;
    let amount = parseFloat(declared);
    if (unit === 'px' && declared && !/^[-.\d]+px$/.test(declared)) {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;';
      probe.style.width = declared;
      target.append(probe);
      amount = probe.getBoundingClientRect().width;
      probe.remove();
    }
    if (own) target.style.setProperty(property, own);
    return Number.isFinite(amount) ? amount : 0;
  }
  function readElementValue(element, property) {
    const style = getComputedStyle(element);
    const amount = parseFloat(style.getPropertyValue(property));
    if (Number.isFinite(amount)) return amount;
    if (property === 'max-width') return element.getBoundingClientRect().width;
    if (property === 'line-height') return parseFloat(style.fontSize) * 1.2;
    return 0;
  }

  function renderControls() {
    const scope = selectedElement ? 'element:' + elementSelector(selectedElement) : scopeSelect.value;
    const rows = selectedElement ? getElementSettings(selectedElement) :
      settings.filter(([, , , , , , allowed]) => activeIn(scope, allowed));
    if (selectedElement) {
      const isText = selectedElement.matches(textSelector + ', ' + buttonSelector);
      currentTarget.textContent = isText ? selectedElement.textContent.trim().slice(0, 72) :
        (selectedElement.matches('.el-wf-wrap') ? 'Контейнер секции' : 'Выбранный блок');
    } else {
      currentTarget.textContent = scopeSelect.selectedOptions[0].textContent;
    }
    controls.replaceChildren();

    for (const [label, property, min, max, step, unit, , fallback] of rows) {
      const row = document.createElement('div');
      row.className = 'el-playground-setting';
      const title = document.createElement('span');
      title.textContent = unit ? label + ' (' + unit + ')' : label;
      const fieldState = document.createElement('span');
      fieldState.className = 'el-playground-setting-state';
      fieldState.dataset.scope = scope;
      fieldState.dataset.property = property;
      const inputs = document.createElement('div');
      inputs.className = 'el-playground-value';
      const range = document.createElement('input');
      const number = document.createElement('input');
      range.type = 'range';
      number.type = 'number';
      for (const input of [range, number]) {
        input.min = min;
        input.max = max;
        input.step = step;
        input.setAttribute('aria-label', input === number ? label + ', точное значение' : label);
      }
      const initial = selectedElement
        ? readElementValue(selectedElement, property)
        : inheritedValue(scope, property, unit, fallback);
      const effective = normalized(initial, min, max, step);
      range.value = values[scope]?.[property] ?? effective;
      number.value = range.value;
      function setValue(value) {
        const local = values[scope] ??= {};
        if (value === '') delete local[property];
        else local[property] = normalized(value, min, max, step);
        applyValues();
        range.value = local[property] ?? effective;
        if (!exportField.hidden) updateExport();
        persist();
        scheduleProjectSave();
      }
      range.addEventListener('input', () => {
        setValue(range.value);
        number.value = range.value;
      });
      number.addEventListener('input', () => {
        if (!number.validity.badInput) setValue(number.value);
      });
      number.addEventListener('change', () => {
        number.value = values[scope]?.[property] ?? effective;
      });
      inputs.append(range, number);
      row.append(title, inputs, fieldState);
      controls.append(row);
    }
    updateFieldStates();
  }
  function renderPresets(selected = '') {
    presetSelect.replaceChildren(new Option('Выбрать вариант', ''));
    for (const name of Object.keys(presets).sort((a, b) => a.localeCompare(b, 'ru'))) {
      presetSelect.add(new Option(name, name));
    }
    presetSelect.value = selected;
    loadButton.disabled = !presetSelect.value;
  }
  function collectCss() {
    const blocks = [];
    for (const [scope, , rows] of groups()) {
      const rules = rows.filter(([, property]) => Number.isFinite(values[scope]?.[property]));
      if (!rules.length) continue;
      const selector = scope === global ? '.el-playground-preview' :
        '.el-playground-preview ' + (scope.startsWith('element:') ? scope.slice(8) : '#' + scope);
      const declarations = rules.map(([, property, min, max, step, unit]) =>
        '  ' + property + ': ' + normalized(values[scope][property], min, max, step) + unit + ';');
      blocks.push(selector + ' {\n' + declarations.join('\n') + '\n}');
    }
    return blocks.join('\n\n');
  }

  function updateExport() {
    exportText.value = collectCss();
  }

  function readProjectValues(css) {
    const saved = {};
    for (const [, selector, body] of css.matchAll(/\.el-playground-preview(?: ([^{}]+?))? \{([^{}]*)\}/g)) {
      for (const [, property, value] of body.matchAll(/^  ([a-z0-9-]+): (-?\d+(?:\.\d+)?)(?:px|em|%)?;$/gm)) {
        const scope = property.startsWith('--') ? (selector?.slice(1) ?? global) : 'element:' + selector;
        (saved[scope] ??= {})[property] = Number(value);
      }
    }
    return saved;
  }

  function updateFieldStates() {
    for (const field of controls.querySelectorAll('.el-playground-setting-state')) {
      const { scope, property } = field.dataset;
      const value = values[scope]?.[property];
      const saved = projectValues[scope]?.[property];
      field.textContent = value !== saved ? 'Черновик' : saved === undefined ? 'Исходное значение' : 'Записано в CSS';
    }
  }

  function updateFileStatus() {
    updateFieldStates();
    fileSave.disabled = !project || saving;
    if (!project) {
      fileStatus.textContent = 'Запись в CSS недоступна. Настройки остаются в браузере.';
    } else if (collectCss() !== project.css) {
      fileStatus.textContent = 'Правки ещё не записаны в CSS проекта.';
    } else {
      fileStatus.textContent = 'CSS проекта синхронизирован.';
    }
  }

  async function loadProject() {
    if (location.protocol === 'file:') {
      updateFileStatus();
      return;
    }
    try {
      const response = await fetch(projectEndpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const saved = await response.json();
      if (typeof saved.css !== 'string' || typeof saved.revision !== 'string') throw new Error();
      const draft = collectCss();
      project = saved;
      projectValues = readProjectValues(saved.css);
      const hasLocalDraft = draft !== (projectBaseline ?? '');
      if (!editCount && !hasLocalDraft) {
        values = structuredClone(projectValues);
        projectBaseline = saved.css;
        persist();
      }
      projectStylesheet.disabled = true;
      applyValues();
      renderControls();
      updateFileStatus();
    } catch {
      updateFileStatus();
    }
  }

  async function saveToProject() {
    await projectReady;
    if (!project || saving) return;

    const css = collectCss();
    if (css === project.css) {
      updateFileStatus();
      return;
    }
    saving = true;
    const version = editCount;
    fileSave.disabled = true;
    fileStatus.textContent = 'Записываем CSS…';

    try {
      const response = await fetch(projectEndpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: project.revision, css }),
      });
      if (response.status === 409) {
        project = null;
        fileStatus.textContent = 'CSS обновился в другой вкладке. Черновик сохранён. Обновите страницу для сверки.';
        return;
      }
      if (!response.ok) throw new Error();
      project = await response.json();
      projectValues = readProjectValues(project.css);
      projectBaseline = project.css;
      persist();
      updateFieldStates();
      fileStatus.textContent = version === editCount ? 'Записано в ' + projectVariant + '-saved.css.' : 'Есть новые правки.';
    } catch {
      fileStatus.textContent = 'Записать CSS не удалось. Черновик сохранён в браузере.';
    } finally {
      saving = false;
      fileSave.disabled = !project;
      if (version !== editCount && project) {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveToProject, 0);
      }
    }
  }

  function scheduleProjectSave() {
    editCount++;
    clearTimeout(saveTimer);
    updateFieldStates();
    fileStatus.textContent = 'Правки ожидают записи в CSS…';
    saveTimer = setTimeout(async () => {
      await projectReady;
      if (project) saveToProject();
      else updateFileStatus();
    }, 400);
  }
  function clearSelection() {
    selectedElement?.removeAttribute('data-playground-selected');
    selectedElement = null;
  }

  let picking = false;

  function updatePicking() {
    preview.toggleAttribute('data-playground-picking', panel.open && picking);
    if (!panel.open || !picking) clearSelection();
    if (panel.open) renderControls();
  }

  main.addEventListener('click', event => {
    if (!panel.open || !picking) return;
    let element = event.target.closest(pickable);
    for (const button of event.target.querySelectorAll('button:disabled')) {
      const rect = button.getBoundingClientRect();
      if (event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom) {
        element = button;
        break;
      }
    }
    if (!element || !main.contains(element)) return;

    event.preventDefault();
    event.stopPropagation();
    clearSelection();
    selectedElement = element;
    knownElements.set(elementSelector(element), element);
    element.setAttribute('data-playground-selected', '');
    renderControls();
    controls.scrollIntoView({ block: 'nearest' });
  }, true);

  scopeSelect.addEventListener('change', () => {
    clearSelection();
    renderControls();
    if (scopeSelect.value !== global) scopes.get(scopeSelect.value).scrollIntoView({ block: 'start' });
  });
  panel.addEventListener('toggle', updatePicking);
  pick.checked = false;
  pick.addEventListener('change', () => {
    picking = pick.checked;
    updatePicking();
  });
  presetSelect.addEventListener('change', () => {
    loadButton.disabled = !presetSelect.value;
  });
  panel.querySelector('[data-save]').addEventListener('click', () => {
    const name = presetName.value.trim();
    if (!name) {
      status.textContent = 'Введите название варианта.';
      presetName.focus();
      return;
    }
    presets = { ...presets, [name]: structuredClone(values) };
    renderPresets(name);
    if (persist()) status.textContent = 'Вариант сохранён.';
  });
  loadButton.addEventListener('click', () => {
    values = structuredClone(presets[presetSelect.value]);
    applyValues();
    renderControls();
    updateExport();
    if (persist()) status.textContent = 'Вариант применён.';
    scheduleProjectSave();
  });
  panel.querySelector('[data-reset]').addEventListener('click', () => {
    values = {};
    applyValues();
    renderControls();
    updateExport();
    if (persist()) status.textContent = 'Текущие настройки сброшены.';
    scheduleProjectSave();
  });
  panel.querySelector('[data-export]').addEventListener('click', () => {
    updateExport();
    exportField.hidden = false;
    exportText.focus();
    exportText.select();
    status.textContent = exportText.value ? 'CSS выбран для копирования.' : 'Пока нет изменений для экспорта.';
  });
  fileSave.disabled = true;
  fileSave.addEventListener('click', () => {
    clearTimeout(saveTimer);
    saveToProject();
  });
  const projectReady = loadProject();
  applyValues();
  renderPresets();
  renderControls();
})();
