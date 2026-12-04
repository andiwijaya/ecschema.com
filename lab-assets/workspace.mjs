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

function desktopScopeLayout(workspace, layout, canvas) {
  const $ = selector => workspace.querySelector(selector);
  const view = $('#desktop-scope-view');
  const controls = $('#desktop-scope-controls');
  const scopeDeck = $('#deck-scope');
  const deckHome = scopeDeck.parentElement;
  const switcher = $('.scope-view-switch');
  const tabs = [...switcher.querySelectorAll('[data-scope-view]')];
  const divider = $('[data-scope-divider]');
  const settings = $('#scope-settings-content');
  const cursors = settings.querySelector('.scope-cursors');
  const focusCursors = $('#scope-focus-cursors');
  const details = $('#desktop-scope-details');
  const detailsToggle = $('[data-scope-details-toggle]');
  const meterAdjust = $('[data-scope-adjust-meter]');
  const meter = $('#meter-panel');
  const placements = [
    [scopeDeck, view, deckHome],
    [settings, $('#desktop-scope-settings'), $('#mobile-scope-settings')],
    [$('#app-scope-tools'), $('#desktop-scope-probes'), $('#mobile-scope-probes')],
    [$('#scope-details-content'), details, $('#mobile-scope-details')]
  ];
  const move = (node, parent) => { if (node.parentElement !== parent) parent.append(node); };
  const minimumSchematic = 290;
  const minimumScope = 213;
  const dividerHeight = 8;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let active = false;
  let focus = false;
  let meterOpen = false;
  let graphTab = true;
  let showDetails = false;
  let showMeterSettings = false;
  let ratio = 0.55;

  function render() {
    const height = layout.clientHeight;
    const short = height < minimumSchematic + minimumScope + dividerHeight;
    const showGraph = active && (focus || !short || graphTab);
    const showSchematic = !active || (!focus && (!short || !graphTab));
    const split = active && !short && !focus;
    const limit = Math.max(minimumSchematic, height - minimumScope - dividerHeight);
    const schematicHeight = clamp(Math.round(height * ratio), minimumSchematic, limit);
    const activeElement = document.activeElement;
    const hadScopeFocus = scopeDeck.contains(activeElement) || controls.contains(activeElement) || activeElement === divider;

    workspace.dataset.scopeLayout = !active ? '' : focus ? 'focus' : short ? 'tabs' : 'split';
    for (const [node, desktop, mobile] of placements) move(node, active ? desktop : mobile);
    move(cursors, active && focus ? focusCursors : settings);
    focusCursors.hidden = !active || !focus;
    canvas.hidden = !showSchematic;
    view.hidden = !showGraph;
    switcher.hidden = !active || !short || focus;
    divider.hidden = !split;
    controls.hidden = !active;
    layout.style.setProperty('--schematic-height', `${schematicHeight}px`);
    divider.setAttribute('aria-valuemin', String(minimumSchematic));
    divider.setAttribute('aria-valuemax', String(limit));
    divider.setAttribute('aria-valuenow', String(schematicHeight));
    for (const tab of tabs) tab.setAttribute('aria-pressed', String((tab.dataset.scopeView === 'graph') === graphTab));

    details.hidden = !showDetails;
    controls.toggleAttribute('data-show-details', showDetails);
    detailsToggle.setAttribute('aria-expanded', String(showDetails));
    const compactMeter = active && (short || focus) && meterOpen;
    meterAdjust.hidden = !compactMeter;
    meter.hidden = compactMeter && !showMeterSettings;
    meterAdjust.setAttribute('aria-expanded', String(compactMeter && showMeterSettings));

    if (active && hadScopeFocus && (document.activeElement !== activeElement || !activeElement.getClientRects().length)) {
      const fallback = switcher.hidden ? $('[data-workspace-expand-scope]') : tabs[Number(graphTab)];
      const target = activeElement.getClientRects().length ? activeElement : fallback;
      target.focus({ preventScroll: true });
    }
  }

  function resize(value) {
    const height = layout.clientHeight;
    ratio = clamp(value, minimumSchematic, height - minimumScope - dividerHeight) / height;
    render();
  }

  let drag = null;
  divider.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, y: event.clientY, height: Number(divider.getAttribute('aria-valuenow')) };
    divider.setPointerCapture(event.pointerId);
  });
  divider.addEventListener('pointermove', event => {
    if (event.pointerId === drag?.id) resize(drag.height + event.clientY - drag.y);
  });
  divider.addEventListener('lostpointercapture', () => { drag = null; });
  divider.addEventListener('keydown', event => {
    const current = Number(divider.getAttribute('aria-valuenow'));
    const sizes = { ArrowUp: current - 16, ArrowDown: current + 16, Home: minimumSchematic, End: layout.clientHeight };
    if (!Object.hasOwn(sizes, event.key)) return;
    event.preventDefault();
    resize(sizes[event.key]);
  });
  for (const tab of tabs) tab.addEventListener('click', () => { graphTab = tab.dataset.scopeView === 'graph'; render(); });
  detailsToggle.addEventListener('click', () => { showDetails = !showDetails; render(); });
  meterAdjust.addEventListener('click', () => { showMeterSettings = !showMeterSettings; render(); });
  new ResizeObserver(() => { if (active) render(); }).observe(layout);

  return {
    update(open, expanded, measure) {
      if (!active && open) graphTab = true;
      if (!open) showDetails = showMeterSettings = false;
      active = open;
      focus = expanded;
      meterOpen = measure;
      render();
    },
    exposeSchematic() { graphTab = false; },
    get schematicHidden() { return canvas.hidden; }
  };
}

