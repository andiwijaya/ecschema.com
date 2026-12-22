const dialog = document.querySelector('#share-dialog');
if (dialog) {
  const urlInput = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  const copyButton = dialog.querySelector('[data-copy]');
  const nativeButton = dialog.querySelector('[data-native]');
  const preview = dialog.querySelector('#share-preview');
  const whatsapp = dialog.querySelector('[data-whatsapp]');
  let title, solarArticle;
  const shared = method => {
    if (solarArticle) document.dispatchEvent(new CustomEvent('ecschema-solar-share', { detail: method }));
  };
  for (const trigger of document.querySelectorAll('[data-share]')) {
    trigger.addEventListener('click', () => {
      const url = new URL(trigger.dataset.share || location.pathname, location.origin);
      urlInput.value = url.href;
      title = trigger.dataset.title || document.title;
      const { shareImage, shareDescription } = trigger.dataset;
      if (preview) {
        preview.hidden = whatsapp.hidden = !shareImage;
        copyButton.classList.toggle('prominent', !shareImage);
        if (shareImage) {
          // Load only the selected circuit, never all the images in the catalog.
          const image = preview.querySelector('img');
          image.removeAttribute('src');
          image.src = shareImage;
          preview.querySelector('strong').textContent = title;
          preview.querySelector('span').textContent = shareDescription;
          whatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(url.href);
        }
      }
      solarArticle = trigger.dataset.shareSolar !== undefined;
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
      shared('copy_link');
    } catch {
      urlInput.focus();
      urlInput.select();
      status.textContent = copyButton.dataset.fallback;
    }
  });
  nativeButton.addEventListener('click', async () => {
    try {
      await navigator.share({ title, url: urlInput.value });
      shared('native_share');
    }
    catch (error) { if (error.name !== 'AbortError') status.textContent = copyButton.dataset.fallback; }
  });
}
