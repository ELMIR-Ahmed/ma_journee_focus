import { escapeHtml } from './dom.js';
import { icon } from './icons.js';

/**
 * Menu latéral : construit à partir de la liste des vues.
 * Sur petit écran, il s'ouvre et se ferme avec le bouton ☰.
 */
export function createSidebar({ nav, toggle, backdrop, views }) {
  const body = document.body;

  nav.innerHTML = views
    .map((v) => `<a class="nav-link" href="#${escapeHtml(v.id)}" data-id="${escapeHtml(v.id)}">${icon(v.icon)}<span>${escapeHtml(v.label)}</span></a>`)
    .join('');

  const setOpen = (open) => {
    body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setOpen(!body.classList.contains('nav-open')));
  backdrop.addEventListener('click', () => setOpen(false));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  return {
    setActive(id) {
      nav.querySelectorAll('.nav-link').forEach((link) => {
        if (link.dataset.id === id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    },
  };
}
