import { formatDuration, formatShortDay } from '../../core/dates.js';
import { applyWidths, escapeHtml, ref } from '../dom.js';

/** Statistiques : les 7 derniers jours en un coup d'œil. */
export function createStatsView({ history }) {
  return {
    id: 'stats',
    label: 'Statistiques',
    icon: 'stats',

    mount(root) {
      root.innerHTML = `
        <section class="page page-narrow">
          <header class="page-head">
            <div>
              <h1>Ma semaine</h1>
              <p class="muted">Les 7 derniers jours. Regarde la tendance, pas la perfection.</p>
            </div>
          </header>
          <dl class="figures figures-panel panel" data-ref="figures"></dl>
          <section class="panel">
            <h2 class="section-title">Temps de concentration</h2>
            <div class="bars" data-ref="focus"></div>
          </section>
          <section class="panel">
            <h2 class="section-title">Tâches terminées</h2>
            <div class="bars" data-ref="done"></div>
          </section>
        </section>`;

      const bars = (days, value, format) => {
        const max = Math.max(1, ...days.map(value));
        return days.map((d) => `
          <div class="bar-row">
            <span class="bar-label capitalize">${escapeHtml(formatShortDay(d.date))}</span>
            <span class="bar-track"><span class="bar-value" data-width="${Math.round((value(d) / max) * 100)}"></span></span>
            <span class="bar-number">${escapeHtml(format(d))}</span>
          </div>`).join('');
      };

      function update() {
        const week = history.lastDays(7);
        const totalFocus = week.reduce((s, d) => s + d.focusMs, 0);
        const totalDone = week.reduce((s, d) => s + d.done, 0);
        const totalPomos = week.reduce((s, d) => s + d.pomos, 0);
        const figures = [
          [totalDone, 'tâches terminées'],
          [formatDuration(totalFocus), 'de concentration'],
          [totalPomos, 'pomodoros'],
          [history.streak(), "jours d'affilée"],
        ];
        ref(root, 'figures').innerHTML = figures
          .map(([v, l]) => `<div><dt>${escapeHtml(l)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('');
        ref(root, 'focus').innerHTML = bars(week, (d) => d.focusMs, (d) => formatDuration(d.focusMs));
        ref(root, 'done').innerHTML = bars(week, (d) => d.done, (d) => String(d.done));
        applyWidths(root);
      }

      update();
      return { update };
    },
  };
}
