// Forgot password screen: two steps on one page (find question, then reset password).
const stepEmail = document.getElementById('step-email');
const stepReset = document.getElementById('step-reset');
const questionForm = document.getElementById('question-form');
const resetForm = document.getElementById('reset-form');
const findBtn = document.getElementById('find-btn');
const resetBtn = document.getElementById('reset-btn');
const changeEmailBtn = document.getElementById('change-email-btn');
const questionText = document.getElementById('question-text');

let savedEmail = '';
let busy = false;

function clearErrors(ids) {
  ids.forEach((id) => {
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

async function handleFindQuestion(event) {
  if (event) event.preventDefault();
  if (busy) return;

  clearErrors(['email']);
  const email = String(document.getElementById('email').value || '').trim();

  busy = true;
  findBtn.disabled = true;
  const done = await UI.loading('Finding account...');

  try {
    const data = await Api.post('auth/question.php', { email });
    savedEmail = email;
    questionText.textContent = data.question || '';
    stepEmail.hidden = true;
    stepReset.hidden = false;
  } catch (error) {
    showFieldErrors(error.errors);
    UI.toast(error.message, 'danger');
  } finally {
    await done();
    busy = false;
    findBtn.disabled = false;
  }
}

async function handleResetPassword(event) {
  if (event) event.preventDefault();
  if (busy) return;

  clearErrors(['answer', 'new_password']);
  busy = true;
  resetBtn.disabled = true;
  const done = await UI.loading('Resetting password...');
  let resetDone = false;

  try {
    await Api.post('auth/reset.php', {
      email: savedEmail,
      answer: String(document.getElementById('answer').value || '').trim(),
      new_password: String(document.getElementById('new_password').value || ''),
    });
    resetDone = true;
    await UI.toast('Password updated. You can log in now.');
    setTimeout(() => { location.replace('login.html'); }, 900);
  } catch (error) {
    showFieldErrors(error.errors);
    UI.toast(error.message, 'danger');
  } finally {
    await done();
    if (!resetDone) {
      busy = false;
      resetBtn.disabled = false;
    }
  }
}

changeEmailBtn.addEventListener('click', () => {
  clearErrors(['answer', 'new_password']);
  document.getElementById('answer').value = '';
  document.getElementById('new_password').value = '';
  stepReset.hidden = true;
  stepEmail.hidden = false;
});

questionForm.addEventListener('submit', handleFindQuestion);
resetForm.addEventListener('submit', handleResetPassword);
