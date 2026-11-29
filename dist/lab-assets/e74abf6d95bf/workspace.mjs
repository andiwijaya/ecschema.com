import { normalizeQuery } from './search-query.mjs';

function dockTabs(dock, change) {
  const buttons = [...dock.querySelectorAll('[role=tab]')];
  let selected = buttons[0];
  function select(button, moveFocus = false) {
    selected = button;
    for (const tab of buttons) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
    if (moveFocus) selected.focus();
    change?.(selected.id);
  }
  for (const button of buttons) {
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      const current = buttons.indexOf(button);
      const offsets = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: buttons.length - 1 };
      if (!Object.hasOwn(offsets, event.key)) return;
      event.preventDefault();
      select(buttons[(offsets[event.key] + buttons.length) % buttons.length], true);
    });
  }
  return {
    select(id) { select(document.getElementById(id)); },
    current: () => selected.id
  };
}

function filterItems(input, items, empty, category, afterFilter) {
  const terms = [...items].map(item => [item, normalizeQuery(item.dataset.exampleCard
    ? `${item.dataset.exampleCard} ${item.querySelector('h3').textContent} ${item.querySelector('p').textContent}`
    : `${item.dataset.tool} ${item.textContent}`)]);
  function filter() {
    const query = normalizeQuery(input.value).split(' ').filter(Boolean);
    let count = 0;
    for (const [item, text] of terms) {
      const matchingCategory = !category || category.value === 'all' || category.value === item.dataset.exampleFamily;
      item.hidden = !matchingCategory || !query.every(word => text.includes(word));
      if (!item.hidden) count++;
    }
    empty.hidden = count > 0;
    afterFilter?.();
  }
  input.addEventListener('input', filter);
  category?.addEventListener('change', filter);
  return filter;
}

