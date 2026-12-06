import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { assetUrl } from '../lib/assets';

export interface NordicMapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  priceLabel?: string;
  featured?: boolean;
  coverImage?: string;
}

export interface LandmarkMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  isStart?: boolean;
}

export interface CityHubMarker {
  name: string;
  lat: number;
  lng: number;
  count: number;
  active?: boolean;
}

interface Props {
  markers: NordicMapMarker[];
  landmarkMarkers?: LandmarkMarker[];
  cityHubs?: CityHubMarker[];
  zone?: { lat: number; lng: number; radiusKm: number };
  targetCenter?: { lat: number; lng: number } | null;
  viewKey?: string;
  showCoverageCorridors?: boolean;
  showPricePins?: boolean;
  fullBleed?: boolean;
  nordicWaterStyle?: boolean;
  hideOverviewPoints?: boolean;
  maskRevealed?: boolean;
  showHouses?: boolean;
  showCharacters?: boolean;
  fitPadding?: number | { top: number; bottom: number; left: number; right: number };
  lang?: 'en' | 'sv';
  heroAnimMode?: 'parallax' | 'cinematic';
  animNonce?: number;
  activeId?: string | null;
  activeLandmarkId?: string | null;
  focus?: { id: string; nonce: number } | null;
  focusRadiusM?: number;
  onFocusClear?: () => void;
  onMarkerClick?: (id: string) => void;
  onMarkerOpen?: (id: string) => void;
  onLandmarkClick?: (id: string) => void;
  onCityClick?: (cityName: string) => void;
  overviewLabel: string;
  openLabel: string;
  className?: string;
  label: string;
}

const STYLE = 'https://tiles.openfreemap.org/styles/positron';
const NORDICS_BOUNDS: [[number, number], [number, number]] = [
  [10.2, 55.2],
  [25.2, 60.5],
];

function circle(lat: number, lng: number, km: number, steps = 64) {
  const coords: [number, number][] = [];
  const dLat = km / 110.574;
  const dLng = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    coords.push([lng + dLng * Math.cos(t), lat + dLat * Math.sin(t)]);
  }
  return {
    type: 'Feature' as const,
    properties: {},
    geometry: { type: 'Polygon' as const, coordinates: [coords] },
  };
}