export function initializeWorkspace(workspace, { onMeter, onScope, onFiles, preferScope }) {
  const compact = matchMedia('(max-width: 900px)');
  const canvas = workspace.querySelector('.canvas-panel');
  const toggles = new Map([...workspace.querySelectorAll('[data-workspace-toggle]')].map(button => [
    button.dataset.workspaceToggle, { button, panel: document.getElementById(button.getAttribute('aria-controls')) }
  ]));
  const left = workspace.querySelector('.workspace-left');
  const fullscreen = workspace.querySelector('[data-workspace-fullscreen]');
  const [enterLabel, exitLabel] = fullscreen.querySelectorAll('[data-fullscreen-label]');
  const guide = workspace.querySelector('[data-workspace-guide]');
  const notes = workspace.querySelector('#workspace-lesson-notes');
  const files = document.getElementById('open-dialog');
  const fileTabs = dockTabs(toggles.get('practice').panel);
  const right = workspace.querySelector('.workspace-right');
  const rightTabs = [...right.querySelectorAll('[data-right-tab]')];
  const rightBar = right.querySelector('.app-right-tabs');
  const rightClose = right.querySelector('[data-right-close]');
  const foldedMeter = right.querySelector('.workspace-meter-fold');
  const adjustMeter = right.querySelector('[data-meter-adjust]');
  const phoneMeasure = workspace.querySelector('.app-bottom [data-app-panel=measure]');
  const reading = workspace.querySelector('#meter-summary');
  const canvasReading = workspace.querySelector('#meter-canvas-reading');
  const panelReading = right.querySelector('#meter-panel-reading');
  const deck = workspace.querySelector('.app-deck-body');
  const deckButtons = [...workspace.querySelectorAll('[data-workspace-deck]')];
  const scope = workspace.querySelector('#workspace-scope');
  const scopeOpenButton = workspace.querySelector('[data-scope-open]');
  const scopeLayout = desktopScopeLayout(workspace, workspace.querySelector('.lab-layout'), canvas);
  const partsQuery = workspace.querySelector('#parts-query');
  const menus = [...workspace.querySelectorAll('.app-menu')];
  const desktop = new Set(['parts']);
  let overlay = null;
  let sidePanel = null;
  let meterFolded = false;
  let sideOrigin = null;
  let output = preferScope && !compact.matches ? 'scope' : null;
  let expanded = false;
  let nativeFullscreen = false;
  let focusMode = false;
  let lastMenu = null;
  let deckOrigin = null;

  filterItems(partsQuery, workspace.querySelectorAll('#workspace-parts [data-tool]'), workspace.querySelector('#parts-empty'));
  const exampleTrack = document.getElementById('examples-items');
  filterItems(document.getElementById('example-query'), exampleTrack.children,
    document.getElementById('examples-empty'), document.getElementById('example-family'),
    () => exampleTrack.dispatchEvent(new Event('scroll')));

  function render() {
    const visible = compact.matches ? new Set(overlay ? [overlay] : []) : desktop;
    const folded = compact.matches && sidePanel === 'instruments' && meterFolded;
    const meterOpen = sidePanel === 'instruments' && !folded;
    const shownOutput = compact.matches && sidePanel ? null : output;
    const desktopScope = !compact.matches && shownOutput === 'scope';
    for (const [key, { button, panel }] of toggles) {
      if (key === 'practice') {
        panel.hidden = false;
        button.setAttribute('aria-expanded', String(files.open));
        continue;
      }
      const show = key === 'instruments' ? meterOpen : key === 'inspector' ? sidePanel === key : visible.has(key);
      if (!show && panel.contains(document.activeElement) && !['inspector', 'instruments'].includes(key)) {
        const origin = button.getClientRects().length ? button : canvas.querySelector('svg');
        origin?.focus({ preventScroll: true });
      }
      panel.hidden = !show;
      button.setAttribute('aria-expanded', String(show));
    }
    left.hidden = !['controls', 'parts', 'explorer'].some(key => visible.has(key));
    for (const tab of left.querySelectorAll('[data-app-tab]')) tab.setAttribute('aria-pressed', String(visible.has(tab.dataset.appTab)));
    right.hidden = !sidePanel && !desktopScope;
    rightBar.hidden = folded;
    rightClose.hidden = !sidePanel;
    foldedMeter.hidden = !folded;
    const destination = meterOpen ? panelReading : canvasReading;
    if (reading.parentElement !== destination) destination.append(reading);
    phoneMeasure.setAttribute('aria-expanded', String(meterOpen));
    phoneMeasure.toggleAttribute('data-active', sidePanel === 'instruments');
    adjustMeter.setAttribute('aria-expanded', String(meterOpen));
    for (const tab of rightTabs) tab.setAttribute('aria-pressed', String(sidePanel === tab.dataset.rightTab));
    workspace.dataset.sheet = overlay ?? '';
    deck.hidden = !shownOutput || desktopScope;
    workspace.toggleAttribute('data-deck-open', Boolean(shownOutput));
    workspace.dataset.deck = shownOutput ?? '';
    workspace.toggleAttribute('data-deck-expanded', expanded && shownOutput === 'scope' && !desktopScope);
    scope.toggleAttribute('data-expanded', expanded && shownOutput === 'scope' && !desktopScope);
    for (const button of deckButtons) {
      const active = shownOutput === button.dataset.workspaceDeck;
      button.setAttribute('aria-expanded', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    }
    scopeOpenButton.setAttribute('aria-expanded', String(desktopScope));
    scope.querySelector('[data-workspace-expand-scope]').setAttribute('aria-pressed', String(expanded && shownOutput === 'scope'));
    scopeLayout.update(desktopScope, expanded, meterOpen);
    workspace.toggleAttribute('data-fullscreen', focusMode);
    fullscreen.setAttribute('aria-pressed', String(focusMode));
    enterLabel.hidden = focusMode;
    exitLabel.hidden = !focusMode;
  }

  function revealCanvas() {
    canvas.querySelector('svg').focus({ preventScroll: true });
  }

  function showSide(key, { toggle = false, origin = null, focus = false } = {}) {
    const previous = sidePanel;
    const next = toggle && previous === key && !meterFolded ? null : key;
    if (origin && !right.contains(origin) && next) sideOrigin = origin;
    if (compact.matches && next) {
      overlay = null;
      if (output) setDeck(null);
    }
    const restoreFocus = !next && right.contains(document.activeElement);
    sidePanel = next;
    meterFolded = false;
    if (next === 'instruments') onMeter();
    render();
    if (restoreFocus) {
      const fallback = previous === 'inspector'
        ? toggles.get('inspector').button : compact.matches ? phoneMeasure : toggles.get('instruments').button;
      const target = sideOrigin?.getClientRects().length ? sideOrigin : fallback;
      target.focus({ preventScroll: true });
    } else if (next && focus) {
      rightTabs.find(tab => tab.dataset.rightTab === next).focus({ preventScroll: true });
    }
    if (!next) sideOrigin = null;
  }

  function show(key, toggle = false) {
    if (compact.matches) {
      if (sidePanel) showSide(null);
      overlay = toggle && overlay === key ? null : key;
    }
    else if (toggle && desktop.has(key)) desktop.delete(key);
    else {
      if (key === 'parts') desktop.delete('explorer');
      if (key === 'explorer') desktop.delete('parts');
      desktop.add(key);
    }
    render();
  }

  function close(key) {
    if (overlay === key) overlay = null;
    desktop.delete(key);
    render();
  }

  function setDeck(next, toggle = false, origin = null) {
    const previous = output;
    const closing = !next || (toggle && previous === next);
    const activeView = previous && document.getElementById('deck-' + previous);
    const restore = closing && (activeView?.contains(document.activeElement)
      || document.activeElement.closest('[data-deck-close], #desktop-scope-controls, [data-scope-divider], .scope-view-switch'));
    output = closing ? null : next;
    if (origin && !closing) deckOrigin = origin;
    if (previous !== output) expanded = false;
    if (compact.matches && output) {
      overlay = null;
      if (sidePanel) showSide(null);
    }
    if (output === 'scope') onScope();
    render();
    if (restore) {
      const target = deckOrigin?.getClientRects().length ? deckOrigin
        : deckButtons.find(button => button.dataset.workspaceDeck === previous && button.getClientRects().length);
      if (target) target.focus({ preventScroll: true });
      else revealCanvas();
    }
    if (closing) deckOrigin = null;
  }

  function showFiles(tab = 'saved-circuits-tab', moveFocus = true) {
    onFiles();
    fileTabs.select(tab);
    if (!files.open) files.showModal();
    if (moveFocus) files.querySelector('#' + tab).focus();
    render();
  }

  function toggleFullscreen() {
    if (focusMode) {
      focusMode = false;
      if (document.fullscreenElement === workspace) document.exitFullscreen().catch(() => {});
    } else {
      focusMode = true;
      if (document.fullscreenEnabled && workspace.requestFullscreen) workspace.requestFullscreen().catch(() => {});
    }
    render();
  }

  function closeMenus(except = null) {
    for (const menu of menus) if (menu !== except) menu.open = false;
  }

  function prepareMenu(menu) {
    for (const button of menu.querySelectorAll('[data-app-command]')) {
      const target = document.querySelector(`[data-action="${button.dataset.appCommand}"]`);
      button.disabled = !target || target.disabled || (target.hidden && button.dataset.appCommand === 'step');
      if (target && ['start', 'stop', 'reset'].includes(button.dataset.appCommand)) button.textContent = target.textContent;
    }
  }

  for (const menu of menus) menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    lastMenu = menu;
    closeMenus(menu);
    prepareMenu(menu);
  });

  for (const [key, { button }] of toggles) button.addEventListener('click', () => {
    if (key === 'practice') showFiles('circuit-examples-tab');
    else if (key === 'instruments' || key === 'inspector') showSide(key, { toggle: true, origin: button, focus: true });
    else show(key, true);
  });
  for (const button of left.querySelectorAll('[data-app-tab]')) button.addEventListener('click', () => show(button.dataset.appTab));
  for (const button of deckButtons) button.addEventListener('click', () => setDeck(button.dataset.workspaceDeck, true, button));
  scopeOpenButton.addEventListener('click', () => setDeck('scope', true, scopeOpenButton));
  for (const button of rightTabs) button.addEventListener('click', () => showSide(button.dataset.rightTab));
  rightClose.addEventListener('click', () => showSide(null));
  adjustMeter.addEventListener('click', () => showSide('instruments', { focus: true }));

  document.addEventListener('click', event => {
    const source = event.target;
    const ownMenu = source.closest('.app-menu');
    if (!ownMenu) closeMenus();
    if (ownMenu && source.closest('.app-flyout a, .site-search-trigger, [data-analytics-preferences]')) closeMenus();
    const command = source.closest('[data-app-command]');
    if (command) {
      const target = document.querySelector(`[data-action="${command.dataset.appCommand}"]`);
      if (files.contains(command)) files.close();
      closeMenus();
      target?.click();
      return;
    }
    const opener = source.closest('[data-app-panel]');
    if (!opener) return;
    const panel = opener.dataset.appPanel;
    if (['new', 'files', 'examples', 'exercises'].includes(panel)) {
      showFiles(({ examples: 'circuit-examples-tab', exercises: 'meter-exercises-tab' })[panel], panel !== 'new');
      if (panel === 'new') files.querySelector('[data-app-command=try-ohms]').focus();
    } else if (panel === 'shortcuts') document.getElementById('shortcut-dialog').showModal();
    else if (panel === 'fullscreen') toggleFullscreen();
    else if (panel === 'instructions') guide.click();
    else if (panel === 'measure' || panel === 'inspector') {
      showSide(panel === 'measure' ? 'instruments' : panel, { toggle: true, origin: opener, focus: true });
    }
    else if (['scope', 'output', 'sketch', 'diagnostics'].includes(panel)) setDeck(panel, false, opener);
    else if (toggles.has(panel)) {
      show(panel, true);
      if (panel === 'parts' && !toggles.get(panel).panel.hidden) partsQuery.focus({ preventScroll: true });
    }
    closeMenus();
  });

  files.addEventListener('close', render);
  files.addEventListener('click', event => {
    if (event.target.closest('[data-workspace-close=practice]')) files.close();
  });
  compact.addEventListener('change', () => {
    overlay = null;
    meterFolded = false;
    render();
  });
  fullscreen.addEventListener('click', toggleFullscreen);

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === workspace) nativeFullscreen = true;
    else if (nativeFullscreen) {
      nativeFullscreen = false;
      focusMode = false;
      render();
      fullscreen.focus({ preventScroll: true });
    }
  });

  workspace.addEventListener('click', event => {
    const source = event.target;
    const closeButton = source.closest('[data-workspace-close]');
    if (closeButton) close(closeButton.dataset.workspaceClose);
    if (source.closest('[data-deck-close]')) setDeck(null);
    if (source.closest('[data-workspace-view-scope]')) {
      setDeck('scope');
      scope.querySelector('#scope-heading').focus({ preventScroll: true });
    }
    if (source.closest('[data-workspace-expand-scope]')) {
      const leavingFocus = expanded;
      expanded = !expanded;
      if (leavingFocus && !compact.matches) scopeLayout.exposeSchematic();
      deck.scrollTop = 0;
      render();
      if (leavingFocus && !compact.matches && !scope.querySelector('#scope-heading').getClientRects().length) revealCanvas();
    }
    if (!compact.matches) return;
    if (source.closest('#workspace-parts button[data-tool]')) { close('parts'); revealCanvas(); }
    if (source.closest('#workspace-instruments button[data-tool], #workspace-instruments [data-action=meter-place-pair]')) {
      meterFolded = true;
      render();
      if (!canvas.contains(document.activeElement)) revealCanvas();
    }
    if (source.closest('.app-deck-body button[data-tool], .app-deck-body [data-action=meter-place-pair]')) {
      setDeck(null);
      revealCanvas();
    }
  });

  workspace.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (lastMenu?.open) {
      lastMenu.open = false;
      lastMenu.querySelector('summary').focus();
    } else if (overlay) close(overlay);
    else if (/^(meter|scope)-/.test(canvas.querySelector('svg').dataset.tool)) workspace.querySelector('[data-action=cancel-tool]').click();
    else if (expanded) { expanded = false; render(); }
    else if (output) setDeck(null);
    else if (sidePanel) showSide(null);
    else if (focusMode) toggleFullscreen();
    else return;
    event.preventDefault();
  });

  function revealLink() {
    const id = location.hash.slice(1);
    if (id === 'workspace-results') setDeck('output');
    if (id !== 'examples' && !/^meter-practice(?:-[a-z]+)?$/.test(id)) return;
    const target = document.getElementById(id);
    if (!target) return;
    showFiles(id === 'examples' ? 'circuit-examples-tab' : 'meter-exercises-tab');
    if (id.startsWith('meter-practice-')) target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
  if (location.hash) queueMicrotask(revealLink);

  return {
    openFiles: showFiles,
    openDeck: setDeck,
    closeDeck() { setDeck(null); },
    closeProperties() { if (sidePanel === 'inspector') showSide(null); },
    build() {
      partsQuery.value = '';
      partsQuery.dispatchEvent(new Event('input'));
      show('parts');
      partsQuery.focus({ preventScroll: true });
    },
    measure() { showSide('instruments', { origin: document.activeElement, focus: true }); },
    revealCanvas,
    prepareProbe() {
      if (compact.matches || output !== 'scope' || !scopeLayout.schematicHidden) return;
      expanded = false;
      scopeLayout.exposeSchematic();
      render();
      revealCanvas();
    },
    inspect() { if (!(compact.matches && sidePanel === 'instruments' && meterFolded)) showSide('inspector'); },
    loaded(openScope) {
      if (files.open) files.close();
      overlay = null;
      sidePanel = null;
      meterFolded = false;
      sideOrigin = null;
      output = openScope && !compact.matches ? 'scope' : null;
      expanded = false;
      render();
      revealCanvas();
    },
    setInstructions(text) {
      if (notes.textContent === text) return;
      notes.textContent = text;
      notes.hidden = true;
      guide.hidden = !text;
      workspace.querySelector('[data-app-panel=instructions]').hidden = !text;
      guide.setAttribute('aria-expanded', 'false');
    }
  };
}
