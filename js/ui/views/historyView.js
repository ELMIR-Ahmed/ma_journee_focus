import { formatDayLabel, formatDuration, todayKey } from '../../core/dates.js';
import { escapeHtml, ref } from '../dom.js';

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** Historique : ce qui a été accompli, jour par jour. */
export function createHistoryView({ history, clock }) {
  return {
    id: 'history',
    label: 'Historique',
    icon: 'history',

    mount(root) {
      root.innerHTML = `
        <section class="page page-narrow">
          <header class="page-head">
            <div>
              <h1>Historique</h1>
              <p class="muted">Les tâches accomplies, jour par jour, avec le temps passé dessus.</p>
            </div>
          </header>
          <div data-ref="days"></div>
        </section>`;

      function renderDay(day, today) {
        const tasks = day.tasks.length
          ? day.tasks.map((t) => `<li><span>✓ ${escapeHtml(t.title)}</span><span class="muted small">${t.spent ? formatDuration(t.spent) : ''}</span></li>`).join('')
          : '<li class="muted">Aucune tâche terminée ce jour-là.</li>';
        const note = day.review?.text ? `<p class="day-note">${escapeHtml(day.review.text)}</p>` : '';
        return `
          <article class="panel day">
            <header class="day-head">
              <h2 class="capitalize">${escapeHtml(formatDayLabel(day.date, today))}</h2>
              <span class="muted small">${plural(day.tasks.length, 'tâche')} · ${plural(day.pomos, 'pomodoro')} · ${formatDuration(day.focusMs)}</span>
            </header>
            <ul class="day-tasks">${tasks}</ul>
            ${note}
          </article>`;
      }

      function update() {
        const days = history.days(60);
        const today = todayKey(clock());
        ref(root, 'days').innerHTML = days.length
          ? days.map((d) => renderDay(d, today)).join('')
          : '<p class="panel empty">Rien pour l’instant. Termine une tâche et elle apparaîtra ici.</p>';
      }

      update();
      return { update };
    },
  };
}
