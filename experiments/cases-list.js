(() => {
  const section = document.querySelector('#cases-list');
  const list = section.querySelector('.el-cases-list-items');
  const more = section.querySelector('.el-cases-list-more');
  const template = section.querySelector('template');
  const initialCount = 4;
  const rows = [];

  for (const card of document.querySelectorAll('#cases .el-work-card')) {
    const trigger = card.querySelector('[data-open-dialog]');
    const dialog = document.getElementById(trigger.dataset.openDialog);
    const photo = dialog.querySelector('.el-content-gallery [data-stock-photo]');
    const [district, duration] = card.querySelector('.el-work-meta').textContent.split(' · ');
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('button').dataset.openDialog = dialog.id;
    row.querySelector('.el-cases-list-district').textContent = district;
    row.querySelector('.el-cases-list-duration').textContent = duration;
    row.querySelector('.el-cases-list-name').textContent = card.querySelector('h3').textContent;
    row.querySelector('.el-cases-list-price').textContent = card.querySelector('.el-work-price').textContent;
    const image = row.querySelector('.el-cases-list-photo');
    if (photo) image.src = './assets/stock/' + photo.dataset.stockPhoto + '.jpg';
    else image.hidden = true;
    row.hidden = rows.length >= initialCount;
    rows.push(row);
  }

  if (!rows.length) return;
  list.append(...rows);
  section.hidden = false;
  more.hidden = rows.length <= initialCount;

  more.addEventListener('click', () => {
    const remaining = rows.filter(row => row.hidden);
    remaining.forEach(row => { row.hidden = false; });
    more.hidden = true;
    remaining[0]?.querySelector('button').focus();
  });
})();
