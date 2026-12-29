// Reports list: search and filters run in PHP through reports/list.php.
(function () {
  const $ = (id) => document.getElementById(id);
  const results = $('results');
  const messageBox = $('message');
  const filters = { q: '', status: '', category: '', mine: '' };
  let latest = 0;   // number of the newest request, so slow old replies are ignored

  function formatDate(value) {
    // MySQL sends "2026-12-29 14:15:36". The T makes every browser read it as local time.
    return new Date(value.replace(' ', 'T'))
      .toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function showMessage(text, onRetry) {
    messageBox.hidden = !text;
    messageBox.className = onRetry ? 'message' : 'empty';
    messageBox.innerHTML = `<p>${UI.esc(text)}</p>`;
    if (onRetry) {
      const button = document.createElement('ion-button');
      button.textContent = 'Try again';
      button.fill = 'outline';
      button.addEventListener('click', onRetry);
      messageBox.appendChild(button);
    }
  }

  function showSkeleton() {
    showMessage('');
    results.setAttribute('aria-busy', 'true');
    results.innerHTML = `
      <ion-item aria-hidden="true"><ion-label>
        <ion-skeleton-text animated style="width: 70%; height: 18px"></ion-skeleton-text>
        <ion-skeleton-text animated style="width: 45%"></ion-skeleton-text>
        <ion-skeleton-text animated style="width: 30%"></ion-skeleton-text>
      </ion-label></ion-item>`.repeat(5);
  }

  function render(reports) {
    results.removeAttribute('aria-busy');
    showMessage(reports.length ? '' : 'No reports found');
    results.innerHTML = reports.map((report) => `
      <ion-item button detail="false" href="report-detail.html?id=${report.id}">
        <ion-label>
          <h2>${UI.esc(report.title)}</h2>
          <p>${UI.esc(report.building)}</p>
          <p>${UI.esc(UI.label(report.category))}, ${UI.esc(formatDate(report.created_at))}</p>
          <div class="badges">
            <ion-badge color="${UI.statusColor[report.status]}">${UI.esc(UI.label(report.status))}</ion-badge>
            <ion-badge color="${UI.severityColor[report.severity]}">${UI.esc(UI.label(report.severity))} severity</ion-badge>
          </div>
        </ion-label>
      </ion-item>`).join('');
  }

  function showError(text) {
    results.removeAttribute('aria-busy');
    results.innerHTML = '';
    showMessage(text, () => load());
  }

  async function load(skeleton = true) {
    const request = ++latest;
    if (skeleton) showSkeleton();
    try {
      const { reports } = await Api.get('reports/list.php', filters);
      if (request === latest) render(reports);
    } catch (error) {
      if (request === latest) showError(error.message);
    }
  }

  $('search').addEventListener('ionInput', (event) => {
    filters.q = (event.target.value || '').trim();
    load();
  });
  $('status').addEventListener('ionChange', (event) => {
    filters.status = event.detail.value;
    load();
  });
  $('category').addEventListener('ionChange', (event) => {
    filters.category = event.detail.value;
    load();
  });
  $('mine').addEventListener('ionChange', (event) => {
    filters.mine = event.detail.checked ? '1' : '';
    load();
  });
  $('refresher').addEventListener('ionRefresh', async (event) => {
    await load(false);   // the pull spinner already shows that it is loading
    event.target.complete();
  });

  // Chrome can bring back an old copy of this page on Back. Load again so changes show.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) load(false);
  });

  load();
})();
