const form = document.querySelector('.suggestion-form');
const button = form.querySelector('button');
const status = form.querySelector('[role=status]');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = 'Sending your suggestion…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams(new FormData(form)),
    });
    if (response.ok && (await response.json()).ok) {
      form.reset();
      location.assign('/suggest/thanks/');
      return;
    }
    status.textContent = response.status === 400
      ? 'Check your topic and email address, then try again.'
      : 'I couldn’t receive your suggestion. Please try again in a few minutes.';
  } catch {
    status.textContent = 'I couldn’t confirm delivery. Check your connection and try again.';
  }
  button.disabled = false;
  button.focus();
});
window.addEventListener('pageshow', () => {
  button.disabled = false;
  status.textContent = '';
});
