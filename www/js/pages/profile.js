// Profile screen: loads the logged-in user and handles logout.
const nameEl = document.getElementById('profile-name');
const emailEl = document.getElementById('profile-email');
const logoutBtn = document.getElementById('logout-btn');
let loggingOut = false;

function showUser(user) {
  nameEl.textContent = user && user.full_name ? user.full_name : 'Unknown user';
  emailEl.textContent = user && user.email ? user.email : '';
}

async function loadProfile() {
  try {
    const data = await Api.get('auth/me.php');
    if (data && data.user) {
      showUser(data.user);
      if (Session.id) Session.save(Session.id, data.user);
      return;
    }
    showUser(Session.user);
  } catch (error) {
    if (Session.user) {
      showUser(Session.user);
    } else {
      nameEl.textContent = 'Could not load profile';
      emailEl.textContent = '';
    }
    UI.toast(error.message, 'danger');
  }
}

logoutBtn.addEventListener('click', async () => {
  if (loggingOut) return;
  const confirmed = await UI.confirm('Log out?', 'You will need to log in again.', 'Log out');
  if (!confirmed) return;

  loggingOut = true;
  logoutBtn.disabled = true;
  const done = await UI.loading('Logging out...');

  try {
    await Api.post('auth/logout.php');
  } catch (error) {
    // Still clear the local session and return to login if the request fails.
  } finally {
    await done();
    Session.clear();
    location.replace('login.html');
  }
});

loadProfile();
