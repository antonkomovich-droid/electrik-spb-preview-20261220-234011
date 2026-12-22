const geography = document.querySelector('#service-area');

function openDistrictRequest(button) {
  openRequest('Район выезда: ' + button.textContent.trim());
}

if (geography) {
  const map = geography.querySelector('.el-geography-svg');
  const panel = map.closest('figure');
  const dialog = document.querySelector('#el-request');
  const tooltip = document.createElement('span');
  tooltip.className = 'el-geography-tooltip';
  tooltip.hidden = true;
  panel.append(tooltip);


  const entries = Array.from(geography.querySelectorAll('[data-district]'), button => {
    const district = geography.querySelector('#' + button.dataset.district);
    const marker = geography.querySelector('#marker-' + button.dataset.district);
    const anchor = marker.transform.baseVal.getItem(0).matrix;
    const bounds = district.getBBox();
    const candidates = [];

    for (let y = bounds.y + 2; y < bounds.y + bounds.height; y += 4) {
      for (let x = bounds.x + 2; x < bounds.x + bounds.width; x += 4) {
        if (!district.isPointInFill(new DOMPoint(x, y))) continue;
        const clearance = [4, 8, 12].filter(radius =>
          [[radius, 0], [-radius, 0], [0, radius], [0, -radius]].every(([dx, dy]) =>
            district.isPointInFill(new DOMPoint(x + dx, y + dy))
          )
        ).length;
        candidates.push({ x, y, score: Math.hypot(x - anchor.e, y - anchor.f) - clearance * 16 });
      }
    }

    candidates.sort((a, b) => a.score - b.score);
    const line = document.createElementNS(map.namespaceURI, 'line');
    line.setAttribute('class', 'el-geography-marker-leader');
    marker.parentNode.insertBefore(line, marker.parentNode.firstChild);
    return { button, district, marker, candidates, line };
  }).sort((a, b) => a.candidates.length - b.candidates.length);

  function placeMarkers() {
    const matrix = map.getScreenCTM();
    const scale = matrix && Math.hypot(matrix.a, matrix.b);
    if (!scale) return;

    const spacing = 22 / scale;
    const used = [];
    const view = map.viewBox.baseVal;
    for (const { marker, candidates, line } of entries) {
      const anchor = candidates[0];
      if (!anchor) continue;
      const fits = point => used.every(other => Math.hypot(point.x - other.x, point.y - other.y) >= spacing);
      let position = candidates.find(fits);

      if (!position) {
        // Give crowded districts a short leader when there's no room inside the boundary.
        for (let radius = spacing; !position && radius <= spacing * 5; radius += spacing / 2) {
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
            const point = { x: anchor.x + Math.cos(angle) * radius, y: anchor.y + Math.sin(angle) * radius };
            const inset = spacing / 2;
            if (point.x < view.x + inset || point.x > view.x + view.width - inset ||
                point.y < view.y + inset || point.y > view.y + view.height - inset) continue;
            if (fits(point)) {
              position = point;
              break;
            }
          }
        }
      }

      marker.style.display = position ? '' : 'none';
      const hasLeader = position && !candidates.includes(position);
      line.style.display = hasLeader ? '' : 'none';
      if (!position) continue;
      if (hasLeader) {
        line.setAttribute('x1', anchor.x);
        line.setAttribute('y1', anchor.y);
        line.setAttribute('x2', position.x);
        line.setAttribute('y2', position.y);
      }
      used.push(position);
      marker.setAttribute('transform', 'translate(' + position.x + ' ' + position.y + ') scale(' + 1 / scale + ')');
    }
  }

  let current;
  function show(entry) {
    if (current) {
      for (const element of [current.button, current.district, current.marker]) {
        element.classList.remove('is-highlighted');
      }
    }
    current = entry;
    tooltip.hidden = !entry;
    if (!entry) return;

    for (const element of [entry.button, entry.district, entry.marker]) {
      element.classList.add('is-highlighted');
    }
    tooltip.textContent = entry.button.textContent.trim();
    const position = (entry.marker.style.display ? entry.district : entry.marker).getBoundingClientRect();
    const bounds = panel.getBoundingClientRect();
    const scale = bounds.width / panel.offsetWidth || 1;
    const x = (position.left + position.width / 2 - bounds.left) / scale;
    const y = (position.top - bounds.top) / scale;
    const left = Math.max(4, Math.min(x - tooltip.offsetWidth / 2, panel.clientWidth - tooltip.offsetWidth - 4));
    tooltip.style.left = left + 'px';
    tooltip.style.top = Math.max(4, y - tooltip.offsetHeight - 6) + 'px';
  }

  for (const entry of entries) {
    for (const element of [entry.button, entry.district, entry.marker]) {
      element.addEventListener('click', () => {
        if (dialog.open || (element === entry.button && element.closest('#el-geography-districts'))) return;
        show(null);
        openDistrictRequest(entry.button);
      });
      element.addEventListener('pointerenter', () => show(entry));
      element.addEventListener('pointerleave', () => {
        if (current === entry) show(null);
      });
    }
    entry.button.addEventListener('focus', () => show(entry));
    entry.button.addEventListener('blur', () => {
      if (current === entry) show(null);
    });
  }

  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width && height && !panel.classList.contains('has-yandex-map')) {
      // Fit the visible map to its box without changing the projection or district paths.
      const span = Math.max(910, Math.min(2350, 724 * width / height));
      map.setAttribute('viewBox', [1000 - span, 0, span, 724].join(' '));
    }
    placeMarkers();
    if (current) show(current);
  });
  observer.observe(map);
}
