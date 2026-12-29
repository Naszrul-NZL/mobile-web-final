// The campus map on the account screens. It is decoration only, so no form waits for it.
// The login screen marks its map with data-pins: it gets the zoom and the example pins.
(function () {
  if (!window.L) return;

  const CAMPUS = [6.4567, 100.5056];
  // Example pins, placed in screen pixels from the centre at zoom 16. They are not real reports.
  const PINS = [
    { x: -73, y: -35, colour: '#d93a2f', delay: 1.7, pulse: true },
    { x: 49, y: 25, colour: '#e59a00', delay: 2.0 },
    { x: -15, y: 60, colour: '#178a52', delay: 2.3 },
  ];
  const box = document.getElementById('campus-map');
  const withPins = box.hasAttribute('data-pins');
  const still = !withPins || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function show() {
    // Wait until Ionic has laid out the page, or Leaflet measures the wrong size.
    await customElements.whenDefined('ion-content');
    await document.querySelector('ion-content').componentOnReady();

    const map = L.map(box, {
      zoomControl: false, dragging: false, touchZoom: false, doubleClickZoom: false,
      scrollWheelZoom: false, boxZoom: false, keyboard: false,
    }).setView(CAMPUS, still ? 16 : 17.5);
    map.attributionControl.setPrefix(false);
    new ResizeObserver(() => map.invalidateSize()).observe(box);

    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });
    let hasTile = false;
    let started = false;

    function start() {
      if (!withPins || started || !hasTile) return; // Offline: keep a plain background with no pins.
      started = true;
      if (!still) map.flyTo(CAMPUS, 16, { duration: 2.4 });
      PINS.forEach(addPin);
      document.getElementById('map-note').hidden = false;
    }

    function addPin({ x, y, colour, delay, pulse }) {
      const position = map.unproject(map.project(CAMPUS, 16).add([x, y]), 16);
      const marker = L.marker(position, {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: `pin${still ? '' : ' drop'}${pulse && !still ? ' pulse' : ''}`,
          iconSize: [30, 38],
          iconAnchor: [15, 37],
          html: `<svg width="30" height="38" viewBox="0 0 30 38"><path d="M15 37C9 27 2 22 2 14a13 13 0 0 1 26 0c0 8-7 13-13 23z" fill="${colour}" stroke="#fff" stroke-width="2.5"/><circle cx="15" cy="14" r="5" fill="#fff"/></svg>`,
        }),
      }).addTo(map);
      marker.getElement().style.animationDelay = `${delay}s`;
    }

    tiles.on('tileload', () => { hasTile = true; });
    tiles.once('load', start);
    setTimeout(start, 1500); // A slow network must not hold back the animation.
    tiles.addTo(map);
  }

  show();
})();
