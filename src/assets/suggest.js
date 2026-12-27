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
    if (response.status === 400 || response.status === 413) {
      status.textContent = 'Check your topic, details, and email address, then try again.';
    } else if (response.status === 429) {
      const wait = Number(response.headers.get('Retry-After'));
      status.textContent = wait > 60
        ? 'The suggestion inbox is busy. Please try again in an hour.'
        : 'Too many submissions in a short time. Wait a minute and try again.';
    } else {
      status.textContent = 'Suggestions are temporarily unavailable. I couldn’t confirm your suggestion.';
    }
  } catch {
    status.textContent = 'I couldn’t confirm your suggestion. Check your connection and try again.';
  }
  button.disabled = false;
  button.focus();
});
window.addEventListener('pageshow', () => {
  button.disabled = false;
  status.textContent = '';
});
