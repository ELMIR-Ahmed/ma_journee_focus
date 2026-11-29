/** Petits outils pour le DOM, partagés par toutes les vues. */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Toujours utiliser pour insérer un texte de l'utilisateur dans du HTML. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/** Retourne l'élément `[data-ref="name"]` dans `root`. */
export function ref(root, name) {
  return root.querySelector(`[data-ref="${name}"]`);
}

/**
 * Délégation d'événements : un seul écouteur par vue.
 * Le handler reçoit (action, élément, événement) pour tout `[data-action]`.
 * @returns {() => void} fonction pour retirer l'écouteur
 */
export function onAction(root, type, handler) {
  const listener = (event) => {
    const el = event.target.closest('[data-action]');
    if (el && root.contains(el)) handler(el.dataset.action, el, event);
  };
  root.addEventListener(type, listener);
  return () => root.removeEventListener(type, listener);
}

/** Applique les largeurs `data-width="42"` (en %) sans attribut style inline. */
export function applyWidths(root) {
  root.querySelectorAll('[data-width]').forEach((el) => {
    el.style.width = `${el.dataset.width}%`;
  });
}

/** Propose un fichier texte au téléchargement. */
export function downloadText(fileName, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
