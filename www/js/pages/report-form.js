// Report form: report-form.html makes a new report, report-form.html?id=5 edits report 5.
// The checks are done in PHP. This page only shows the messages it sends back.
(function () {
  const $ = (name) => document.getElementById(name);
  const FIELDS = ['title', 'description', 'category', 'severity', 'building'];
  const id = Number(UI.param('id')) || 0;   // 0 means a new report
  let coords = { latitude: null, longitude: null };
  let saving = false;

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

  // ---- Server errors under each field ----
  function showErrors(errors) {
    document.querySelectorAll('.ion-invalid').forEach((el) => el.classList.remove('ion-invalid'));
    for (const [name, message] of Object.entries(errors)) {
      const field = $(name);
      if (!field) continue;
      field.errorText = message;
      field.classList.add('ion-invalid', 'ion-touched');
    }
    const first = document.querySelector('.ion-invalid');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ---- Location ----
  function showCoords() {
    const saved = coords.latitude !== null;
    $('coords').textContent = saved
      ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
      : 'No location added';
    $('remove-location').hidden = !saved;
  }

  if (window.DeviceLocation) {
    $('location-area').hidden = false;
    $('use-location').addEventListener('click', async () => {
      const done = await UI.loading('Finding your location...');
      try {
        const { latitude, longitude } = await DeviceLocation.getCurrent();
        coords = { latitude, longitude };
        showCoords();
      } catch (error) {
        UI.toast(error.message, 'warning');   // the user can retry, or save without a location
      } finally {
        await done();
      }
    });
    $('remove-location').addEventListener('click', () => {
      coords = { latitude: null, longitude: null };
      showCoords();
    });
  }

  // ---- Edit mode ----
  function useEditMode(reportId) {
    $('page-title').textContent = 'Edit report';
    $('cancel').href = `report-detail.html?id=${reportId}`;
    $('status').hidden = false;
  }

  async function loadReport() {
    $('report-form').hidden = true;   // never show an empty form that could overwrite the report
    showMessage('Loading report...');
    try {
      const { report } = await Api.get('reports/get.php', { id });
      if (!report.is_owner) {
        location.replace(`report-detail.html?id=${id}`);
        return;
      }
      for (const name of [...FIELDS, 'status']) $(name).value = report[name];
      // Start with the saved location, so saving does not erase it.
      coords = { latitude: report.latitude, longitude: report.longitude };
      showCoords();
      showMessage('');
      $('report-form').hidden = false;
    } catch (error) {
      if (error.status === 404) showMessage('This report does not exist. It may have been deleted.');
      else showMessage(error.message, loadReport);
    }
  }

  // ---- Save ----
  async function save() {
    if (saving) return;   // a second tap must not make a second report
    saving = true;
    $('save').disabled = true;
    const done = await UI.loading('Saving...');
    let saved = false;
    try {
      const data = { ...coords };
      for (const name of FIELDS) data[name] = $(name).value || '';
      if (id) await Api.post('reports/update.php', { ...data, id, status: $('status').value });
      else await Api.post('reports/create.php', data);
      saved = true;
    } catch (error) {
      showErrors(error.errors || {});
      UI.toast(error.message, 'danger');
    } finally {
      await done();
    }

    if (saved) {
      await UI.toast(id ? 'Report updated.' : 'Report saved.');
      setTimeout(() => location.replace('reports.html'), 700);   // leave time to read the message
      return;                                                    // stay locked until the page changes
    }
    saving = false;
    $('save').disabled = false;
  }

  $('report-form').addEventListener('submit', (event) => {
    event.preventDefault();
    save();
  });

  if (id) {
    useEditMode(id);
    loadReport();
  }
})();
