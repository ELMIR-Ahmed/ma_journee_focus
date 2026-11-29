import { formatDayLabel, todayKey } from '../../core/dates.js';
import { escapeHtml, ref } from '../dom.js';

/** Bilan du soir : 2 minutes pour finir la journée et préparer demain. */
export function createReviewView({ reviews, history, toast, clock }) {
  return {
    id: 'review',
    label: 'Bilan du soir',
    icon: 'review',

    mount(root) {
      root.innerHTML = `
        <section class="page page-narrow">
          <header class="page-head">
            <div>
              <h1>Bilan du soir</h1>
              <p class="muted">Deux minutes. Ce que tu as fait compte, même si c'est peu.</p>
            </div>
          </header>
          <form class="panel form" data-ref="form">
            <p class="hint" data-ref="summary"></p>
            <label for="review-text">Ce que j'ai fait, ce qui m'a distrait</label>
            <textarea id="review-text" maxlength="2000" rows="4"></textarea>
            <label for="review-tomorrow">Ma priorité n°1 de demain</label>
            <input id="review-tomorrow" maxlength="200" autocomplete="off" placeholder="Ex. finir l'introduction du rapport">
            <p class="hint">Elle sera ajoutée en haut de « Vider ma tête ».</p>
            <div><button class="btn btn-primary">Enregistrer le bilan</button></div>
          </form>
          <h2 class="section-title">Bilans précédents</h2>
          <ul class="review-list" data-ref="list"></ul>
        </section>`;

      const form = ref(root, 'form');
      const text = root.querySelector('#review-text');
      const tomorrow = root.querySelector('#review-tomorrow');

      const current = reviews.get();
      text.value = current?.text ?? '';
      tomorrow.value = current?.tomorrow ?? '';

      function update() {
        const day = todayKey(clock());
        const done = history.doneCountOn(day);
        ref(root, 'summary').textContent = `Aujourd'hui : ${done} tâche${done > 1 ? 's' : ''} terminée${done > 1 ? 's' : ''}.`;
        const list = reviews.list(14);
        ref(root, 'list').innerHTML = list.length
          ? list.map((r) => `
              <li class="panel">
                <strong class="capitalize">${escapeHtml(formatDayLabel(r.date, day))}</strong>
                ${r.text ? `<p>${escapeHtml(r.text)}</p>` : ''}
                ${r.tomorrow ? `<p class="muted small">Priorité du lendemain : ${escapeHtml(r.tomorrow)}</p>` : ''}
              </li>`).join('')
          : '<li class="empty">Aucun bilan pour l’instant.</li>';
      }

      const onSubmit = (e) => {
        e.preventDefault();
        reviews.save({ text: text.value, tomorrow: tomorrow.value });
        toast.show('Bilan enregistré. Bonne soirée !');
      };
      form.addEventListener('submit', onSubmit);

      update();
      return {
        update,
        destroy: () => form.removeEventListener('submit', onSubmit),
      };
    },
  };
}
