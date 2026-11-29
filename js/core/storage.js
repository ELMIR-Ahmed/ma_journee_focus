/**
 * Adaptateurs de stockage. Tous respectent le même contrat :
 *   load(key)        → valeur JSON ou null
 *   save(key, value) → true si l'enregistrement a réussi
 *   remove(key)
 * Le reste de l'application ne connaît que ce contrat : on peut remplacer
 * le localStorage par une autre solution sans toucher aux services.
 */

function safeLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    // Certains navigateurs lèvent une erreur si les cookies sont bloqués.
    return null;
  }
}

export function createLocalStorage(backend = safeLocalStorage()) {
  return {
    load(key) {
      try {
        const raw = backend?.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    save(key, value) {
      if (!backend) return false;
      try {
        backend.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        backend?.removeItem(key);
      } catch {
        /* rien à faire */
      }
    },
  };
}

/** Stockage en mémoire, utilisé par les tests. */
export function createMemoryStorage() {
  const map = new Map();
  return {
    load: (key) => (map.has(key) ? JSON.parse(map.get(key)) : null),
    save: (key, value) => {
      map.set(key, JSON.stringify(value));
      return true;
    },
    remove: (key) => map.delete(key),
  };
}
