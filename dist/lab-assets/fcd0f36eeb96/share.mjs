const dialog = document.querySelector('#share-dialog');
if (dialog) {
  const urlInput = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  const copyButton = dialog.querySelector('[data-copy]');
  const nativeButton = dialog.querySelector('[data-native]');
  let title;
  for (const trigger of document.querySelectorAll('[data-share]')) {
    trigger.addEventListener('click', () => {
      const url = new URL(trigger.dataset.share || location.pathname, location.origin);
      urlInput.value = url.href;
      title = trigger.dataset.title || document.title;
      status.textContent = '';
      nativeButton.hidden = typeof navigator.share !== 'function';
      dialog.showModal();
      urlInput.select();
    });
  }
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(urlInput.value);
      status.textContent = copyButton.dataset.success;
    } catch {
      urlInput.focus();
      urlInput.select();
      status.textContent = copyButton.dataset.fallback;
    }
  });
  nativeButton.addEventListener('click', async () => {
    try { await navigator.share({ title, url: urlInput.value }); }
    catch (error) { if (error.name !== 'AbortError') status.textContent = copyButton.dataset.fallback; }
  });
}
