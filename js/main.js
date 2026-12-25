const caseTrack = document.querySelector('[data-case-track]');
if (caseTrack) {
  const caseCards = [...caseTrack.children];
  const casePagination = document.querySelector('[data-case-pagination]');
  function caseScrollBehavior() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  }
  const caseDots = caseCards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Показать кейс ' + (index + 1));
    button.addEventListener('click', () => {
      const offset = card.getBoundingClientRect().left - caseTrack.getBoundingClientRect().left;
      caseTrack.scrollBy({ left: offset, behavior: caseScrollBehavior() });
    });
    casePagination.append(button);
    return button;
  });
  function updateCaseDots() {
    const track = caseTrack.getBoundingClientRect();
    caseCards.forEach((card, index) => {
      const { left, right } = card.getBoundingClientRect();
      caseDots[index].toggleAttribute('data-visible', left >= track.left - 1 && right <= track.right + 1);
    });
  }
  caseTrack.addEventListener('scroll', updateCaseDots, { passive: true });
  new ResizeObserver(updateCaseDots).observe(caseTrack);
  for (const button of document.querySelectorAll('[data-case-direction]')) {
    button.addEventListener('click', () => {
      const [first, second] = caseCards;
      const cardStep = second.offsetLeft - first.offsetLeft;
      caseTrack.scrollBy({
        left: Number(button.dataset.caseDirection) * cardStep,
        behavior: caseScrollBehavior(),
      });
    });
  }
}

const requestDialog = document.querySelector('#el-request');
const requestForm = requestDialog.querySelector('[data-request-form]');
const requestStatus = requestForm.querySelector('[role="status"]');
const demoMessage = 'Прототип: заявка не отправляется.';

function openRequest(task) {
  requestForm.reset();
  requestForm.elements.task.value = task;
  requestStatus.textContent = '';
  requestDialog.showModal();
}

requestForm.addEventListener('submit', event => {
  event.preventDefault();
  requestStatus.textContent = demoMessage;
});

for (const button of document.querySelectorAll('[data-open-request]')) {
  button.addEventListener('click', () => openRequest(''));
}

for (const button of document.querySelectorAll('[data-open-dialog]')) {
  button.addEventListener('click', event => {
    event.preventDefault();
    document.getElementById(button.dataset.openDialog).showModal();
  });
}

