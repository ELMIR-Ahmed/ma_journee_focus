import { formatClock } from '../core/dates.js';

const APP_TITLE = 'Ma journée focus';

/**
 * Affiche le minuteur en cours partout ailleurs que sur l'écran Aujourd'hui :
 * dans le menu, la barre du haut (mobile) et le titre de l'onglet.
 */
export function createTimerBadges(elements) {
  return {
    render(view) {
      const label = view.mode === 'focus' ? 'Concentration' : 'Pause';
      const text = `${label} · ${formatClock(view.remaining)}`;
      elements.forEach((el) => {
        el.hidden = !view.started;
        el.textContent = view.running ? text : `${text} (en pause)`;
        el.classList.toggle('is-break', view.mode === 'break');
      });
      document.title = view.running ? `${formatClock(view.remaining)} · ${view.mode === 'focus' ? 'Focus' : 'Pause'}` : APP_TITLE;
    },
  };
}
