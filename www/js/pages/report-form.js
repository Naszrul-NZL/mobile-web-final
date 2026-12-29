// Report form: report-form.html makes a new report, report-form.html?id=5 edits report 5.
// The checks are done in PHP. This page only shows the messages it sends back.
(function () {
  const $ = (name) => document.getElementById(name);
  const FIELDS = ['title', 'description', 'category', 'severity', 'building'];
  const MAX_PHOTO_BYTES = 5 * 1024 * 1024;  // same limit as photo.php
  let id = Number(UI.param('id')) || 0;     // 0 means a new report
  let coords = { latitude: null, longitude: null };
  let savedPhoto = '';      // address of the photo already on the server
  let newPhoto = null;      // photo taken now, not uploaded yet
  let previewUrl = '';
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

  // ---- Photo ----
  // Shows the new photo, or else the saved one, or else nothing.
  function showPhoto(text) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = newPhoto ? URL.createObjectURL(newPhoto) : '';
    const source = previewUrl || savedPhoto;
    $('photo-preview').hidden = !source;
    if (source) $('photo-preview').src = source;
    $('photo-message').textContent = text
      || (newPhoto ? 'New photo, not saved yet' : savedPhoto ? 'Saved photo' : 'No photo added');
    $('take-photo-text').textContent = source ? 'Retake' : 'Take photo';
    $('remove-photo').hidden = !newPhoto;
  }

  $('take-photo').addEventListener('click', async () => {
    try {
      const photo = await DeviceCamera.capture();
      if (!photo) {
        UI.toast('No photo taken', 'medium');   // the old photo and the typed text stay
        return;
      }
      if (photo.size > MAX_PHOTO_BYTES) {
        UI.toast('The photo must be 5 MB or smaller.', 'warning');
        return;
      }
      newPhoto = photo;
      showPhoto();
    } catch (error) {
      UI.toast(error.message, 'warning');       // the user can retry, or save without a photo
    }
  });

  $('remove-photo').addEventListener('click', () => {
    newPhoto = null;
    showPhoto();
  });

  async function uploadPhoto() {
    const form = new FormData();
    form.append('id', id);
    form.append('photo', newPhoto, 'photo.jpg');   // PHP makes its own name and checks the type
    const { photo_path } = await Api.upload('reports/photo.php', form);
    savedPhoto = `${API_BASE}/../${photo_path}`;
    newPhoto = null;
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
      savedPhoto = report.photo_path ? `${API_BASE}/../${report.photo_path}` : '';
      showPhoto();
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
    const isNew = !id;
    let saved = false;
    let photoFailed = false;
    try {
      const data = { ...coords };
      for (const name of FIELDS) data[name] = $(name).value || '';
      if (id) await Api.post('reports/update.php', { ...data, id, status: $('status').value });
      else id = (await Api.post('reports/create.php', data)).id;
      saved = true;
      if (newPhoto) {
        try {
          await uploadPhoto();
        } catch (error) {
          photoFailed = true;
          showPhoto(`Report saved, but the photo did not upload. ${error.message}`);
        }
      }
    } catch (error) {
      showErrors(error.errors || {});
      UI.toast(error.message, 'danger');
    } finally {
      await done();
    }

    if (photoFailed) {
      // The report exists now. Continue in edit mode, so saving again retries the photo
      // and does not make a second report.
      showErrors({});
      if (isNew) {
        history.replaceState(null, '', `report-form.html?id=${id}`);
        $('status').value = 'pending';
        useEditMode(id);
      }
      $('photo-area').scrollIntoView({ block: 'center' });
      UI.toast('Report saved, but the photo did not upload.', 'warning');
    } else if (saved) {
      await UI.toast(isNew ? 'Report saved.' : 'Report updated.');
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
