// Guards private pages and draws the bottom tab bar.
// <body data-page="reports">            -> login needed, "Reports" tab highlighted
// <body data-page="login" data-public>  -> no login needed, no tab bar
(function () {
  const isPublic = document.body.hasAttribute('data-public');

  // In the browser you may open pages without logging in while developing
  // (the server still decides, using dev_user_id in your local config.php).
  if (!isPublic && !Session.id && IS_NATIVE) {
    location.replace('login.html');
    return;
  }

  const footer = document.getElementById('app-nav');
  if (isPublic || !footer) return;

  const tabs = [
    ['reports', 'reports.html', 'list-outline', 'Reports'],
    ['map', 'map.html', 'map-outline', 'Map'],
    ['dashboard', 'dashboard.html', 'stats-chart-outline', 'Dashboard'],
    ['profile', 'profile.html', 'person-outline', 'Profile'],
  ];
  footer.innerHTML = `<ion-tab-bar selected-tab="${document.body.dataset.page}">${tabs
    .map(([tab, href, icon, label]) => `
      <ion-tab-button tab="${tab}" data-href="${href}">
        <ion-icon name="${icon}" aria-hidden="true"></ion-icon>
        <ion-label>${label}</ion-label>
      </ion-tab-button>`)
    .join('')}</ion-tab-bar>`;
  footer.querySelectorAll('ion-tab-button').forEach((button) => {
    button.addEventListener('click', () => { location.href = button.dataset.href; });
  });
})();
