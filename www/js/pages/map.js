// Map screen: shows reports as markers and lists the ones nearest to the user.
(function () {
  const CAMPUS = [6.4650, 100.5050];
  const COLOURS = { low: '#2563eb', medium: '#d97706', high: '#dc2626' }; // same as the legend in map.html

  const reportsMessage = document.getElementById('reports-message');
  const locationMessage = document.getElementById('location-message');
  const nearMeButton = document.getElementById('near-me');
  const nearbyBox = document.getElementById('nearby');

  let reports = [];
  let here = null;          // the user's position, once we have it
  const markers = {};       // report id -> its marker

  // Shows a message, with a "Try again" button when onRetry is given. Empty text hides it.
  function showMessage(box, text, onRetry) {
    box.hidden = !text;
    box.innerHTML = `<p>${UI.esc(text)}</p>`;
    if (onRetry) {
      const button = document.createElement('ion-button');
      button.textContent = 'Try again';
      button.fill = 'outline';
      button.addEventListener('click', onRetry);
      box.appendChild(button);
    }
  }

  // Leaflet comes from the internet, so it is missing when the phone is offline.
  if (!window.L) {
    document.getElementById('map').hidden = true;
    nearMeButton.disabled = true;
    showMessage(reportsMessage, 'The map could not load. Check your connection.', () => location.reload());
    return;
  }

  // ---- The map ----
  const map = L.map('map').setView(CAMPUS, 16);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  const reportLayer = L.layerGroup().addTo(map);
  const userLayer = L.layerGroup().addTo(map);
  // Ionic resizes the page while it loads. Tell Leaflet each time the map box changes size,
  // otherwise part of the map stays grey.
  new ResizeObserver(() => map.invalidateSize()).observe(document.getElementById('map'));

  // ---- Reports ----
  async function loadReports() {
    showMessage(reportsMessage, 'Loading reports...');
    try {
      reports = (await Api.get('insights/map.php')).reports;
    } catch (error) {
      showMessage(reportsMessage, error.message, loadReports);
      return;
    }
    showMessage(reportsMessage, reports.length ? '' : 'No reports have a location yet.');
    drawMarkers();
    if (here) drawNearby();
    openReportFromAddress();
  }

  function drawMarkers() {
    reportLayer.clearLayers();
    for (const report of reports) {
      markers[report.id] = L.circleMarker([report.latitude, report.longitude], {
        radius: 10,
        color: '#ffffff',
        weight: 2,
        fillColor: COLOURS[report.severity],
        fillOpacity: 0.95,
      })
        .bindPopup(`
          <strong>${UI.esc(report.title)}</strong><br>
          ${UI.esc(UI.label(report.status))}, ${UI.esc(report.severity)} severity<br>
          <a href="report-detail.html?id=${report.id}">View report</a>`)
        .addTo(reportLayer);
    }
  }

  function openReport(id) {
    map.setView(markers[id].getLatLng(), 18);
    markers[id].openPopup();
  }

  // map.html?id=5 opens the map on report 5
  async function openReportFromAddress() {
    const id = UI.param('id');
    if (!id) return;
    // Wait until Ionic has laid out the page, or the map centres on the wrong place
    await customElements.whenDefined('ion-content');
    await document.querySelector('ion-content').componentOnReady();
    map.invalidateSize();
    if (markers[id]) openReport(id);
    else UI.toast('This report has no location on the map.', 'warning');
  }

  // ---- Problems near me ----
  async function findNearMe() {
    nearMeButton.disabled = true;
    showMessage(locationMessage, '');
    const done = await UI.loading('Finding your location...');
    try {
      here = await DeviceLocation.getCurrent();
      drawUser();
      drawNearby();
    } catch (error) {
      showMessage(locationMessage, error.message, findNearMe);
    } finally {
      await done();
      nearMeButton.disabled = false;
    }
  }

  function drawUser() {
    const position = [here.latitude, here.longitude];
    userLayer.clearLayers();
    // The pale circle shows how accurate the phone thinks the position is
    L.circle(position, { radius: here.accuracy, color: '#0f766e', weight: 1, fillOpacity: 0.1, interactive: false })
      .addTo(userLayer);
    L.marker(position, {
      alt: 'You are here',
      icon: L.divIcon({
        className: '',
        html: '<div style="width:18px;height:18px;border-radius:5px;background:#0f766e;border:3px solid #fff;box-shadow:0 0 4px #000"></div>',
        iconSize: [18, 18],
      }),
    }).bindPopup('You are here').addTo(userLayer);
    map.setView(position, 16);
  }

  // distanceTo() gives the straight-line distance in metres
  function distanceTo(report) {
    return L.latLng(here.latitude, here.longitude).distanceTo([report.latitude, report.longitude]);
  }

  function distanceText(metres) {
    return metres < 1000 ? `${Math.round(metres)} m away` : `${(metres / 1000).toFixed(1)} km away`;
  }

  function drawNearby() {
    const sorted = reports
      .map((report) => ({ ...report, distance: distanceTo(report) }))
      .sort((a, b) => a.distance - b.distance);

    nearbyBox.hidden = sorted.length === 0;
    nearbyBox.innerHTML = `<h2>Nearest first</h2><ion-list>${sorted.map((report) => `
      <ion-item button data-id="${report.id}">
        <ion-label class="ion-text-wrap">
          <h3>${UI.esc(report.title)}</h3>
          <p>${UI.esc(report.building)}, ${distanceText(report.distance)}</p>
        </ion-label>
        <ion-badge slot="end" color="${UI.statusColor[report.status]}">${UI.esc(UI.label(report.status))}</ion-badge>
      </ion-item>`).join('')}</ion-list>`;

    nearbyBox.querySelectorAll('ion-item').forEach((item) => {
      item.addEventListener('click', () => {
        openReport(item.dataset.id);
        document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  nearMeButton.addEventListener('click', findNearMe);
  loadReports();
})();
