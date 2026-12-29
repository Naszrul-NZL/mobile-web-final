// Report detail: shows one report. Its owner can also edit or delete it.
(function () {
  const $ = (name) => document.getElementById(name);
  const id = Number(UI.param('id')) || 0;
  let deleting = false;

  function showMessage(text, onRetry) {
    const box = $('message');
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

  function formatDate(value) {
    return new Date(value.replace(' ', 'T'))
      .toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function render(report) {
    $('title').textContent = report.title;
    $('description').textContent = report.description;
    $('badges').innerHTML = `
      <ion-badge color="${UI.statusColor[report.status]}">${UI.esc(UI.label(report.status))}</ion-badge>
      <ion-badge color="${UI.severityColor[report.severity]}">${UI.esc(UI.label(report.severity))} severity</ion-badge>`;

    $('photo').hidden = !report.photo_path;
    if (report.photo_path) {
      $('photo').innerHTML = `<img class="photo" alt="Photo of the reported problem"
        src="${API_BASE}/../${UI.esc(report.photo_path)}">`;
      $('photo').firstElementChild.addEventListener('error', () => {
        $('photo').innerHTML = '<p class="muted">The photo could not be loaded.</p>';
      });
    }

    const facts = [
      ['Category', UI.esc(UI.label(report.category))],
      ['Building', UI.esc(report.building)],
      ['Reported by', UI.esc(report.reporter_name)],
      ['Created', UI.esc(formatDate(report.created_at))],
      ['Last updated', UI.esc(formatDate(report.updated_at))],
    ];
    if (report.latitude !== null && report.longitude !== null) {
      facts.push(['Location', `<a href="map.html?id=${report.id}">${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}</a>`]);
    }
    $('facts').innerHTML = facts.map(([label, html]) => `<div><dt>${label}</dt><dd>${html}</dd></div>`).join('');

    $('advice').href = `report-insight.html?id=${report.id}`;
    $('edit').href = `report-form.html?id=${report.id}`;
    $('owner').hidden = !report.is_owner;
  }

  async function load() {
    showMessage('Loading report...');
    try {
      const { report } = await Api.get('reports/get.php', { id });
      render(report);
      showMessage('');
      $('report').hidden = false;
    } catch (error) {
      $('report').hidden = true;
      if (error.status === 404) showMessage('This report does not exist. It may have been deleted.');
      else showMessage(error.message, load);
    }
  }

  $('delete').addEventListener('click', async () => {
    if (deleting) return;
    deleting = true;   // set before the question, so a double tap opens only one
    try {
      if (!(await UI.confirm('Delete this report?', 'This cannot be undone.', 'Delete'))) return;
      const done = await UI.loading('Deleting...');
      try {
        await Api.post('reports/delete.php', { id });
      } finally {
        await done();
      }
      await UI.toast('Report deleted.');
      setTimeout(() => location.replace('reports.html'), 700);   // leave time to read the message
    } catch (error) {
      UI.toast(error.message, 'danger');
    } finally {
      deleting = false;
    }
  });

  load();
})();
