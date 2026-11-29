/** Une seule horloge d'affichage pour toute l'application. */
export function createTicker(intervalMs = 500) {
  const listeners = new Set();
  let handle = null;
  return {
    start() {
      if (handle) return;
      handle = setInterval(() => listeners.forEach((fn) => fn()), intervalMs);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
