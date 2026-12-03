for (const shelf of document.querySelectorAll('[data-example-shelf]')) {
  const track = shelf.querySelector('.example-shelf-items');
  const controls = shelf.querySelector('.example-shelf-arrows');
  const previous = controls.querySelector('[data-shelf-move="-1"]');
  const next = controls.querySelector('[data-shelf-move="1"]');

  function update() {
    const limit = track.scrollWidth - track.clientWidth;
    controls.hidden = limit <= 1;
    previous.setAttribute('aria-disabled', String(track.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(track.scrollLeft >= limit - 1));
  }

  function move(direction, oneCard = false) {
    const first = track.querySelector('.example-card:not([hidden])');
    if (!first) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap);
    const stride = first.getBoundingClientRect().width + gap;
    const cards = oneCard ? 1 : Math.max(1, Math.floor((track.clientWidth + gap) / stride));
    const position = Math.round(track.scrollLeft / stride);
    track.scrollTo({ left: (position + direction * cards) * stride });
  }

  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') !== 'true') move(Number(button.dataset.shelfMove));
    });
  }
  track.addEventListener('keydown', event => {
    if (event.target !== track || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') move(event.key === 'ArrowLeft' ? -1 : 1, true);
    else if (event.key === 'Home' || event.key === 'End') track.scrollTo({ left: event.key === 'Home' ? 0 : track.scrollWidth });
    else return;
    event.preventDefault();
  });
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
}
