export function initializeWorkspace(workspace) {
  const compact = matchMedia('(max-width: 900px)');
  const toggles = Array.from(workspace.querySelectorAll('[data-workspace-toggle]'), button => ({
    id: button.dataset.workspaceToggle,
    button,
    panel: document.getElementById(button.getAttribute('aria-controls'))
  }));
  const left = workspace.querySelector('.workspace-left');
  const focus = workspace.querySelector('[data-workspace-focus]');
  const defaultPanels = toggles.map(({ id }) => id);
  let desktopPanels = new Set(defaultPanels);
  let restorePanels = defaultPanels;
  let mobilePanel = null;

  function render() {
    const open = compact.matches ? new Set(mobilePanel ? [mobilePanel] : []) : desktopPanels;
    for (const { id, button, panel } of toggles) {
      const visible = open.has(id);
      if (!visible && panel.contains(document.activeElement)) button.focus({ preventScroll: true });
      panel.hidden = !visible;
      button.setAttribute('aria-expanded', String(visible));
    }
    left.hidden = !open.has('controls') && !open.has('parts');
    focus.setAttribute('aria-pressed', String(!compact.matches && !desktopPanels.size));
  }

  for (const { id, button } of toggles) {
    button.addEventListener('click', () => {
      if (compact.matches) mobilePanel = mobilePanel === id ? null : id;
      else if (desktopPanels.has(id)) desktopPanels.delete(id);
      else desktopPanels.add(id);
      render();
    });
  }
  focus.addEventListener('click', () => {
    if (desktopPanels.size) {
      restorePanels = [...desktopPanels];
      desktopPanels.clear();
    } else desktopPanels = new Set(restorePanels);
    render();
  });
  compact.addEventListener('change', () => {
    mobilePanel = null;
    render();
  });
  workspace.addEventListener('click', event => {
    if (!compact.matches) return;
    if (event.target.closest('#workspace-parts button[data-tool], #workspace-controls [data-action="new"]')) {
      mobilePanel = null;
      render();
    }
  });
  workspace.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !compact.matches || !mobilePanel) return;
    event.preventDefault();
    mobilePanel = null;
    render();
  });
  render();

  return {
    inspect() {
      if (!compact.matches) return;
      mobilePanel = 'inspector';
      render();
    }
  };
}
