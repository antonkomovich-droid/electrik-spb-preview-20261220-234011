(() => {
  const section = document.querySelector('#service-area');
  const host = section?.querySelector('[data-yandex-map]');
  if (!host) return;

  const assetUrl = new URL('../assets/maps/saint-petersburg-districts.geojson', document.currentScript.src);
  const summary = section.querySelector('.el-geography-summary');
  const dialog = section.querySelector('#el-geography-districts');
  const mapPanel = host.closest('figure');
  const buttons = [...dialog.querySelectorAll('[data-district]')];
  const markers = new Map();
  const anchors = new Map();
  let selected;
  let hovered;
  let setWidgetVisible;

  section.querySelector('[data-geography-open]').addEventListener('click', () => dialog.showModal());

  function updateDistricts() {
    for (const button of buttons) {
      const id = button.dataset.district;
      section.querySelector('#' + id).classList.toggle('is-selected', id === selected);
      button.setAttribute('aria-pressed', String(id === selected));
    }
    for (const [id, { feature, element, caption }] of markers) {
      const active = id === (hovered || selected);
      feature.update({ style: districtStyle(active) });
      caption.hidden = !active;
      element.classList.toggle('is-active', active);
    }
  }

  function select(id) {
    selected = id;
    setWidgetVisible?.(false);
    hovered = undefined;
    updateDistricts();
    const button = buttons.find(button => button.dataset.district === id);
    if (button) openDistrictRequest(button);
  }

  for (const button of buttons) {
    const id = button.dataset.district;
    const anchor = section.querySelector('#marker-' + id).transform.baseVal.getItem(0).matrix;
    anchors.set(id, [anchor.e, anchor.f]);
    button.addEventListener('click', () => {
      dialog.close();
      select(id);
    });
  }

  if (host.hasAttribute('data-local-map')) return;

  const key = window.electricianYandexMapsKey?.trim();
  function showWidget() {
    const toggle = section.querySelector('[data-geography-map-switch]');
    const frame = document.createElement('iframe');
    frame.className = 'el-geography-widget';
    frame.title = 'Цветная карта Санкт-Петербурга от Яндекса';
    frame.loading = 'lazy';
    frame.src = 'https://yandex.ru/map-widget/v1/?ll=29.973600%2C59.945000&z=10&l=map';
    mapPanel.prepend(frame);

    setWidgetVisible = visible => {
      frame.hidden = !visible;
      mapPanel.classList.toggle('has-yandex-widget', visible);
      toggle.textContent = visible ? 'Карта районов' : 'Яндекс Карты';
    };

    toggle.hidden = false;
    toggle.addEventListener('click', () => setWidgetVisible(frame.hidden));
    setWidgetVisible(!selected);
  }

  if (!key) {
    showWidget();
    return;
  }

  function districtStyle(active) {
    return {
      fill: active ? 'rgba(6,71,141,.66)' : 'rgba(6,71,141,.42)',
      stroke: [{ color: '#fff', width: 1.8 }]
    };
  }

  function loadApi() {
    if (window.ymaps3) return window.ymaps3.ready;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://api-maps.yandex.ru/v3/?' + new URLSearchParams({ apikey: key, lang: 'ru_RU' });
      const timer = setTimeout(() => {
        script.remove();
        reject(new Error('Yandex Maps API timeout'));
      }, 10000);
      script.onerror = () => {
        clearTimeout(timer);
        script.remove();
        reject(new Error('Yandex Maps API unavailable'));
      };
      script.onload = async () => {
        try {
          await window.ymaps3.ready;
          resolve();
        } catch (error) {
          reject(error);
        } finally {
          clearTimeout(timer);
        }
      };
      document.head.append(script);
    });
  }

  // Inverse of the saved SVG's Web Mercator projection.
  function coordinatesFromSvg([x, y]) {
    const origin = Math.asinh(Math.tan(60.27 * Math.PI / 180));
    return [29.20 + x * .00182, Math.atan(Math.sinh(origin - y * .00182 * Math.PI / 180)) * 180 / Math.PI];
  }

  let map;
  async function initialize() {
    try {
      const [, collection] = await Promise.all([
        loadApi(),
        fetch(assetUrl).then(response => {
          if (!response.ok) throw new Error('District GeoJSON unavailable');
          return response.json();
        })
      ]);
      if (collection.features.length !== buttons.length) throw new Error('Incomplete district data');
      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapFeature, YMapMarker, YMapListener } = window.ymaps3;
      const points = collection.features.flatMap(({ geometry }) => geometry.coordinates.flat(2));
      const bounds = [[Infinity, Infinity], [-Infinity, -Infinity]];
      for (const [longitude, latitude] of points) {
        bounds[0][0] = Math.min(bounds[0][0], longitude);
        bounds[0][1] = Math.min(bounds[0][1], latitude);
        bounds[1][0] = Math.max(bounds[1][0], longitude);
        bounds[1][1] = Math.max(bounds[1][1], latitude);
      }

      const desktop = matchMedia('(width > 850px)');
      const margin = () => desktop.matches ? [28, 28, 36, summary.offsetWidth + 64] : [20, 20, 30, 20];
      map = new YMap(host, {
        location: { bounds },
        mode: 'vector',
        margin: margin(),
        behaviors: ['drag', 'pinchZoom'],
        copyrightsPosition: 'bottom right',
        distributionPosition: 'bottom left'
      });
      map.addChild(new YMapDefaultSchemeLayer({
        customization: [{
          tags: { any: ['road', 'road_surface', 'path'] },
          elements: 'geometry',
          stylers: [{ opacity: 0 }]
        }]
      }));
      map.addChild(new YMapDefaultFeaturesLayer());

      const featureIds = new WeakMap();
      for (const { id, geometry, properties } of collection.features) {
        const feature = new YMapFeature({ id, geometry, style: districtStyle(false), onClick: () => select(id) });
        const marker = document.createElement('button');
        marker.type = 'button';
        marker.className = 'el-geography-yandex-pin';
        marker.setAttribute('aria-label', properties.name + ' район');
        marker.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1a5 5 0 0 0-5 5c0 3.2 3.7 7.4 4.6 8.4a.55.55 0 0 0 .8 0C9.3 13.4 13 9.2 13 6a5 5 0 0 0-5-5Z"/><circle cx="8" cy="6" r="1.9"/></svg>';
        const caption = document.createElement('span');
        caption.textContent = properties.name;
        caption.hidden = true;
        marker.append(caption);
        marker.addEventListener('click', event => { event.stopPropagation(); select(id); });
        marker.addEventListener('pointerenter', () => { hovered = id; updateDistricts(); });
        marker.addEventListener('focus', () => { hovered = id; updateDistricts(); });
        const pin = new YMapMarker({ coordinates: coordinatesFromSvg(anchors.get(id)) }, marker);
        featureIds.set(feature, id);
        featureIds.set(pin, id);
        markers.set(id, { feature, element: marker, caption });
        map.addChild(feature);
        map.addChild(pin);
      }
      map.addChild(new YMapListener({
        onMouseMove(object) {
          const id = object?.entity && featureIds.get(object.entity);
          if (hovered === id) return;
          hovered = id;
          updateDistricts();
        }
      }));
      host.addEventListener('pointerleave', () => { hovered = undefined; updateDistricts(); });

      new ResizeObserver(() => {
        map.setMargin(margin());
        map.setLocation({ bounds });
      }).observe(host);
      mapPanel.classList.add('has-yandex-map');
      updateDistricts();
    } catch (error) {
      map?.destroy();
      markers.clear();
      mapPanel.classList.remove('has-yandex-map');
      console.warn('API Яндекс Карт недоступен. Загружается виджет без ключа.', error);
      showWidget();
    }
  }

  initialize();
})();
