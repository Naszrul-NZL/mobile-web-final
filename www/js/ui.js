// Small shared helpers so every screen gives the same feedback.
const UI = {
  // UI.toast('Report saved.')   UI.toast('Could not save.', 'danger')
  async toast(message, color = 'success') {
    await customElements.whenDefined('ion-toast');
    const toast = document.createElement('ion-toast');
    Object.assign(toast, { message, color, duration: 2500, position: 'top' });
    document.body.appendChild(toast);
    await toast.present();
  },

  // const done = await UI.loading('Saving...'); try { ... } finally { done(); }
  async loading(message = 'Please wait...') {
    await customElements.whenDefined('ion-loading');
    const loading = document.createElement('ion-loading');
    loading.message = message;
    document.body.appendChild(loading);
    await loading.present();
    return () => loading.dismiss();
  },

  // if (await UI.confirm('Delete report?', 'This cannot be undone.', 'Delete')) { ... }
  async confirm(header, message, okText = 'OK') {
    await customElements.whenDefined('ion-alert');
    const alert = document.createElement('ion-alert');
    Object.assign(alert, {
      header,
      message,
      buttons: [{ text: 'Cancel', role: 'cancel' }, { text: okText, role: 'confirm' }],
    });
    document.body.appendChild(alert);
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  },

  // Always escape user text before putting it in innerHTML
  esc(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },

  // UI.param('id') reads ?id=5 from the page address
  param(name) {
    return new URLSearchParams(location.search).get(name);
  },

  // Reads "in_progress" as "In progress"
  label(value) {
    const text = String(value ?? '').replace(/_/g, ' ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  },

  statusColor: { pending: 'warning', in_progress: 'primary', resolved: 'success' },
  severityColor: { low: 'medium', medium: 'warning', high: 'danger' },
};
