/** Message bref en bas de l'écran, avec une action facultative (ex. Annuler). */
export function createToast(root, durationMs = 5000) {
  let timer = null;
  const hide = () => root.classList.remove('is-visible');

  return {
    show(message, { actionLabel, onAction } = {}) {
      const text = document.createElement('span');
      text.textContent = message;
      root.replaceChildren(text);

      if (actionLabel && onAction) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn btn-toast';
        button.textContent = actionLabel;
        button.addEventListener('click', () => {
          onAction();
          hide();
        });
        root.append(button);
      }

      root.classList.add('is-visible');
      clearTimeout(timer);
      timer = setTimeout(hide, durationMs);
    },
    hide,
  };
}
