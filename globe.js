// Interactive 3D globe of the trip — step through it leg by leg.
(function () {
  const el = document.getElementById('globeViz');
  const fallback = document.getElementById('globeFallback');
  if (!el) return;

  // Globe.gl is loaded from a CDN; bail gracefully if it didn't load.
  if (typeof Globe !== 'function') {
    if (fallback) fallback.hidden = false;
    return;
  }

  const stops = [
    { name: 'Frankfurt', sub: 'Home · trip start',         lat: 50.1109, lng: 8.6821,   color: '#9aa7bd', date: '19 Mar 2027' },
    { name: 'Helsinki',  sub: 'Finland · 1 night',         lat: 60.1699, lng: 24.9384,  color: '#3b82f6', date: '19–20 Mar' },
    { name: 'Singapore', sub: 'Grand Copthorne · 3 nights', lat: 1.3521,  lng: 103.8198, color: '#10b981', date: '21–24 Mar' },
    { name: 'Phú Quốc',  sub: 'New World · 9 nights',       lat: 10.0408, lng: 104.0205, color: '#f59e0b', date: '24 Mar–2 Apr' },
    { name: 'Sentosa',   sub: 'Village Hotel · 1 night',    lat: 1.2536,  lng: 103.8228, color: '#10b981', date: '2–3 Apr' },
    { name: 'Frankfurt', sub: 'Home again',                 lat: 50.1109, lng: 8.6821,   color: '#9aa7bd', date: '4 Apr' }
  ];

  const legs = [
    { from: 0, to: 1, airline: 'Finnair', label: 'Frankfurt → Helsinki',  color: '#3b82f6' },
    { from: 1, to: 2, airline: 'Finnair', label: 'Helsinki → Singapore',  color: '#10b981' },
    { from: 2, to: 3, airline: 'Scoot',   label: 'Singapore → Phú Quốc',  color: '#f59e0b' },
    { from: 3, to: 4, airline: 'Scoot',   label: 'Phú Quốc → Singapore',  color: '#f59e0b' },
    { from: 4, to: 5, airline: 'Finnair', label: 'Singapore → Frankfurt', color: '#3b82f6' }
  ];

  let globe;
  try {
    globe = Globe()(el)
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
      .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
      .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
      .showAtmosphere(true)
      .atmosphereColor('#7aa6ff')
      .atmosphereAltitude(0.18)
      .pointsData(stops)
      .pointLat('lat').pointLng('lng').pointColor('color')
      .pointAltitude(0.01).pointRadius(0.5)
      .labelsData(stops)
      .labelLat('lat').labelLng('lng').labelText('name')
      .labelColor(() => '#ffffff')
      .labelSize(1.05).labelDotRadius(0).labelResolution(2).labelAltitude(0.012)
      .arcStartLat((d) => stops[d.from].lat)
      .arcStartLng((d) => stops[d.from].lng)
      .arcEndLat((d) => stops[d.to].lat)
      .arcEndLng((d) => stops[d.to].lng)
      .arcColor((d) => (d.__active ? [d.color, d.color] : ['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.35)']))
      .arcStroke((d) => (d.__active ? 0.95 : 0.45))
      .arcAltitudeAutoScale(0.5)
      .arcDashLength(0.45).arcDashGap(0.18).arcDashAnimateTime(2200)
      .arcsData([]);
  } catch (err) {
    console.error('Globe failed to init', err);
    if (fallback) fallback.hidden = false;
    return;
  }

  // --- sizing ---
  function size() {
    const w = el.clientWidth || (el.parentElement && el.parentElement.clientWidth) || 800;
    const h = window.innerWidth < 760 ? 360 : 480;
    el.style.height = h + 'px';
    globe.width(w).height(h);
  }
  size();
  window.addEventListener('resize', size);

  const controls = globe.controls();
  controls.enableZoom = true;
  controls.autoRotate = true;       // gentle idle spin until first interaction
  controls.autoRotateSpeed = 0.45;

  // --- helpers ---
  const toRad = (x) => (x * Math.PI) / 180;
  function angleBetween(a, b) {
    const la1 = toRad(a.lat), la2 = toRad(b.lat), dlng = toRad(b.lng - a.lng);
    const c = Math.sin(la1) * Math.sin(la2) + Math.cos(la1) * Math.cos(la2) * Math.cos(dlng);
    return Math.acos(Math.max(-1, Math.min(1, c)));
  }

  const capStep = document.querySelector('#globeCaption .gc-step');
  const capTitle = document.querySelector('#globeCaption .gc-title');
  const capSub = document.querySelector('#globeCaption .gc-sub');
  const capLeg = document.querySelector('#globeCaption .gc-leg');

  const dotsWrap = document.getElementById('globeDots');
  const dots = stops.map((_, i) => {
    const b = document.createElement('button');
    b.className = 'gdot';
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to stop ' + (i + 1));
    b.addEventListener('click', () => { stopSpin(); go(i); });
    dotsWrap.appendChild(b);
    return b;
  });

  let step = 0;
  const maxStep = stops.length - 1;

  function render() {
    const active = legs.slice(0, step).map((l, i, arr) =>
      Object.assign({}, l, { __active: i === arr.length - 1 })
    );
    globe.arcsData(active);

    const s = stops[step];
    capStep.textContent = 'Stop ' + (step + 1) + ' / ' + stops.length;
    capTitle.textContent = s.name;
    capSub.textContent = s.sub + ' · ' + s.date;
    if (step > 0) {
      const leg = legs[step - 1];
      capLeg.textContent = '✈ ' + leg.label + ' · ' + leg.airline;
      capLeg.style.display = '';
    } else {
      capLeg.style.display = 'none';
    }

    dots.forEach((d, i) => d.classList.toggle('active', i === step));

    let pov;
    if (step === 0) {
      pov = { lat: stops[0].lat, lng: stops[0].lng, altitude: 2.3 };
    } else {
      const a = stops[legs[step - 1].from], b = stops[legs[step - 1].to];
      const ang = angleBetween(a, b);
      const alt = Math.min(2.7, Math.max(1.1, 0.7 + ang * 1.15));
      pov = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2, altitude: alt };
    }
    globe.pointOfView(pov, 1200);
  }

  function go(i) {
    step = Math.max(0, Math.min(maxStep, i));
    render();
  }

  // --- play / pause tour ---
  let timer = null;
  const playBtn = document.getElementById('globePlay');
  function stopTour() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = '▶ Play tour';
  }
  function startTour() {
    stopSpin();
    if (step >= maxStep) step = 0;
    render();
    playBtn.textContent = '⏸ Pause';
    timer = setInterval(() => {
      if (step >= maxStep) { stopTour(); return; }
      step += 1;
      render();
    }, 2600);
  }
  playBtn.addEventListener('click', () => { timer ? stopTour() : startTour(); });

  document.getElementById('globePrev').addEventListener('click', () => { stopSpin(); stopTour(); go(step - 1); });
  document.getElementById('globeNext').addEventListener('click', () => { stopSpin(); stopTour(); go(step + 1); });

  // stop the idle spin on first real interaction
  let interacted = false;
  function stopSpin() {
    if (!interacted) { interacted = true; controls.autoRotate = false; }
  }
  el.addEventListener('pointerdown', stopSpin);

  render();
})();
