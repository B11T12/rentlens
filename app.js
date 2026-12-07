// Recorded example: values from city records as of 5 Dec 2026 (supplied by the RentLens dashboard).
// Positions: OpenStreetMap building ways via Nominatim (osm ids kept for verification).
const CENTER = { lat: 43.660436, lng: -79.3758714, osm: 'node/29603394' }; // Gerrard St E × Jarvis St
const BUILDINGS = [
  { id: 'mutual', addr: '177 Mutual St', score: 74, band: 'Needs Improvement', eval: '8 Sep 2026', elev: '1/3', dist: '137 m', lat: 43.6595304, lng: -79.3764899, osm: 'way/70079303' },
  { id: 'gerrard', addr: '40 Gerrard St E', score: 82, band: 'Needs Improvement', eval: '6 Jul 2026', elev: '3/3', dist: '404 m', lat: 43.6598344, lng: -79.3803565, osm: 'way/30979352' },
  { id: 'sherbourne', addr: '392 Sherbourne St', score: 75, band: 'Needs Improvement', eval: '4 Nov 2026', elev: '3/3', dist: '418 m', lat: 43.6640852, lng: -79.3737982, osm: 'way/33405961' },
  { id: 'jarvis', addr: '269 Jarvis St', score: 91, band: 'Satisfactory', eval: '18 Aug 2026', elev: '3/3', dist: '279 m', lat: 43.6582033, lng: -79.3746467, osm: 'way/35160059' },
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero map ---------- */
const preview = document.getElementById('preview');
const chips = document.querySelector('.chips');
let selected = null, opened = false;
const markers = {};

const map = L.map('map', { scrollWheelZoom: false, zoomControl: true, keyboard: false, attributionControl: true })
  .setView([CENTER.lat, CENTER.lng], 16);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);
L.circle([CENTER.lat, CENTER.lng], { radius: 450, color: '#0f5c4a', weight: 1.5, dashArray: '4 6', fillOpacity: 0.05, interactive: false }).addTo(map);
L.marker([CENTER.lat, CENTER.lng], { icon: L.divIcon({ className: 'origin', html: '<span></span>', iconSize: [14, 14] }), interactive: false, keyboard: false }).addTo(map);
map.fitBounds(L.latLng(CENTER.lat, CENTER.lng).toBounds(900), { padding: [8, 8] });

function card(b, full) {
  const tone = b.score >= 86 ? 'ok' : 'mid';
  return `<div class="pv-top"><span class="score ${tone}">${b.score}</span><div><p class="pv-addr">${b.addr}</p><p class="pv-band">${b.band}</p></div>${full ? '<button type="button" class="pv-close" aria-label="Close details">×</button>' : ''}</div>
  <dl class="pv-grid"><div><dt>Evaluated</dt><dd>${b.eval}</dd></div><div><dt>Elevator</dt><dd>${b.elev}</dd></div><div><dt>From G&amp;J</dt><dd>${b.dist}</dd></div></dl>
  ${full ? `<p class="pv-foot">Common areas only. City record as of 5 Dec 2026. <a href="https://www.openstreetmap.org/${b.osm}">Location on OSM</a></p>` : '<p class="pv-hint">Press Enter or tap again for details</p>'}`;
}

function select(id, open = false) {
  const b = BUILDINGS.find(x => x.id === id);
  selected = id; opened = open;
  for (const k in markers) {
    const el = markers[k].getElement();
    el.classList.toggle('is-active', k === id);
    el.setAttribute('aria-pressed', String(k === id));
  }
  chips.querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.id === id)));
  preview.innerHTML = card(b, open);
  preview.className = 'preview is-shown' + (open ? ' is-open' : '');
  preview.querySelector('.pv-close')?.addEventListener('click', () => { reset(); markers[id].getElement().focus(); });
}

function reset() {
  selected = null; opened = false;
  preview.className = 'preview'; preview.innerHTML = '';
  for (const k in markers) { markers[k].getElement().classList.remove('is-active'); markers[k].getElement().setAttribute('aria-pressed', 'false'); }
  chips.querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', 'false'));
}

