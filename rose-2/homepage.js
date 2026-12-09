// Suggested questions use the same real agent as the visitor's typed messages.
for (const button of document.querySelectorAll('[data-rose-question]')) {
  button.addEventListener('click', () => {
    const root = document.getElementById('rose2-widget');
    const chat = root?.querySelector('.r2-chat');
    const input = root?.querySelector('.wr-input');
    const send = root?.querySelector('.wr-send');
    if (!chat || !input || !send) return;
    chat.click();
    input.value = button.dataset.roseQuestion;
    send.click();
    root.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
  });
}