function spread<T extends { lat: number; lng: number }>(items: T[]): T[] {
  const groups = new Map<string, number>();
  return items.map((m) => {
    const key = `${m.lat.toFixed(5)},${m.lng.toFixed(5)}`;
    const i = groups.get(key) ?? 0;
    groups.set(key, i + 1);
    if (i === 0) return { ...m };
    const angle = i * 2.39996;
    const dist = 0.0014 * Math.sqrt(i);
    return {
      ...m,
      lat: m.lat + dist * Math.sin(angle),
      lng: m.lng + (dist * Math.cos(angle)) / Math.cos((m.lat * Math.PI) / 180),
    };
  });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function applyWarmNordicPalette(map: maplibregl.Map) {
  for (const layer of map.getStyle().layers ?? []) {
    const id = layer.id.toLowerCase();
    try {
      if (layer.type === 'background') {
        map.setPaintProperty(layer.id, 'background-color', '#f6f1e6');
      } else if (layer.type === 'fill' && id.includes('water')) {
        map.setPaintProperty(layer.id, 'fill-color', '#d2e6f1');
      } else if (
        layer.type === 'fill' &&
        (id.includes('park') || id.includes('grass') || id.includes('wood') || id.includes('landcover'))
      ) {
        map.setPaintProperty(layer.id, 'fill-color', '#e1ebd2');
      } else if (layer.type === 'fill' && (id.includes('landuse') || id.includes('residential'))) {
        map.setPaintProperty(layer.id, 'fill-color', '#efe8da');
      } else if (layer.type === 'line' && id.includes('boundary')) {
        map.setPaintProperty(layer.id, 'line-color', '#cbbda8');
      }
    } catch {
      // ignore non-paintable layer
    }
  }
}

function applyMapLanguage(map: maplibregl.Map, lang: 'en' | 'sv') {
  const expr = (
    lang === 'sv'
      ? ['coalesce', ['get', 'name:sv'], ['get', 'name_sv'], ['get', 'name:latin'], ['get', 'name_en'], ['get', 'name']]
      : ['coalesce', ['get', 'name:en'], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']]
  ) as maplibregl.ExpressionSpecification;

  for (const layer of map.getStyle().layers ?? []) {
    if (layer.type !== 'symbol') continue;
    const textField = map.getLayoutProperty(layer.id, 'text-field');
    if (!textField) continue;
    if (JSON.stringify(textField).includes('name')) {
      try {
        map.setLayoutProperty(layer.id, 'text-field', expr);
      } catch {
        // ignore non-editable symbol layer
      }
    }
  }
}

export function NordicMap({
  markers,
  landmarkMarkers = [],
  cityHubs = [],
  zone,
  targetCenter = null,
  viewKey = 'default',
  showPricePins = true,
  fullBleed = false,
  nordicWaterStyle = false,
  hideOverviewPoints = false,
  maskRevealed = false,
  showHouses = false,
  showCharacters = false,
  fitPadding = 48,
  lang = 'en',
  heroAnimMode = 'cinematic',
  animNonce = 0,
  activeId,
  activeLandmarkId,
  focus = null,
  focusRadiusM = 500,
  onFocusClear,
  onMarkerClick,
  onMarkerOpen,
  onLandmarkClick,
  onCityClick,
  overviewLabel,
  openLabel,
  className = '',
  label,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const clickRef = useRef(onMarkerClick);
  const openRef = useRef(onMarkerOpen);
  const landmarkClickRef = useRef(onLandmarkClick);
  const cityClickRef = useRef(onCityClick);
  const heroAnimModeRef = useRef(heroAnimMode);
  const domMarkersRef = useRef<maplibregl.Marker[]>([]);
  const clusterMarkersRef = useRef<Map<number, maplibregl.Marker>>(new Map());
  const activePopupRef = useRef<maplibregl.Popup | null>(null);
  const hasPositionedRef = useRef(false);
  const prevViewKeyRef = useRef(viewKey);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [focused, setFocused] = useState(false);
  const focusedRef = useRef(false);

  // Two-character (Ada + Rust) entrance & video playback state machine matching cluewalk.com/sv
  type CharAnimState = 'idle' | 'playing' | 'ended';
  const [entered, setEntered] = useState(false);
  const [adaState, setAdaState] = useState<CharAnimState>('idle');
  const [rustState, setRustState] = useState<CharAnimState>('idle');
  const adaStateRef = useRef<CharAnimState>('idle');
  const rustStateRef = useRef<CharAnimState>('idle');
  const [adaStarted, setAdaStarted] = useState(false);
  const [rustStarted, setRustStarted] = useState(false);
  const adaVideoRef = useRef<HTMLVideoElement>(null);
  const rustVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!showCharacters) return;
    setEntered(false);
    setAdaStarted(false);
    setRustStarted(false);
    adaStateRef.current = 'idle';
    rustStateRef.current = 'idle';
    setAdaState('idle');
    setRustState('idle');
    const timer = window.setTimeout(() => setEntered(true), 100);
    return () => window.clearTimeout(timer);
  }, [showCharacters, animNonce]);

  const setCharState = (
    refState: React.MutableRefObject<CharAnimState>,
    setter: React.Dispatch<React.SetStateAction<CharAnimState>>,
    next: CharAnimState,
  ) => {
    const cur = refState.current;
    if (cur === 'ended') return;
    if (next === 'playing' && cur !== 'idle') return;
    refState.current = next;
    setter(next);
  };

  const startCharVideo = (
    video: HTMLVideoElement | null,
    refState: React.MutableRefObject<CharAnimState>,
    setter: React.Dispatch<React.SetStateAction<CharAnimState>>,
  ) => {
    if (!video) {
      setCharState(refState, setter, 'ended');
      return;
    }
    const onFirstFrame = () => setCharState(refState, setter, 'playing');
    const vWithRvfc = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (typeof vWithRvfc.requestVideoFrameCallback === 'function') {
      vWithRvfc.requestVideoFrameCallback(onFirstFrame);
    } else {
      video.addEventListener('playing', onFirstFrame, { once: true });
    }
    try {
      video.currentTime = 0;
    } catch {
      // ignore seek errors before metadata
    }
    video.play().catch(() => {
      setCharState(refState, setter, 'ended');
    });
    window.setTimeout(() => {
      if (refState.current === 'idle') {
        try {
          video.pause();
        } catch {
          // ignore
        }
        setCharState(refState, setter, 'ended');
      }
    }, 6000);
  };

  useEffect(() => {
    if (showCharacters && entered && !adaStarted) {
      const timer = window.setTimeout(() => {
        setAdaStarted(true);
        startCharVideo(adaVideoRef.current, adaStateRef, setAdaState);
      }, 600);
      return () => window.clearTimeout(timer);
    }
  }, [showCharacters, entered, adaStarted]);

  useEffect(() => {
    if (showCharacters && adaStarted && !rustStarted) {
      const timer = window.setTimeout(() => {
        setRustStarted(true);
        startCharVideo(rustVideoRef.current, rustStateRef, setRustState);
      }, 1000);
      return () => window.clearTimeout(timer);
    }
  }, [showCharacters, adaStarted, rustStarted]);

  useEffect(() => {
    focusedRef.current = focused;
  }, [focused]);

  const pointsByIdRef = useRef(new Map<string, NordicMapMarker>());
  const landmarksByIdRef = useRef(new Map<string, LandmarkMarker>());
  const overviewRef = useRef<{ bounds: maplibregl.LngLatBoundsLike; maxZoom: number } | null>(null);

  useEffect(() => {
    clickRef.current = onMarkerClick;
    openRef.current = onMarkerOpen;
    landmarkClickRef.current = onLandmarkClick;
    cityClickRef.current = onCityClick;
    heroAnimModeRef.current = heroAnimMode;
  });

  const markersKey = markers.map((m) => m.id).join(',');
  const landmarksKey = landmarkMarkers.map((t) => t.id).join(',');
  const hubsKey = cityHubs.map((h) => `${h.name}:${h.active ? 1 : 0}:${h.count}`).join(',');

  function showMarkerPopup(map: maplibregl.Map, m: NordicMapMarker) {
    activePopupRef.current?.remove();
    const wrap = document.createElement('div');
    if (m.coverImage) {
      const coverWrap = document.createElement('div');
      coverWrap.className = 'cp-popup-cover-wrap';
      const img = document.createElement('img');
      img.className = 'cp-popup-cover';
      img.src = encodeURI(m.coverImage);
      img.alt = m.title;
      if (openRef.current) {
        img.style.cursor = 'pointer';
        img.addEventListener('click', (ev) => {
          ev.stopPropagation();
          openRef.current?.(m.id);
        });
      }
      coverWrap.appendChild(img);
      wrap.appendChild(coverWrap);
    }

    const body = document.createElement('div');
    body.className = 'cp-popup-body';

    const titleEl = document.createElement('strong');
    titleEl.className = 'cp-popup-title';
    titleEl.textContent = m.title;
    body.appendChild(titleEl);

    if (m.subtitle) {
      const subEl = document.createElement('span');
      subEl.className = 'cp-popup-sub';
      subEl.textContent = m.subtitle;
      body.appendChild(subEl);
    }

    const footer = document.createElement('div');
    footer.className = 'cp-popup-footer';

    const priceEl = document.createElement('span');
    priceEl.className = 'cp-popup-price';
    priceEl.textContent = m.priceLabel ?? '299 kr';
    footer.appendChild(priceEl);

    if (openRef.current) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cp-popup-link';
      btn.textContent = `${openLabel} →`;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openRef.current?.(m.id);
      });
      footer.appendChild(btn);
    }

    body.appendChild(footer);

    wrap.appendChild(body);
    const popup = new maplibregl.Popup({ offset: 12, closeButton: false, className: 'cp-popup' })
      .setLngLat([m.lng, m.lat])
      .setDOMContent(wrap)
      .addTo(map);
    activePopupRef.current = popup;
  }

  // Effect 1: Mount MapLibre instance ONCE so camera flies smoothly across city/overview transitions
  useEffect(() => {
    if (!ref.current) return;
    let cancelled = false;
    let map: maplibregl.Map | null = null;
    let resizeObs: ResizeObserver | null = null;

    try {
      map = new maplibregl.Map({
        container: ref.current,
        style: STYLE,
        bounds: NORDICS_BOUNDS,
        fitBoundsOptions: { padding: 24 },
        attributionControl: { compact: true },
        cooperativeGestures: true,
      });
      mapRef.current = map;

      const container = ref.current;
      resizeObs = new ResizeObserver(() => map?.resize());
      resizeObs.observe(container);

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
      map.addControl(new maplibregl.ScaleControl({ unit: 'metric', maxWidth: 110 }), 'bottom-left');
      map.on('error', (e) => {
        if (String(e.error?.message ?? '').includes('Failed to fetch')) setFailed(true);
      });

      map.on('load', () => {
        if (cancelled || !map) return;
        if (nordicWaterStyle) {
          applyWarmNordicPalette(map);
        }
        applyMapLanguage(map, lang);
        setReady(true);
      });
    } catch (err) {
      console.error('map init', err);
      setFailed(true);
    }

    return () => {
      cancelled = true;
      activePopupRef.current?.remove();
      resizeObs?.disconnect();
      for (const mk of clusterMarkersRef.current.values()) mk.remove();
      clusterMarkersRef.current.clear();
      for (const mk of domMarkersRef.current) mk.remove();
      domMarkersRef.current = [];
      map?.remove();
      mapRef.current = null;
      hasPositionedRef.current = false;
      setReady(false);
    };
  }, []);

  // Effect 2: Sync markers, hubs, clusters & animate camera smoothly when viewKey/data changes
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;

    // Clear previous DOM markers, popups, and clusters
    activePopupRef.current?.remove();
    for (const mk of domMarkersRef.current) mk.remove();
    domMarkersRef.current = [];
    for (const mk of clusterMarkersRef.current.values()) mk.remove();
    clusterMarkersRef.current.clear();

    // Remove previous walks layers/source if present
    for (const lid of ['walks-point', 'walks-active']) {
      if (map.getLayer(lid)) map.removeLayer(lid);
    }
    if (map.getSource('walks')) map.removeSource('walks');

    const points = spread(markers);
    const byId = new Map(points.map((m) => [m.id, m]));
    pointsByIdRef.current = byId;

    const landmarksSpread = spread(landmarkMarkers);
    landmarksByIdRef.current = new Map(landmarksSpread.map((t) => [t.id, t]));

    let cleanupRender: (() => void) | undefined;

    if (!hideOverviewPoints && points.length > 0) {
      const usePriceDomPins = showPricePins && points.length <= 30;
      map.addSource('walks', {
        type: 'geojson',
        cluster: !usePriceDomPins,
        clusterRadius: 44,
        clusterMaxZoom: 13,
        data: {
          type: 'FeatureCollection',
          features: points.map((m) => ({
            type: 'Feature',
            properties: { id: m.id },
            geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
          })),
        },
      });

      if (!usePriceDomPins) {
        map.addLayer({
          id: 'walks-point',
          type: 'circle',
          source: 'walks',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-radius': 6,
            'circle-color': '#2f7d44',
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
          },
        });
        map.addLayer({
          id: 'walks-active',
          type: 'circle',
          source: 'walks',
          filter: ['==', ['get', 'id'], activeId ?? ''],
          paint: {
            'circle-radius': 8,
            'circle-color': '#b7263c',
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
          },
        });

        const onPointClick = (e: maplibregl.MapLayerMouseEvent) => {
          const f = e.features?.[0];
          const id = f?.properties?.id as string | undefined;
          const m = id ? byId.get(id) : undefined;
          if (!m) return;
          showMarkerPopup(map, m);
          clickRef.current?.(m.id);
        };
        const onEnter = () => {
          map.getCanvas().style.cursor = 'pointer';
        };
        const onLeave = () => {
          map.getCanvas().style.cursor = '';
        };
        map.on('click', 'walks-point', onPointClick);
        map.on('mouseenter', 'walks-point', onEnter);
        map.on('mouseleave', 'walks-point', onLeave);

        const source = map.getSource('walks') as maplibregl.GeoJSONSource;
        const syncClusters = () => {
          if (!map.getSource('walks')) return;
          const seen = new Set<number>();
          for (const f of map.querySourceFeatures('walks')) {
            const p = f.properties as { cluster?: boolean; cluster_id?: number; point_count?: number };
            if (!p?.cluster || p.cluster_id == null) continue;
            seen.add(p.cluster_id);
            if (clusterMarkersRef.current.has(p.cluster_id)) continue;
            const count = p.point_count ?? 0;
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'cp-cluster';
            el.textContent = String(count);
            el.style.setProperty('--size', `${Math.min(52, 28 + Math.sqrt(count) * 4)}px`);
            el.setAttribute('aria-label', `${count}`);
            const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];
            const clusterId = p.cluster_id;
            el.addEventListener('click', async () => {
              const zoom = await source.getClusterExpansionZoom(clusterId);
              map.easeTo({ center: coords, zoom: Math.min(zoom + 0.5, 16), duration: 1000 });
            });
            clusterMarkersRef.current.set(clusterId, new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(map));
          }
          for (const [cid, mk] of clusterMarkersRef.current) {
            if (!seen.has(cid)) {
              mk.remove();
              clusterMarkersRef.current.delete(cid);
            }
          }
        };
        const onRender = () => {
          if (map.isSourceLoaded('walks')) syncClusters();
        };
        map.on('render', onRender);
        cleanupRender = () => {
          map.off('click', 'walks-point', onPointClick);
          map.off('mouseenter', 'walks-point', onEnter);
          map.off('mouseleave', 'walks-point', onLeave);
          map.off('render', onRender);
        };
      } else {
        for (const m of points) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `cp-radar-pin${m.featured ? ' cp-radar-pin-pioneer' : ''}${activeId === m.id ? ' cp-radar-pin-active' : ''}`;
          btn.dataset.pinId = m.id;
          const dot = document.createElement('span');
          dot.className = 'cp-radar-pin-dot';
          const labelSpan = document.createElement('span');
          labelSpan.className = 'cp-radar-pin-label';
          labelSpan.textContent = m.title;
          btn.appendChild(dot);
          btn.appendChild(labelSpan);
          btn.setAttribute('aria-label', m.title);
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            btn.classList.remove('cp-radar-pin-launching');
            void btn.offsetWidth;
            btn.classList.add('cp-radar-pin-launching');
            window.setTimeout(() => btn.classList.remove('cp-radar-pin-launching'), 440);
            showMarkerPopup(map, m);
            clickRef.current?.(m.id);
          });
          domMarkersRef.current.push(new maplibregl.Marker({ element: btn }).setLngLat([m.lng, m.lat]).addTo(map));
        }
      }
    }

    for (const lm of landmarksSpread) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cp-radar-diamond${lm.isStart ? ' cp-radar-diamond-urgent' : ''}`;
      btn.textContent = lm.isStart ? `◆ ${lm.title}` : `◇ ${lm.title}`;
      btn.setAttribute('aria-label', lm.title);
      btn.dataset.taskId = lm.id;
      if (activeLandmarkId === lm.id) btn.classList.add('cp-radar-diamond-active');
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        activePopupRef.current?.remove();
        const body = document.createElement('div');
        body.className = 'cp-popup-body';
        const titleEl = document.createElement('strong');
        titleEl.className = 'cp-popup-title';
        titleEl.textContent = lm.title;
        body.appendChild(titleEl);
        if (lm.subtitle) {
          const subEl = document.createElement('span');
          subEl.className = 'cp-popup-sub';
          subEl.textContent = lm.subtitle;
          body.appendChild(subEl);
        }
        activePopupRef.current = new maplibregl.Popup({ offset: 12, closeButton: false, className: 'cp-popup' })
          .setLngLat([lm.lng, lm.lat])
          .setDOMContent(body)
          .addTo(map);
        landmarkClickRef.current?.(lm.id);
      });
      domMarkersRef.current.push(new maplibregl.Marker({ element: btn }).setLngLat([lm.lng, lm.lat]).addTo(map));
    }

    const sortedHubs = [...cityHubs].sort((a, b) => {
      if (Boolean(a.active) !== Boolean(b.active)) return a.active ? -1 : 1;
      return b.count - a.count;
    });

    const hubEntries: Array<{ hub: CityHubMarker; el: HTMLButtonElement }> = [];
    for (const [idx, hub] of sortedHubs.entries()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cp-city-badge${hub.active ? ' cp-city-badge-active' : ''}`;
      btn.title = `${hub.name} (${hub.count})`;
      btn.style.setProperty('--badge-i', String(idx));
      btn.innerHTML = `<span class="cp-city-inner"><span class="cp-city-name">${escapeHtml(hub.name)}</span><span class="cp-city-count" style="font-size:10px;opacity:0.82">${hub.count}</span></span>`;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        cityClickRef.current?.(hub.name);
      });
      domMarkersRef.current.push(new maplibregl.Marker({ element: btn }).setLngLat([hub.lng, hub.lat]).addTo(map));
      hubEntries.push({ hub, el: btn });
    }

    const updateCityCollisions = () => {
      if (hubEntries.length === 0) return;
      const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
      const intersects = (a: { x1: number; y1: number; x2: number; y2: number }, b: { x1: number; y1: number; x2: number; y2: number }) =>
        !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

      for (const { hub, el } of hubEntries) {
        const pt = map.project([hub.lng, hub.lat]);
        const fullW = Math.max(58, hub.name.length * 7.2 + 22);
        const fullH = 34;
        const pad = 6;
        const fullBox = {
          x1: pt.x - fullW / 2 - pad,
          y1: pt.y - fullH / 2 - pad,
          x2: pt.x + fullW / 2 + pad,
          y2: pt.y + fullH / 2 + pad,
        };

        if (!placed.some((b) => intersects(fullBox, b))) {
          el.classList.remove('cp-city-badge-compact');
          el.style.zIndex = '4';
          placed.push(fullBox);
        } else {
          el.classList.add('cp-city-badge-compact');
          el.style.zIndex = '2';
          placed.push({
            x1: pt.x - 14,
            y1: pt.y - 14,
            x2: pt.x + 14,
            y2: pt.y + 14,
          });
        }
      }
    };

    const bounds = new maplibregl.LngLatBounds();
    for (const m of points) bounds.extend([m.lng, m.lat]);
    for (const t of landmarksSpread) bounds.extend([t.lng, t.lat]);
    for (const h of cityHubs) bounds.extend([h.lng, h.lat]);
    if (zone) {
      for (const c of circle(zone.lat, zone.lng, zone.radiusKm).geometry.coordinates[0]) bounds.extend(c);
    }
    if (targetCenter && bounds.isEmpty()) {
      bounds.extend([targetCenter.lng, targetCenter.lat]);
    }

    const maxZoom = zone ? 14.2 : cityHubs.length > 0 && hideOverviewPoints ? 6.6 : cityHubs.length > 0 ? 12.6 : 13.3;
    if (!bounds.isEmpty()) {
      overviewRef.current = { bounds, maxZoom };
    }

    const viewChanged = prevViewKeyRef.current !== viewKey;
    prevViewKeyRef.current = viewKey;

    if (!hasPositionedRef.current) {
      hasPositionedRef.current = true;
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds, { padding: fitPadding, maxZoom, duration: 0 });
      }
    } else if (viewChanged && !bounds.isEmpty()) {
      const isCinematic = heroAnimModeRef.current === 'cinematic';
      if (maskRevealed) {
        const center = targetCenter ? [targetCenter.lng, targetCenter.lat] as [number, number] : bounds.getCenter().toArray() as [number, number];
        if (points.length <= 1) {
          map.flyTo({
            center,
            zoom: isCinematic ? 12.6 : 12.2,
            pitch: isCinematic ? 36 : 24,
            bearing: isCinematic ? -6 : 0,
            curve: 1.45,
            duration: 2300,
            essential: true,
          });
        } else {
          map.fitBounds(bounds, {
            padding: fitPadding,
            maxZoom: 13.4,
            pitch: isCinematic ? 34 : 22,
            bearing: isCinematic ? -6 : 0,
            duration: 2200,
            essential: true,
          });
        }
      } else {
        map.fitBounds(bounds, {
          padding: fitPadding,
          maxZoom,
          pitch: 0,
          bearing: 0,
          duration: 1900,
          essential: true,
        });
      }
    }

    updateCityCollisions();
    map.on('zoom', updateCityCollisions);
    map.on('moveend', updateCityCollisions);
    setFocused(false);

    return () => {
      cleanupRender?.();
      map.off('zoom', updateCityCollisions);
      map.off('moveend', updateCityCollisions);
    };
  }, [ready, markersKey, landmarksKey, hubsKey, showPricePins, hideOverviewPoints, viewKey, maskRevealed]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    if (map.getLayer('walks-active')) {
      map.setFilter('walks-active', ['==', ['get', 'id'], activeId ?? '']);
    }
    const container = ref.current;
    container?.querySelectorAll<HTMLButtonElement>('[data-pin-id]').forEach((el) => {
      el.classList.toggle('cp-radar-pin-active', el.dataset.pinId === activeId);
    });
    container?.querySelectorAll<HTMLButtonElement>('[data-task-id]').forEach((el) => {
      el.classList.toggle('cp-radar-diamond-active', el.dataset.taskId === activeLandmarkId);
    });
    if (focusedRef.current) return;
    const m = markers.find((x) => x.id === activeId);
    if (m && !map.getBounds().contains([m.lng, m.lat])) {
      map.easeTo({ center: [m.lng, m.lat], duration: 400 });
    }
  }, [activeId, activeLandmarkId, markers, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    applyMapLanguage(map, lang);
  }, [lang, ready]);

  // Variant 1: Touring beacon across visible full city badges
  useEffect(() => {
    const container = ref.current;
    if (!ready || !container) return;
    const clearAll = () => {
      container.querySelectorAll('.cp-city-badge-beacon').forEach((el) => {
        el.classList.remove('cp-city-badge-beacon');
      });
    };
    if (heroAnimMode !== 'parallax' || maskRevealed || focused) {
      clearAll();
      return;
    }

    let cursor = 0;
    const tick = () => {
      clearAll();
      const candidates = Array.from(
        container.querySelectorAll<HTMLButtonElement>('.cp-city-badge:not(.cp-city-badge-compact)'),
      );
      if (candidates.length === 0) return;
      candidates[cursor % candidates.length]?.classList.add('cp-city-badge-beacon');
      cursor += 1;
    };

    tick();
    const timer = window.setInterval(tick, 3200);
    return () => {
      window.clearInterval(timer);
      clearAll();
    };
  }, [heroAnimMode, maskRevealed, focused, ready, hubsKey]);

  // Variant 2: Cinematic intro camera settle + staggered badge cascade
  useEffect(() => {
    const map = mapRef.current;
    const container = ref.current;
    if (!ready || !map || !container) return;
    const badges = Array.from(container.querySelectorAll<HTMLButtonElement>('.cp-city-badge'));
    if (heroAnimMode !== 'cinematic' || maskRevealed || focused) {
      badges.forEach((b) => b.classList.remove('cp-city-badge-cascade'));
      return;
    }

    badges.forEach((b) => b.classList.remove('cp-city-badge-cascade'));
    void container.offsetWidth;
    badges.forEach((b) => b.classList.add('cp-city-badge-cascade'));

    if (overviewRef.current) {
      map.fitBounds(overviewRef.current.bounds, {
        padding: fitPadding,
        maxZoom: overviewRef.current.maxZoom,
        duration: 0,
      });
      const targetCenter = map.getCenter();
      const targetZoom = map.getZoom();
      map.jumpTo({
        center: targetCenter,
        zoom: Math.max(3, targetZoom - 0.55),
        bearing: -4,
        pitch: 14,
      });
      map.easeTo({
        center: targetCenter,
        zoom: targetZoom,
        bearing: 0,
        pitch: 0,
        duration: 2400,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
    }
  }, [heroAnimMode, animNonce, maskRevealed, focused, ready]);

  // Cinematic zoom to 500m area around selected walk or landmark
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !focus) return;
    const m = pointsByIdRef.current.get(focus.id) ?? landmarksByIdRef.current.get(focus.id);
    if (!m) return;

    const km = focusRadiusM / 1000;
    const dLat = km / 110.574;
    const dLng = km / (111.32 * Math.cos((m.lat * Math.PI) / 180));
    const bounds: [[number, number], [number, number]] = [
      [m.lng - dLng, m.lat - dLat],
      [m.lng + dLng, m.lat + dLat],
    ];
    map.fitBounds(bounds, { padding: 36, maxZoom: 16.5, duration: 1500 });
    if ('priceLabel' in m) {
      showMarkerPopup(map, m as NordicMapMarker);
    }
    setFocused(true);

    const box = ref.current?.getBoundingClientRect();
    if (box && (box.bottom < 80 || box.top > window.innerHeight - 80)) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focus, focusRadiusM, ready]);

  function showOverview() {
    const map = mapRef.current;
    if (!map) return;
    activePopupRef.current?.remove();
    if (overviewRef.current) {
      map.fitBounds(overviewRef.current.bounds, {
        padding: fitPadding,
        maxZoom: overviewRef.current.maxZoom,
        pitch: 0,
        bearing: 0,
        duration: 1700,
      });
    }
    setFocused(false);
    onFocusClear?.();
  }

  const charsVisible = entered && showCharacters && !maskRevealed && !focused;
  const housesVisible = entered && showHouses && !maskRevealed && !focused;
  const isParallaxActive = heroAnimMode === 'parallax' && !maskRevealed && !focused;
  const preferMovAlpha =
    typeof navigator !== 'undefined' &&
    /^((?!chrome|chromium|crios|android|edg).)*safari/i.test(navigator.userAgent);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isParallaxActive || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    wrapRef.current.style.setProperty('--px', nx.toFixed(3));
    wrapRef.current.style.setProperty('--py', ny.toFixed(3));
  };

  const handlePointerLeave = () => {
    if (!wrapRef.current) return;
    wrapRef.current.style.setProperty('--px', '0');
    wrapRef.current.style.setProperty('--py', '0');
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden bg-surface-2 ${
        fullBleed ? 'cp-hero-map h-full w-full' : 'rounded-[1.75rem] border border-line'
      } ${className}`}
    >
      <div
        ref={ref}
        className="h-full w-full"
        style={{ height: '100%', width: '100%' }}
        role="region"
        aria-label={label}
      />
      {showHouses && (
        <div
          className={`pointer-events-none absolute inset-0 z-[5] select-none transition-all duration-[1200ms] ease-out ${
            housesVisible
              ? 'translate-y-0 scale-100 opacity-100'
              : heroAnimMode === 'cinematic'
                ? 'translate-y-10 scale-110 opacity-0'
                : 'translate-y-12 opacity-0'
          }`}
        >
          <img
            src={assetUrl('/images/houses_faded.webp')}
            alt=""
            aria-hidden="true"
            className={`h-full w-full object-cover object-bottom ${isParallaxActive ? 'cp-parallax-houses' : ''}`}
          />
        </div>
      )}
      {showCharacters && (
        <div
          className={`pointer-events-none absolute inset-0 z-10 select-none transition-all duration-[600ms] ease-out ${
            charsVisible
              ? 'translate-y-0 opacity-100 delay-150'
              : 'translate-y-[30%] opacity-0'
          }`}
        >
          <div className={`relative h-full w-full drop-shadow-[0_8px_18px_rgba(16,20,19,0.18)] ${isParallaxActive ? 'cp-parallax-chars' : ''}`}>
            {/* Rust character (z-5..7) */}
            <video
              ref={rustVideoRef}
              muted
              playsInline
              preload="auto"
              onEnded={() => setCharState(rustStateRef, setRustState, 'ended')}
              onError={() => setCharState(rustStateRef, setRustState, 'ended')}
              className={`pointer-events-none absolute inset-0 h-full w-full bg-transparent object-cover object-bottom ${
                rustState === 'playing' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {preferMovAlpha ? (
                <source src={assetUrl('/animations/output/rust-v2.mov')} type='video/quicktime; codecs="hvc1"' />
              ) : (
                <source src={assetUrl('/animations/output/rust-v2.webm')} type='video/webm; codecs="vp9"' />
              )}
            </video>
            <img
              src={assetUrl('/animations/output/rust-v2-final.webp')}
              alt="Rust character"
              loading="eager"
              decoding="sync"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom ${
                rustState === 'ended' ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <img
              src={assetUrl('/animations/output/rust-v2-first.webp')}
              alt="Rust character"
              loading="eager"
              decoding="sync"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom ${
                rustState === 'idle' ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Ada character (z-8..10) */}
            <video
              ref={adaVideoRef}
              muted
              playsInline
              preload="auto"
              onEnded={() => setCharState(adaStateRef, setAdaState, 'ended')}
              onError={() => setCharState(adaStateRef, setAdaState, 'ended')}
              className={`pointer-events-none absolute inset-0 h-full w-full bg-transparent object-cover object-bottom ${
                adaState === 'playing' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {preferMovAlpha ? (
                <source src={assetUrl('/animations/output/ada-v1.mov')} type='video/quicktime; codecs="hvc1"' />
              ) : (
                <source src={assetUrl('/animations/output/ada-v1.webm')} type='video/webm; codecs="vp9"' />
              )}
            </video>
            <img
              src={assetUrl('/animations/output/ada-v1-final.webp')}
              alt="Ada character"
              loading="eager"
              decoding="sync"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom ${
                adaState === 'ended' ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <img
              src={assetUrl('/animations/output/ada-v1-first.webp')}
              alt="Ada character"
              loading="eager"
              decoding="sync"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom ${
                adaState === 'idle' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>
      )}
      {focused && (
        <button
          type="button"
          onClick={showOverview}
          className="absolute bottom-4 left-4 z-20 rounded-full border border-line bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur transition hover:border-ink"
        >
          ← {overviewLabel}
        </button>
      )}
      {failed && (
        <p className="absolute inset-x-0 bottom-3 text-center text-xs text-muted">Map tiles temporarily unavailable</p>
      )}
    </div>
  );
}
