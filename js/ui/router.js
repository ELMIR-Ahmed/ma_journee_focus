/**
 * Navigation par ancre (#today, #history…), compatible avec tout hébergement statique.
 *
 * Contrat d'une vue :
 *   { id, label, icon, mount(container) → { update?(), destroy?() } }
 * Pour ajouter une section, il suffit d'ajouter une vue à la liste dans main.js.
 */
export function createRouter({ outlet, views, store, defaultId, onRoute }) {
  const byId = new Map(views.map((view) => [view.id, view]));
  let current = null;
  let currentId = null;

  const resolve = () => {
    const id = window.location.hash.slice(1);
    return byId.has(id) ? id : defaultId;
  };

  function show() {
    const id = resolve();
    if (id === currentId) return;
    current?.destroy?.();
    outlet.replaceChildren();
    const view = byId.get(id);
    current = view.mount(outlet) ?? {};
    currentId = id;
    onRoute?.(view);
    window.scrollTo(0, 0);
    outlet.focus({ preventScroll: true });
  }

  return {
    start() {
      window.addEventListener('hashchange', show);
      store.subscribe(() => current?.update?.());
      show();
    },
  };
}
