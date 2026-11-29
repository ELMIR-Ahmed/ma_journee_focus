/**
 * Store : la source unique de vérité de l'application.
 *
 * - getState() renvoie l'état courant (à lire seulement, ne pas le modifier).
 * - update(fn) applique une modification sur une copie, l'enregistre,
 *   puis prévient les abonnés.
 * - L'option { silent: true } enregistre sans redessiner l'écran
 *   (utile pendant la saisie au clavier).
 */
export function createStore({ storage, key, initialState, onSaveError }) {
  let state = structuredClone(initialState);
  const listeners = new Set();

  const persist = () => {
    if (!storage.save(key, state)) onSaveError?.();
  };
  const notify = () => listeners.forEach((listener) => listener(state));

  return {
    getState: () => state,

    update(mutator, { silent = false } = {}) {
      const draft = structuredClone(state);
      mutator(draft);
      state = draft;
      persist();
      if (!silent) notify();
    },

    replace(nextState) {
      state = structuredClone(nextState);
      persist();
      notify();
    },

    snapshot: () => structuredClone(state),

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
