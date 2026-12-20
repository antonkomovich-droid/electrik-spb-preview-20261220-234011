(() => {
  const section = document.querySelector('#cases');
  const cards = [...section.querySelectorAll('.el-work-card')];
  const list = section.querySelector('.el-works-list');
  const choiceTemplate = section.querySelector('#el-work-choice-template');
  const casePhotos = cards.map(card => {
    const trigger = card.querySelector('[data-open-dialog]');
    const dialog = document.getElementById(trigger.dataset.openDialog);
    return [...dialog.querySelectorAll('.el-content-gallery .el-content-photo')];
  });
  const choices = cards.map((card, index) => {
    const choice = choiceTemplate.content.firstElementChild.cloneNode(true);
    choice.querySelector('.el-work-choice-title').textContent = card.querySelector('h3').textContent;
    choice.querySelector('.el-work-choice-meta').textContent = card.querySelector('.el-work-meta').textContent;
    choice.querySelector('.el-work-choice-price').textContent = card.querySelector('.el-work-price').textContent;
    const firstPhoto = casePhotos[index][0]?.dataset.stockPhoto;
    if (firstPhoto) choice.querySelector('.el-work-choice-thumbnail').dataset.stockPhoto = firstPhoto;
    choice.addEventListener('click', () => selectCase(index));
    return choice;
  });

  function selectCase(index) {
    cards.forEach((card, item) => {
      const selected = index === item;
      card.hidden = !selected;
      choices[item].setAttribute('aria-pressed', String(selected));
    });
  }

  list.append(...choices);
  selectCase(0);
  list.hidden = false;

  for (const [index, card] of cards.entries()) {
    const gallery = card.querySelector('.el-work-gallery');
    const preview = gallery.querySelector('.el-work-preview');
    const photos = casePhotos[index];
    const count = photos.length;
    const firstPhoto = photos[0]?.dataset.stockPhoto;
    if (firstPhoto) preview.dataset.stockPhoto = firstPhoto;
    if (count < 2) continue;

    const counter = document.createElement('span');
    counter.className = 'el-work-photo-count';
    counter.setAttribute('aria-live', 'polite');
    gallery.querySelector('.el-work-photo-stage').append(counter);

    let active = 0;

    function show(index) {
      active = (index + count) % count;
      gallery.dataset.photoFrame = active + 1;
      const photo = photos[active].dataset.stockPhoto;
      if (photo) preview.dataset.stockPhoto = photo;
      else delete preview.dataset.stockPhoto;
      counter.textContent = (active + 1) + ' / ' + count;
    }

    for (const arrow of gallery.querySelectorAll('[data-photo-step]')) {
      arrow.hidden = false;
      arrow.addEventListener('click', () => show(active + Number(arrow.dataset.photoStep)));
    }
    show(0);
  }
})();
