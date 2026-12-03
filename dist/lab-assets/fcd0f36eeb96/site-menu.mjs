const toggle = document.querySelector('.site-menu-toggle');
const navigation = document.getElementById(toggle.getAttribute('aria-controls'));
const mobile = matchMedia('(max-width: 820px)');
const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
const setOpen = open => toggle.setAttribute('aria-expanded', String(open));
const inMenu = target => toggle.contains(target) || navigation.contains(target);

toggle.addEventListener('click', () => setOpen(!isOpen()));

navigation.addEventListener('click', event => {
  if (event.target.closest('a') && event.button === 0 &&
      !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) setOpen(false);
});

document.addEventListener('click', event => {
  if (isOpen() && !inMenu(event.target)) setOpen(false);
});

document.addEventListener('focusin', event => {
  if (isOpen() && !inMenu(event.target) && event.target.matches(':focus-visible')) setOpen(false);
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing || !isOpen() || !inMenu(event.target)) return;
  event.preventDefault();
  setOpen(false);
  toggle.focus();
});

mobile.addEventListener('change', () => {
  if (mobile.matches && navigation.contains(document.activeElement)) toggle.focus();
  setOpen(false);
});

toggle.closest('.lab-nav').setAttribute('data-menu-ready', '');