for (const dialog of document.querySelectorAll('.el-content-dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;

    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}

for (const button of document.querySelectorAll('[data-request-case]')) {
  button.addEventListener('click', () => {
    const details = button.closest('dialog');
    const caseCard = button.closest('.el-content-case');
    const task = details?.querySelector('h2') ?? caseCard.querySelector('h3');
    details?.close();
    openRequest(task.textContent);
  });
}

const serviceList = document.querySelector('[data-service-list]');
const serviceTabs = document.querySelectorAll('[data-service-group]');
const serviceInputs = [...serviceList.querySelectorAll('input[type="checkbox"]')];
const serviceCount = document.querySelector('[data-service-count]');
const serviceRequestButton = document.querySelector('[data-request-services]');
const serviceCategorySelect = document.querySelector('.el-service-category-select');

for (const tab of serviceTabs) {
  if (serviceCategorySelect) {
    const option = new Option(tab.firstChild.textContent.trim(), tab.dataset.serviceGroup);
    option.selected = tab.getAttribute('aria-pressed') === 'true';
    serviceCategorySelect.add(option);
  }

  const count = tab.querySelector('[data-service-tab-count]');
  if (count) {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    count.textContent = panel.querySelectorAll('.el-content-service').length;
    count.hidden = false;
  }

  tab.addEventListener('click', () => {
    if (serviceCategorySelect) serviceCategorySelect.value = tab.dataset.serviceGroup;
    for (const candidate of serviceTabs) {
      const active = candidate === tab;
      candidate.setAttribute('aria-pressed', String(active));
      document.getElementById(candidate.getAttribute('aria-controls')).hidden = !active;
    }
  });
}

if (serviceCategorySelect && serviceCategorySelect.options.length) {
  serviceCategorySelect.hidden = false;
  serviceCategorySelect.addEventListener('change', () => {
    const tab = [...serviceTabs].find(candidate => candidate.dataset.serviceGroup === serviceCategorySelect.value);
    tab?.click();
  });
}

const priceScroll = document.querySelector('.el-price-table-scroll');
const fullPriceButton = priceScroll?.querySelector('.el-full-price-button');
if (fullPriceButton) {
  const priceFooterCell = fullPriceButton.parentElement;
  const narrowPrice = matchMedia('(width < 640px)');
  const placePriceButton = () => {
    if (narrowPrice.matches) priceScroll.after(fullPriceButton);
    else priceFooterCell.append(fullPriceButton);
  };
  narrowPrice.addEventListener('change', placePriceButton);
  placePriceButton();
}

function selectedServices() {
  return serviceInputs.filter(input => input.checked);
}

function updateSelection() {
  const count = selectedServices().length;
  serviceCount.hidden = count === 0;
  serviceCount.textContent = count || '';
}

serviceList.addEventListener('change', updateSelection);
serviceRequestButton.addEventListener('click', () => {
  const tasks = selectedServices().map(input => '• ' + input.value);
  openRequest(tasks.length ? tasks.join('\n') + '\n\n' : '');
});
updateSelection();

for (const quiz of document.querySelectorAll('[data-quiz]')) {
  initializeQuiz(quiz);
}

function initializeQuiz(quiz) {
  const quizSteps = [...quiz.querySelectorAll('[data-quiz-step]')];
  const quizSummary = quiz.querySelector('[data-quiz-summary]');
  const quizSubmit = quiz.querySelector('[data-quiz-submit]');
  const quizProgress = quiz.querySelector('progress');
  const quizPosition = quiz.querySelector('[data-quiz-position]');
  const quizStatus = quiz.querySelector('[data-quiz-status]');
  const quizBack = quiz.querySelector('[data-quiz-back]');
  const quizNext = quiz.querySelector('[data-quiz-next]');
  let currentStep = 0;

  function showQuizStep() {
    const onSummary = currentStep === quizSteps.length;
    quizSteps.forEach((step, index) => {
      step.hidden = index !== currentStep;
    });
    quizProgress.value = currentStep;
    quizPosition.hidden = onSummary;
    quizPosition.textContent = 'Вопрос ' + (currentStep + 1) + ' из ' + quizSteps.length;
    quizSummary.hidden = !onSummary;
    if (quiz.id === 'el-quiz-modal') {
      quiz.setAttribute('aria-labelledby', onSummary ? 'el-quiz-summary-title' : 'el-quiz-modal-title');
    }
    quizBack.hidden = currentStep === 0;
    quizNext.hidden = onSummary;
    quizSubmit.hidden = !onSummary;
    quizStatus.textContent = '';

    if (onSummary) {
      (quizSummary.querySelector('h3[tabindex]') ?? quizSummary.querySelector('input')).focus();
    } else {
      const step = quizSteps[currentStep];
      (step.querySelector('[data-quiz-question], legend[tabindex]') ?? step.querySelector('input')).focus();
    }
  }

  quiz.addEventListener('change', event => {
    const step = event.target.closest('[data-quiz-step]');
    if (!step) return;

    const input = event.target;
    if (input.type === 'checkbox' && input.checked) {
      for (const other of step.querySelectorAll('input:checked')) {
        if (other !== input && (input.hasAttribute('data-unknown') || other.hasAttribute('data-unknown'))) {
          other.checked = false;
        }
      }
    }
    quizStatus.textContent = '';
  });

  quizNext.addEventListener('click', () => {
    const step = quizSteps[currentStep];
    if (!step.hasAttribute('data-quiz-optional') && !step.querySelector('input:checked')) {
      quizStatus.textContent = 'Выберите ответ, чтобы продолжить.';
      return;
    }
    currentStep++;
    showQuizStep();
  });

  quizBack.addEventListener('click', () => {
    currentStep--;
    showQuizStep();
  });

  quiz.querySelector('[data-quiz-contact]').addEventListener('submit', event => {
    event.preventDefault();
    const phone = event.currentTarget.elements.phone;
    if (phone.value.replace(/\D/g, '').length < 10) {
      quizStatus.textContent = 'Проверьте номер телефона.';
      phone.focus();
      return;
    }
    quizStatus.textContent = demoMessage;
  });
}
