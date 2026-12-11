(() => {
  'use strict';
  const form = document.querySelector('[data-contact-form]');
  const feedback = document.querySelector('[data-contact-feedback]');
  if (!form || !feedback) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    feedback.textContent = 'Preview only: your message was not sent or stored.';
    form.dataset.submitState = 'preview-only';
  });
  form.addEventListener('reset', () => {
    feedback.textContent = '';
    delete form.dataset.submitState;
  });
})();