export function initializeWorkspace(workspace, { onMeter, preferScope }) {
  const compact = matchMedia('(max-width: 900px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggles = new Map([...workspace.querySelectorAll('[data-workspace-toggle]')].map(button => [
    button.dataset.workspaceToggle, { button, panel: document.getElementById(button.getAttribute('aria-controls')) }
  ]));
  const left = workspace.querySelector('.workspace-left');
  const ribbon = workspace.querySelector('.workspace-ribbon');
  const area = workspace.querySelector('.workspace-area');
  const canvas = workspace.querySelector('.canvas-panel');
  const scope = workspace.querySelector('#workspace-scope');
  const fullscreen = workspace.querySelector('[data-workspace-fullscreen]');
  const [enterLabel, exitLabel] = fullscreen.querySelectorAll('[data-fullscreen-label]');
  const guide = workspace.querySelector('[data-workspace-guide]');
  const notes = workspace.querySelector('#workspace-lesson-notes');
  let desktop = new Set(['controls', 'parts', 'inspector']);
  let overlay = null;
  let practiceOrigin = null;
  let saved = null;
  let nativeActive = false;

  const instruments = dockTabs(toggles.get('instruments').panel, id => {
    if (id === 'multimeter-tab' && openPanels().has('instruments')) onMeter();
  });
  const practicePanel = toggles.get('practice').panel;
  const practice = dockTabs(practicePanel);
  const partsQuery = workspace.querySelector('#parts-query');
  filterItems(partsQuery, workspace.querySelectorAll('#workspace-parts [data-tool]'), workspace.querySelector('#parts-empty'));
  const exampleTrack = workspace.querySelector('#examples-items');
  filterItems(workspace.querySelector('#example-query'), exampleTrack.children, workspace.querySelector('#examples-empty'), workspace.querySelector('#example-family'), () => {
    exampleTrack.scrollTo({ left: 0, behavior: 'instant' });
    exampleTrack.dispatchEvent(new Event('scroll'));
  });

  function openPanels() {
    return compact.matches || saved ? new Set(overlay ? [overlay] : []) : desktop;
  }

  function render() {
    const open = openPanels();
    for (const [key, { button, panel }] of toggles) {
      const visible = key === 'practice' ? practiceOrigin !== null : open.has(key);
      if (!visible && panel.contains(document.activeElement)) button.focus({ preventScroll: true });
      panel.hidden = !visible;
      button.setAttribute('aria-expanded', String(visible));
    }
    left.hidden = !open.has('controls') && !open.has('parts');
    workspace.toggleAttribute('data-fullscreen', Boolean(saved));
    fullscreen.setAttribute('aria-pressed', String(Boolean(saved)));
    enterLabel.hidden = Boolean(saved);
    exitLabel.hidden = !saved;
  }

  function show(key) {
    if (compact.matches || saved) overlay = key;
    else {
      if (key === 'inspector') desktop.delete('instruments');
      if (key === 'instruments') desktop.delete('inspector');
      desktop.add(key);
    }
    render();
    if (key === 'instruments' && instruments.current() === 'multimeter-tab') onMeter();
  }

  function close(key) {
    if (compact.matches || saved) {
      if (overlay === key) overlay = null;
    } else desktop.delete(key);
    render();
  }

  function openPractice(behavior) {
    if (practiceOrigin === null) practiceOrigin = saved ? area.scrollTop : window.scrollY;
    overlay = null;
    render();
    const top = practicePanel.getBoundingClientRect().top;
    if (saved) area.scrollTo({ top: area.scrollTop + top - area.getBoundingClientRect().top, behavior });
    else window.scrollTo({ top: window.scrollY + top - ribbon.offsetHeight, behavior });
  }

  function closePractice(restoreScroll = true) {
    if (practiceOrigin === null) return;
    const top = practiceOrigin;
    practiceOrigin = null;
    render();
    if (restoreScroll) (saved ? area : window).scrollTo({ top, behavior: scrollBehavior() });
  }

  function revealCanvas() {
    if (compact.matches && !saved) canvas.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function showInstruments() {
    show('instruments');
    document.getElementById(instruments.current()).focus({ preventScroll: true });
  }

  const scrollBehavior = () => reducedMotion.matches ? 'instant' : 'smooth';
  for (const [key, { button }] of toggles) button.addEventListener('click', () => {
    if (key === 'practice') {
      if (practiceOrigin !== null) closePractice();
      else {
        openPractice(scrollBehavior());
        document.getElementById(practice.current()).focus({ preventScroll: true });
      }
      return;
    }
    closePractice();
    if (openPanels().has(key)) close(key);
    else if (key === 'instruments') showInstruments();
    else show(key);
  });
  compact.addEventListener('change', () => {
    if (!saved) overlay = null;
    render();
  });
  fullscreen.addEventListener('click', () => {
    if (saved) {
      leaveFullscreen();
      return;
    }
    saved = { overlay, scroll: window.scrollY, practiceOrigin };
    overlay = null;
    practiceOrigin = null;
    render();
    if (document.fullscreenEnabled && workspace.requestFullscreen) workspace.requestFullscreen().catch(() => {});
  });

  function leaveFullscreen() {
    if (!saved) return;
    const { overlay: previous, scroll, practiceOrigin: previousPractice } = saved;
    overlay = previous;
    practiceOrigin = previousPractice;
    saved = null;
    render();
    if (document.fullscreenElement === workspace) document.exitFullscreen().catch(() => {});
    window.scrollTo({ top: scroll, behavior: 'instant' });
    fullscreen.focus({ preventScroll: true });
  }

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === workspace) {
      nativeActive = true;
      if (!saved) document.exitFullscreen().catch(() => {});
    } else if (nativeActive) {
      nativeActive = false;
      leaveFullscreen();
    }
  });

  workspace.addEventListener('click', event => {
    const closeButton = event.target.closest('[data-workspace-close]');
    if (closeButton?.dataset.workspaceClose === 'practice') closePractice();
    else if (closeButton) close(closeButton.dataset.workspaceClose);
    if (event.target.closest('[data-workspace-view-scope]')) {
      if (compact.matches || saved) close('instruments');
      scope.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
      scope.querySelector('#scope-heading').focus({ preventScroll: true });
    }
    const expand = event.target.closest('[data-workspace-expand-scope]');
    if (expand) expand.setAttribute('aria-pressed', String(scope.toggleAttribute('data-expanded')));
    if (!compact.matches && !saved) return;
    if (event.target.closest('#workspace-parts button[data-tool]')) { close('parts'); revealCanvas(); }
    if (event.target.closest('#workspace-instruments button[data-tool], #workspace-instruments [data-action=meter-place-pair]')) { close('instruments'); revealCanvas(); }
  });
  workspace.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest('dialog')) return;
    if (overlay) close(overlay);
    else if (practiceOrigin !== null) closePractice();
    else if (saved) leaveFullscreen();
    else return;
    event.preventDefault();
  });

  function revealLink() {
    const id = location.hash.slice(1);
    if (id !== 'examples' && !/^meter-practice(?:-[a-z]+)?$/.test(id)) return;
    const target = document.getElementById(id);
    if (!target) return;
    practice.select(id === 'examples' ? 'circuit-examples-tab' : 'meter-exercises-tab');
    openPractice('instant');
    // Align native fragment scrolling with the start of the catalog.
    const offset = target.getBoundingClientRect().top - practicePanel.getBoundingClientRect().top;
    target.style.scrollMarginBlockStart = `${offset + (saved ? 0 : ribbon.offsetHeight)}px`;
    const row = target.closest('.example-shelf-items');
    if (row) row.scrollBy({ left: target.getBoundingClientRect().left - row.getBoundingClientRect().left, behavior: 'instant' });
  }
  window.addEventListener('hashchange', revealLink);
  workspace.addEventListener('click', event => {
    if (event.target.closest('a[href="#meter-practice"]') && location.hash === '#meter-practice') revealLink();
  });
  guide.addEventListener('click', () => {
    notes.hidden = !notes.hidden;
    guide.setAttribute('aria-expanded', String(!notes.hidden));
  });
  render();
  if (preferScope) instruments.select('oscilloscope-tab');
  revealLink();

  return {
    build() {
      closePractice(false);
      partsQuery.value = '';
      partsQuery.dispatchEvent(new Event('input'));
      show('parts');
      workspace.querySelector('#workspace-parts [data-tool=battery]').focus({ preventScroll: true });
    },
    measure() { instruments.select('multimeter-tab'); showInstruments(); },
    revealCanvas,
    inspect() {
      if (compact.matches) show('inspector');
    },
    loaded(preferScope) {
      closePractice(false);
      instruments.select(preferScope ? 'oscilloscope-tab' : 'multimeter-tab');
      if (!saved) workspace.scrollIntoView({ block: 'start' });
    },
    setInstructions(text) {
      if (notes.textContent === text) return;
      notes.textContent = text;
      notes.hidden = true;
      guide.hidden = !text;
      guide.setAttribute('aria-expanded', 'false');
    }
  };
}
