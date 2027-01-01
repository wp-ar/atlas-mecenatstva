/* Cartographic layers for the atlas. The local map is always present beneath downloaded tiles. */
const atlasBase = (() => {
  const sourceUrl = 'https://tiles.openfreemap.org/planet';
  const sourceCredit = '<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
  const geoCredit = '<a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a>';

  function unpackLine(encoded) {
    let position = 0, lat = 0, lng = 0;
    function delta() {
      let value = 0, shift = 0, next;
      do { next = encoded.charCodeAt(position++) - 63; value |= (next & 31) << shift; shift += 5; } while (next >= 32);
      return (value & 1) ? ~(value >> 1) : (value >> 1);
    }
    const line = [];
    while (position < encoded.length) { lat += delta(); lng += delta(); line.push([lat / 10000, lng / 10000]); }
    return line;
  }

  function regionalRoads(map) {
    const layer = L.gridLayer({ pane: 'atlasRegion', minZoom: 5, maxZoom: 16, noWrap: true, updateWhenIdle: true });
    const decoded = new Map();
    layer.createTile = function(coords) {
      const canvas = L.DomUtil.create('canvas');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(dpr * 256);
      const ctx = canvas.getContext('2d');
      if (!ctx) return canvas;
      ctx.scale(dpr,dpr);
      const origin = coords.multiplyBy(256);
      const nw = map.unproject(origin, coords.z), se = map.unproject(origin.add([256,256]),coords.z);
      const visible = atlasRegion.paths.filter(row => row[1] <= coords.z && row[2] <= nw.lat*100 && row[4] >= se.lat*100 && row[3] <= se.lng*100 && row[5] >= nw.lng*100);
      const styles = [['w','#9abcc1',1.45],['r','#d4c6a9',.85],['M','#c8ae8a',1.35]];
      ctx.lineJoin = ctx.lineCap = 'round';
      for (const [type,color,width] of styles) {
        ctx.beginPath();
        for (const row of visible) {
          if (row[0] !== type) continue;
          if (!decoded.has(row)) decoded.set(row,unpackLine(row[6]));
          const line = decoded.get(row);
          line.forEach((latlng,idx) => {
            const p = map.project(latlng,coords.z);
            if (idx === 0) ctx.moveTo(p.x-origin.x,p.y-origin.y); else ctx.lineTo(p.x-origin.x,p.y-origin.y);
          });
        }
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      }
      // The bundled city streets replace the generalized regional roads in their own areas.
      if (coords.z >= 9) {
        for (const tile of Object.values(atlasStreets)) {
          const [[south,west],[north,east]] = tile.bounds;
          if (south>nw.lat || north<se.lat || west>se.lng || east<nw.lng) continue;
          const corner = map.project([north,west],coords.z).subtract(origin);
          const far = map.project([south,east],coords.z).subtract(origin);
          ctx.clearRect(corner.x,corner.y,far.x-corner.x,far.y-corner.y);
        }
      }
      return canvas;
    };
    return layer.addTo(map);
  }

  function settlements(state) {
    const {map} = state;
    const labels = L.layerGroup().addTo(map);
    function refresh() {
      labels.clearLayers();
      if (map.getZoom() < 4) return;
      const zoom = map.getZoom();
      const bounds = map.getBounds().pad(.07);
      const occupied = state.places.map(place => map.latLngToContainerPoint([place.lat,place.lon]));
      for (const [minZoom,lat,lon,name] of atlasRegion.towns) {
        if (minZoom > zoom || !bounds.contains([lat,lon])) continue;
        const p = map.latLngToContainerPoint([lat,lon]);
        if (occupied.some(q => Math.abs(q.x-p.x) < 80 && Math.abs(q.y-p.y) < 20)) continue;
        occupied.push(p);
        const label = document.createElement('span'); label.textContent = name;
        const icon = L.divIcon({className:'atlas-town-label', iconSize:[1,1], iconAnchor:[0,0], html:label});
        L.marker([lat,lon], {icon, pane:'atlasRegionLabels',interactive:false,keyboard:false}).addTo(labels);
      }
    }
    map.on('moveend zoomend',refresh); refresh();
    return refresh;
  }

  function styles(state) {
    const p = protomapsL;
    const classes = (...allowed) => (z,f) => allowed.includes(f.props.class);
    const polygon = (dataLayer, fill, filter, minzoom = 0) => ({dataLayer, filter, minzoom, symbolizer:new p.PolygonSymbolizer({fill})});
    const line = (dataLayer,color,width,filter,minzoom=0) => ({dataLayer,filter,minzoom,symbolizer:new p.LineSymbolizer({color,width,lineJoin:'round',lineCap:'round'})});
    const roadWidth = (small,large) => p.linear([[5,small],[17,large]]);
    const paintRules = [
      polygon('landcover','#d4dfca',classes('wood','grass','farmland')),
      polygon('landuse','#e6e5d7',classes('residential','industrial','commercial','retail')),
      polygon('landuse','#d6dec9',classes('park','cemetery','recreation_ground','grass','farmland')),
      polygon('park','#cddbc5',(_z,f)=>f.geomType===3,8),
      polygon('water','#bfd6d8'), line('waterway','#a9c8ce',roadWidth(.65,2.1)),
      polygon('building','#d4d1c5',undefined,13),
      line('boundary','#bbbcac',1,(_z,f)=>Number(f.props.admin_level)<=4),
      line('transportation','#b9b8ac',.75,classes('rail','transit'),9),
      line('transportation','#ded8c4',.8,classes('path','track'),12),
      line('transportation','#bdbdaf',roadWidth(.45,3.8),classes('minor','service','tertiary'),10),
      line('transportation','#fbf9ed',roadWidth(.35,2.7),classes('minor','service','tertiary'),10),
      line('transportation','#c9baa1',roadWidth(.75,5.3),classes('primary','secondary','trunk','motorway')),
      line('transportation','#f5e1b8',roadWidth(.5,3.8),classes('primary','secondary','trunk','motorway'))
    ];
    const text = {labelProps:['name:ru','name','name:en'],stroke:'#faf9ed',width:2.6,fill:'#42524b',fontFamily:'sans-serif'};
    const labelRules = [
      {dataLayer:'place', minzoom:5, filter:(z,f)=> {
        if (!['city','town','village','hamlet','suburb','neighbourhood'].includes(f.props.class)) return false;
        if (z<9 && state.places.some(place=>place.city===(f.props['name:ru']||f.props.name))) return false;
        return true;
      }, sort:(a,b)=>(a.rank??20)-(b.rank??20),symbolizer:new p.CenteredTextSymbolizer({...text,fontSize:(z,f)=>f.props.class==='city'?14:12,fontWeight:500})},
      {dataLayer:'water_name', minzoom:8,filter:(z,f)=>f.geomType===1,symbolizer:new p.CenteredTextSymbolizer({...text,fontSize:11,fill:'#688b95'})},
      {dataLayer:'transportation_name',minzoom:12,filter:(z,f)=>f.geomType===2,symbolizer:new p.LineLabelSymbolizer({...text,fontSize:11,fill:'#65706b',repeatDistance:300,offset:1})},
      {dataLayer:'poi',minzoom:15,filter:classes('museum','park','railway','college'),symbolizer:new p.CenteredTextSymbolizer({...text,fontSize:11,fill:'#567064'})}
    ];
    return {paintRules,labelRules};
  }

  function onlineMap(state, attribution) {
    const {map} = state;
    let layer, disposed = false, inFlight = false, lastAttempt = 0;
    const controller = new AbortController();
    const notice = L.DomUtil.create('span','atlas-offline-note');
    notice.textContent = 'Обзорная карта без интернета'; notice.setAttribute('role','status'); notice.hidden = true;
    map.getContainer().append(notice);
    const tileKey = c => `${c.z}/${c.x}/${c.y}`;
    function install(tilejson) {
      const endpoint = tilejson?.tiles?.find(url=>typeof url==='string' && url.startsWith('https://tiles.openfreemap.org/') && ['{z}','{x}','{y}'].every(part=>url.includes(part)));
      if (!endpoint) throw Error('Нет адреса тайлов');
      layer = protomapsL.leafletLayer({url:endpoint, ...styles(state), pane:'atlasOnline', minZoom:6, maxZoom:16,
        levelDiff:1, maxDataZoom:Math.min(14,tilejson.maxzoom||14), updateWhenIdle:true, keepBuffer:1, noWrap:true, attribution:''});
      // A downloaded tile covers the local map only after its data has been decoded and drawn.
      // Failed requests leave their individual canvases transparent, including during partial outages.
      const ready = new Set();
      for (const view of layer.views.values()) {
        const load = view.getDisplayTile.bind(view);
        view.getDisplayTile = async coords => {
          const key = tileKey(coords);
          try {
            const prepared = await load(coords);
            if (prepared.data.size) ready.add(key);
            return prepared;
          } catch (error) {
            if (!disposed && error.name!=='AbortError') notice.hidden=false;
            throw error;
          }
        };
      }
      layer.on('tileload',({coords,tile})=> {
        const ok = ready.has(tileKey(coords));
        tile.classList.toggle('atlas-online-ready',ok);
        if (ok) notice.hidden=true;
      });
      layer.on('tileunload',({coords})=>ready.delete(tileKey(coords)));
      layer.addTo(map);
    }
    async function connect(force=false) {
      if (disposed || inFlight || (!force && Date.now()-lastAttempt<60000)) return;
      if (layer) { if (force || !notice.hidden) layer.redraw(); return; }
      if (map.getZoom()<5.5) return;
      inFlight = true; lastAttempt = Date.now();
      try {
        const res = await fetch(sourceUrl,{signal:controller.signal,credentials:'omit'});
        if (!res.ok) throw Error('Карта недоступна');
        const tilejson = await res.json();
        if (!disposed) install(tilejson);
      } catch(error) { if (!disposed && error.name!=='AbortError') notice.hidden=false; }
      finally {inFlight=false;}
    }
    const refresh = () => { if (map.getZoom()<5.5) notice.hidden=true; else connect(); };
    const retry = () => connect(true);
    map.on('moveend',refresh); window.addEventListener('online',retry); refresh();
    map.once('unload',()=>{ disposed=true; controller.abort(); window.removeEventListener('online',retry); notice.remove(); });
    attribution.addAttribution(sourceCredit);
  }

  return function attachAtlasBase(state,attribution) {
    const {map} = state;
    map.createPane('atlasRegion').style.zIndex='405';
    map.createPane('atlasRegionLabels').style.zIndex='416';
    map.createPane('atlasOnline').style.zIndex='435';
    regionalRoads(map); state.refreshSettlements=settlements(state);
    attribution.addAttribution(geoCredit);
    onlineMap(state,attribution);
  };
})();
