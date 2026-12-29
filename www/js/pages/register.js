// Register screen: validates matching passwords, creates the account, then goes to login.
const form = document.getElementById('register-form');
const button = document.getElementById('submit');
const fields = ['full_name', 'email', 'password', 'confirm_password', 'security_question', 'security_answer'];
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

  const password = String(document.getElementById('password').value || '');
  const confirmPassword = String(document.getElementById('confirm_password').value || '');

  if (password !== confirmPassword) {
    showFieldErrors({ confirm_password: 'Passwords do not match.' });
    UI.toast('Passwords do not match.', 'danger');
    return;
  }

  busy = true;
  button.disabled = true;
  const done = await UI.loading('Creating account...');
  let created = false;

  try {
    await Api.post('auth/register.php', {
      full_name: String(document.getElementById('full_name').value || '').trim(),
      email: String(document.getElementById('email').value || '').trim(),
      password,
      security_question: String(document.getElementById('security_question').value || ''),
      security_answer: String(document.getElementById('security_answer').value || '').trim(),
    });
    created = true;
    await UI.toast('Account created. You can log in now.');
    setTimeout(() => { location.replace('login.html'); }, 900);
  } catch (error) {
    showFieldErrors(error.errors);
    UI.toast(error.message, 'danger');
  } finally {
    await done();
    if (!created) {
      busy = false;
      button.disabled = false;
    }
  }
}

form.addEventListener('submit', handleSubmit);
