import { escapeHtml, onAction, ref } from '../dom.js';

/** « Vider ma tête » : toutes les tâches, et le choix des priorités. */
export function createInboxView({ tasks, timer, store, toast }) {
  return {
    id: 'inbox',
    label: 'Vider ma tête',
    icon: 'inbox',

    mount(root) {
      root.innerHTML = `
        <section class="page page-narrow">
          <header class="page-head">
            <div>
              <h1>Vider ma tête</h1>
              <p class="muted">Note tout ce qui te passe par la tête, sans trier. Ensuite, choisis 3 priorités.</p>
            </div>
          </header>
          <div class="panel">
            <form class="inline-form" data-ref="form">
              <label class="sr-only" for="new-task">Nouvelle tâche</label>
              <input id="new-task" maxlength="200" autocomplete="off" placeholder="Ajouter une tâche…">
              <button class="btn btn-primary">Ajouter</button>
            </form>
            <p class="hint" data-ref="summary"></p>
            <ul class="task-list" data-ref="open"></ul>
            <details class="done-box" data-ref="doneBox">
              <summary data-ref="doneSummary"></summary>
              <ul class="task-list" data-ref="done"></ul>
              <button type="button" class="btn btn-ghost" data-action="archive">Ranger les terminées (elles restent dans l'historique)</button>
            </details>
          </div>
        </section>`;

      const item = (task, canPromote) => `
        <li class="task-item${task.done ? ' is-done' : ''}">
          <input type="checkbox" data-action="done" data-id="${escapeHtml(task.id)}" ${task.done ? 'checked' : ''} aria-label="${task.done ? 'Rouvrir' : 'Marquer comme terminée'}">
          <span class="task-title">${escapeHtml(task.title)}${task.tomorrow ? ' <span class="tag">Demain</span>' : ''}</span>
          ${task.done ? '' : `<button type="button" class="btn btn-small" data-action="promote" data-id="${escapeHtml(task.id)}" ${canPromote ? '' : 'disabled title="Tu as déjà 3 priorités"'}>Priorité</button>`}
          <button type="button" class="btn btn-ghost btn-icon" data-action="remove" data-id="${escapeHtml(task.id)}" aria-label="Supprimer « ${escapeHtml(task.title)} »">×</button>
        </li>`;

      function update() {
        const open = tasks.openTasks();
        const done = tasks.completedTasks();
        const canPromote = tasks.canPromote();
        const pinned = store.getState().top.length;

        ref(root, 'summary').textContent = pinned
          ? `${pinned} tâche${pinned > 1 ? 's' : ''} en priorité, visible${pinned > 1 ? 's' : ''} dans « Aujourd'hui ».`
          : 'Aucune priorité pour l’instant : clique « Priorité » sur une tâche.';
        ref(root, 'open').innerHTML = open.length
          ? open.map((t) => item(t, canPromote)).join('')
          : '<li class="empty">Ta liste est vide. Ajoute ce qui te trotte dans la tête.</li>';
        ref(root, 'doneBox').hidden = done.length === 0;
        ref(root, 'doneSummary').textContent = `Terminées (${done.length})`;
        ref(root, 'done').innerHTML = done.map((t) => item(t, false)).join('');
      }

      const form = ref(root, 'form');
      const onSubmit = (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        if (tasks.add(input.value)) input.value = '';
        input.focus();
      };
      form.addEventListener('submit', onSubmit);

      const offClick = onAction(root, 'click', (action, el) => {
        const id = el.dataset.id;
        if (action === 'done') {
          timer.release(id);
          tasks.toggleDone(id);
        }
        if (action === 'promote' && tasks.promote(id)) toast.show('Ajoutée à tes priorités du jour.');
        if (action === 'remove') {
          const backup = store.snapshot();
          const title = tasks.find(id)?.title ?? '';
          timer.release(id);
          tasks.remove(id);
          toast.show(`« ${title.slice(0, 40)} » supprimée`, { actionLabel: 'Annuler', onAction: () => store.replace(backup) });
        }
        if (action === 'archive') {
          tasks.archiveCompleted();
          toast.show('Rangées. Tu les retrouves dans l’historique.');
        }
      });

      update();
      return {
        update,
        destroy() {
          offClick();
          form.removeEventListener('submit', onSubmit);
        },
      };
    },
  };
}
