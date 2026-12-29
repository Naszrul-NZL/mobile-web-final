// Login screen: sends email and password, saves the session, then opens reports.
const form = document.getElementById('login-form');
const button = document.getElementById('submit');
const fields = ['email', 'password'];
let busy = false;

function clearErrors() {
  fields.forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.errorText = '';
    input.classList.remove('ion-invalid', 'ion-touched');
  });
}

function showFieldErrors(errors = {}) {
  Object.entries(errors).forEach(([field, message]) => {
    const input = document.getElementById(field);
    if (!input) return;
    input.errorText = message;
    input.classList.add('ion-invalid', 'ion-touched');
  });
}

async function handleSubmit(event) {
  if (event) event.preventDefault();
  if (busy) return;

  clearErrors();
  busy = true;
  button.disabled = true;
  const done = await UI.loading('Logging in...');

  try {
    const data = await Api.post('auth/login.php', {
      email: String(document.getElementById('email').value || '').trim(),
      password: String(document.getElementById('password').value || ''),
    });
    Session.save(data.session_id, data.user);
    location.replace('reports.html');
  } catch (error) {
    showFieldErrors(error.errors);
    UI.toast(error.message, 'danger');
  } finally {
    await done();
    busy = false;
    button.disabled = false;
  }
}

form.addEventListener('submit', handleSubmit);