BUILDINGS.forEach(b => {
  const m = L.marker([b.lat, b.lng], {
    icon: L.divIcon({ className: 'bmark', html: `<span>${b.score}</span>`, iconSize: [40, 40] }),
    keyboard: true, title: `${b.addr}, score ${b.score}, ${b.band}`, riseOnHover: true,
  }).addTo(map);
  markers[b.id] = m;
  const el = m.getElement();
  el.setAttribute('aria-label', `${b.addr}: score ${b.score}, ${b.band}. Press Enter for details.`);
  el.setAttribute('aria-pressed', 'false');
  el.addEventListener('mouseenter', () => { if (!opened) select(b.id); });
  el.addEventListener('focus', () => { if (selected !== b.id) select(b.id); });
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(b.id, true); }
  });
  // touch/click: first tap selects, second tap opens
  m.on('click', () => select(b.id, selected === b.id));

  const li = document.createElement('li');
  li.innerHTML = `<button type="button" data-id="${b.id}" aria-pressed="false"><b>${b.score}</b> ${b.addr}</button>`;
  li.firstChild.addEventListener('click', () => select(b.id, true));
  chips.append(li);
});

document.getElementById('map').addEventListener('mouseleave', () => { if (!opened) reset(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && selected) { const id = selected; reset(); markers[id].getElement().focus(); } });
document.getElementById('map-reset').addEventListener('click', () => { reset(); map.fitBounds(L.latLng(CENTER.lat, CENTER.lng).toBounds(900), { padding: [8, 8] }); });

/* ---------- Walkthroughs ---------- */
// ponytail: fixed per-step timing; per-step durations if a scene needs it.
const STEP_MS = 1400; // ~350 ms CSS transition + ~1050 ms hold; 4 steps ≈ 5.6 s

document.querySelectorAll('.walk').forEach(walk => {
  const steps = JSON.parse(walk.querySelector('script[type="application/json"]').textContent);
  const text = walk.querySelector('.step-text');
  const ctl = walk.querySelector('.controls');
  ctl.innerHTML = `<button type="button" data-a="prev" aria-label="Previous step">‹</button>
    <button type="button" data-a="play" class="play" aria-label="Play">▶</button>
    <button type="button" data-a="next" aria-label="Next step">›</button>
    <span class="dots">${steps.map(() => '<i></i>').join('')}</span>
    <button type="button" data-a="replay" aria-label="Replay">↺</button>`;
  const playBtn = ctl.querySelector('.play');
  let i = reduced ? steps.length - 1 : 0, timer = null, playing = false, held = false, started = false;

  const show = n => {
    i = Math.max(0, Math.min(steps.length - 1, n));
    walk.dataset.step = i + 1;
    text.textContent = steps[i];
    ctl.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k <= i));
  };
  const setPlaying = p => {
    playing = p; clearTimeout(timer);
    playBtn.textContent = p ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play');
    if (p) tick();
  };
  const tick = () => {
    timer = setTimeout(() => {
      if (!playing) return;
      if (held) return tick();
      if (i >= steps.length - 1) return setPlaying(false); // no loop
      show(i + 1); tick();
    }, STEP_MS);
  };

  ctl.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'prev') { setPlaying(false); show(i - 1); }
    if (a === 'next') { setPlaying(false); show(i + 1); }
    if (a === 'replay') { show(0); setPlaying(true); }
    if (a === 'play') {
      if (playing) setPlaying(false);
      else { if (i >= steps.length - 1) show(0); setPlaying(true); }
    }
  });
  // pause while the user is reading or interacting
  const hold = v => () => { held = v; };
  walk.addEventListener('mouseenter', hold(true));
  walk.addEventListener('mouseleave', hold(false));
  walk.addEventListener('focusin', hold(true));
  walk.addEventListener('focusout', hold(false));

  show(i);
  if (!reduced) {
    new IntersectionObserver((ents, obs) => {
      if (ents[0].isIntersecting && !started) { started = true; obs.disconnect(); setPlaying(true); }
    }, { threshold: 0.6 }).observe(walk);
  }
});
