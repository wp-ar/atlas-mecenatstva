/* Interactive historical atlas. The surrounding page owns the selected institution and its card. */
const drawAtlas = (() => {
  const maps = new WeakMap();
  let previousMap = null;
  const coord = place => [Number(place.lat), Number(place.lon)];
  const nationalStyle = {
    land: { color: '#b2b9a7', weight: 1, fillColor: '#eae9da', fillOpacity: 1 },
    countryRU: { color: '#aeb8a4', weight: 1, fillColor: '#e5e7d6', fillOpacity: 1 },
    rivers: { color: '#a9c5c8', weight: 1.15, fill: false },
    lakes: { color: '#aec9c9', weight: .65, fillColor: '#c4dadb', fillOpacity: 1 }
  };
  const detailStyle = {
    park: { stroke: false, fillColor: '#cedbc5', fillOpacity: 1 },
    water: { color: '#b2cdcd', weight: .5, fillColor: '#bed5d6', fillOpacity: 1 },
    street: { color: '#faf9ec', weight: 1.6, fill: false },
    major: { color: '#d3bca0', weight: 2, fill: false }
  };
  const labels = [
    ['РОССИЯ', 61.5, 65, 'atlas-country-russia'], ['ПОЛЬША', 52.3, 19.5],
    ['ФИНЛЯНДИЯ', 64.2, 26.4], ['ШВЕЦИЯ', 62, 15], ['БЕЛАРУСЬ', 53.1, 28.1],
    ['УКРАИНА', 48.5, 31.7], ['КАЗАХСТАН', 48.2, 67.1], ['МОНГОЛИЯ', 46.9, 103.2],
    ['Чёрное море', 43.1, 34.1, 'water'], ['Каспийское море', 42.6, 50.7, 'water']
  ];

  function renderLabels(state) {
    const { map, captions } = state;
    captions.clearLayers();
    const zoom = map.getZoom();
    if (zoom < 3 || zoom > 6) return;
    labels.forEach(([name, lat, lng, style]) => {
      const water = style === 'water';
      const icon = L.divIcon({ className: water ? 'atlas-water-label' : `atlas-country-label ${style || ''}`,
        html: name, iconSize: [130, 20], iconAnchor: [65, 10] });
      L.marker([lat,lng], { icon, interactive: false, keyboard: false, pane: 'atlasLabels' }).addTo(captions);
    });
  }

  function renderStreets(state) {
    const { map, details, detailLayers } = state;
    if (typeof atlasStreets === 'undefined') return;
    const zoom = map.getZoom();
    const view = map.getBounds();
    for (const [key, tile] of Object.entries(atlasStreets)) {
      const visible = zoom >= 9 && view.intersects(tile.bounds);
      if (!visible) {
        if (detailLayers.has(key)) details.removeLayer(detailLayers.get(key));
        continue;
      }
      if (!detailLayers.has(key)) {
        const group = L.layerGroup();
        for (const [type, style] of Object.entries(detailStyle)) {
          if (tile.features[type]) L.geoJSON(tile.features[type], { pane: 'atlasDetail', style, interactive: false }).addTo(group);
        }
        detailLayers.set(key, group);
      }
      details.addLayer(detailLayers.get(key));
    }
  }

  function fit(state) {
    const { map, places } = state;
    if (!places.length) { map.setView([58, 60], 4); return; }
    if (places.length === 1) { map.setView(coord(places[0]), 12); return; }
    const side = Math.min(80, Math.max(29, map.getSize().x * .10));
    map.fitBounds(L.latLngBounds(places.map(coord)), { paddingTopLeft: [side, 48], paddingBottomRight: [side, 43], maxZoom: 13, animate: false });
  }

  function groupsFor(state) {
    const groups = [];
    for (const place of state.places) {
      const point = state.map.latLngToLayerPoint(coord(place));
      const group = groups.find(item => item.origin.distanceTo(point) < 37);
      if (group) group.items.push(place);
      else groups.push({ origin: point, items: [place] });
    }
    return groups;
  }

  function showGroup(state, group, center) {
    const { map } = state;
    const bounds = L.latLngBounds(group.map(coord));
    if (map.getZoom() < 15 && !bounds.getSouthWest().equals(bounds.getNorthEast())) {
      const target = Math.min(15, Math.max(map.getZoom() + 1, map.getBoundsZoom(bounds, false, [76, 80])));
      map.setView(bounds.getCenter(), target, { animate: false });
      return;
    }
    const list = document.createElement('div');
    group.forEach(place => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'atlas-place-choice'; button.textContent = place.name;
      button.addEventListener('click', () => { map.closePopup(); state.onSelect(place.id); });
      list.append(button);
    });
    L.popup({ maxWidth: 250 }).setLatLng(center).setContent(list).openOn(map);
    list.firstElementChild?.focus();
  }

  function renderPoints(state) {
    const { map, pins, selectedId } = state;
    if (!map._loaded) return;
    pins.clearLayers();
    const occupied = [];
    const ordered = groupsFor(state).sort((a,b) => Number(b.items.some(p => p.id === selectedId)) - Number(a.items.some(p => p.id === selectedId)) || b.items.length - a.items.length);
    for (const {items} of ordered) {
      const cluster = items.length > 1;
      const current = items.find(p => p.id === selectedId);
      const place = current || items[0];
      const sameEra = items.every(p => p.era === place.era);
      const center = cluster ? L.latLngBounds(items.map(coord)).getCenter() : coord(place);
      const title = cluster ? `${items.length} объектов. Показать ближе` : place.name;
      const className = ['atlas-pin-icon', cluster ? 'cluster' : '', current ? 'selected' : '', sameEra ? (place.era === 'new' ? 'modern' : '') : 'mixed'].join(' ');
      const icon = L.divIcon({ className, html: `<span class="atlas-pin-core">${cluster ? items.length : ''}</span>`, iconSize: [40,40], iconAnchor: [20,20] });
      const pin = L.marker(center, { icon, title, alt: title, zIndexOffset: current ? 900 : cluster ? 400 : 100 }).addTo(pins);
      pin.getElement().setAttribute('aria-label', title);
      pin.getElement().addEventListener('keydown', event => {
        if (event.key === ' ') { event.preventDefault(); pin.fire('click'); }
      });
      pin.on('click', () => cluster ? showGroup(state, items, center) : state.onSelect(place.id));
      const pos = map.latLngToContainerPoint(center);
      const room = !occupied.some(other => Math.abs(pos.x-other.x) < 108 && Math.abs(pos.y-other.y) < 19);
      if (room && (map.getZoom() < 10 || current)) {
        occupied.push(pos);
        const isProject = map.getZoom() >= 10 && current && !cluster;
        const name = document.createElement(isProject ? 'a' : 'span');
        name.textContent = isProject ? current.name : place.city;
        if (isProject) {
          name.href = current.website;
          name.target = '_blank';
          name.rel = 'noopener noreferrer';
          name.title = current.websiteLabel;
          name.setAttribute('aria-label', current.name + ' — ' + current.websiteLabel);
          L.DomEvent.disableClickPropagation(name);
        }
        const left = pos.x > map.getSize().x * .7;
        pin.bindTooltip(name, { permanent: true, interactive: Boolean(isProject), direction: left ? 'left' : 'right', offset: [left ? -11 : 11, 0], className: 'atlas-city-label', opacity: 1 });
      }
    }
  }

  function init(container) {
    if (previousMap && !previousMap.getContainer().isConnected) previousMap.remove();
    container.classList.add('patron-atlas');
    container.setAttribute('role','region');
    container.setAttribute('aria-label','Интерактивная карта учреждений');
    const map = L.map(container, { center: [58, 60], zoom: 4, preferCanvas: true, zoomControl: false, attributionControl: false,
      zoomSnap: .25, minZoom: 2.5, maxZoom: 15, zoomAnimation: false, markerZoomAnimation: false,
      scrollWheelZoom: false, maxBounds: [[24,-16],[82,180]], maxBoundsViscosity: .85 });
    map.createPane('atlasLabels').style.zIndex = '420';
    map.createPane('atlasDetail').style.zIndex = '410';
    for (const [key,style] of Object.entries(nationalStyle)) {
      if (atlasGeography[key]) L.geoJSON(atlasGeography[key], { style, interactive: false, smoothFactor: .6 }).addTo(map);
    }
    const state = { map, places: [], selectedId: null, filterKey: null, pins: L.layerGroup().addTo(map),
      captions: L.layerGroup().addTo(map), details: L.layerGroup().addTo(map), detailLayers: new Map() };
    L.control.zoom({ position: 'topright', zoomInTitle: 'Приблизить', zoomOutTitle: 'Отдалить' }).addTo(map);
    const Reset = L.Control.extend({ onAdd() {
      const holder = L.DomUtil.create('div','atlas-reset leaflet-bar');
      const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Общий вид';
      button.addEventListener('click', () => fit(state)); holder.append(button);
      L.DomEvent.disableClickPropagation(holder); return holder;
    }});
    new Reset({ position: 'topleft' }).addTo(map);
    L.control.scale({position:'bottomleft', metric:true, imperial:false, maxWidth:75}).addTo(map);
    const attribution = L.control.attribution({prefix:false}).addTo(map);
    attribution.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>');
    atlasBase(state,attribution);
    map.on('zoomend moveend', () => {
      renderLabels(state); renderStreets(state); renderPoints(state);
    });
    // Sections can be inserted or revealed after navigation and their initial measurement can be zero.
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(() => {
        if (container.clientWidth > 0 && container.clientHeight > 0) {
          map.invalidateSize({pan:false});
          if (state.needsFit) { state.needsFit = false; focusSelection(state); }
        }
      });
      observer.observe(container);
      map.on('unload',() => { observer.disconnect(); maps.delete(container); if (previousMap === map) previousMap = null; });
    }
    previousMap = map;
    maps.set(container,state);
    return state;
  }

  function focusSelection(state) {
    const selected = state.places.find(p => p.id === state.selectedId);
    if (selected) state.map.setView(coord(selected), Math.max(12, state.map.getZoom() || 0), { animate: false });
    else fit(state);
  }

  return function drawAtlas(container, places, selectedId, onSelect) {
    const state = maps.get(container) || init(container);
    const valid = places.filter(place => Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lon)));
    const key = valid.map(p => p.id).join('|');
    const changed = !state.map._loaded || key !== state.filterKey || selectedId !== state.selectedId;
    state.places = valid; state.filterKey = key; state.selectedId = selectedId; state.onSelect = onSelect;
    if (!container.clientWidth || !container.clientHeight) state.needsFit = true;
    if (changed) { focusSelection(state); state.refreshSettlements(); }
    renderPoints(state);
    return state.map;
  };
})();
window.drawAtlas = drawAtlas;
