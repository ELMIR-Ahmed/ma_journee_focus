import { formatDuration, formatLongDate, todayKey } from '../../core/dates.js';
import { MAX_PRIORITIES } from '../../core/schema.js';
import { escapeHtml, onAction, ref } from '../dom.js';
import { mountTimerWidget } from '../components/timerWidget.js';

const CHECKS = [
  ['phone', 'Téléphone dans une autre pièce ou en silencieux'],
  ['tabs', 'Onglets et applis inutiles fermés'],
  ['people', 'Mon entourage sait que je suis occupé'],
  ['water', 'Eau et affaires à portée de main'],
];

/** Écran principal : 3 priorités, minuteur, liste « avant de commencer ». */
export function createTodayView(deps) {
  const { tasks, timer, history, store, toast, ticker, clock } = deps;

  return {
    id: 'today',
    label: "Aujourd'hui",
    icon: 'today',

    mount(root) {
      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <h1>Aujourd'hui</h1>
              <p class="muted capitalize" data-ref="date"></p>
            </div>
            <dl class="figures" data-ref="figures"></dl>
          </header>

          <div class="today-grid">
            <section class="priorities" aria-labelledby="pri-title">
              <h2 class="section-title" id="pri-title">Mes 3 priorités</h2>
              <p class="hint">Seulement trois. Pour chacune, un premier pas tout petit, puis « Commencer ».</p>
              <div class="progress">
                <div class="progress-track"><span class="progress-value" data-ref="bar"></span></div>
                <span class="muted small" data-ref="progress"></span>
              </div>
              <div class="cards" data-ref="cards"></div>
              <p class="cheer" data-ref="cheer" hidden>Tes 3 priorités sont faites. Bravo, le reste est un bonus !</p>
            </section>

            <aside class="panel timer-panel">
              <div data-ref="timer"></div>
              <form class="inline-form" data-ref="quick">
                <label class="sr-only" for="quick-note">Idée à noter</label>
                <input id="quick-note" maxlength="200" autocomplete="off" placeholder="Une idée surgit ? Note-la ici">
                <button class="btn">Noter</button>
              </form>
              <button type="button" class="btn btn-ghost zen-toggle" data-action="zen" data-ref="zen">Mode focus : cacher le reste</button>
            </aside>
          </div>

          <section class="panel checklist" aria-labelledby="check-title">
            <h2 class="section-title" id="check-title">Avant de commencer</h2>
            <p class="hint">Coupe les interruptions.</p>
            <div class="check-grid">
              ${CHECKS.map(([key, label]) => `<label class="check"><input type="checkbox" data-action="check" data-key="${key}"> ${label}</label>`).join('')}
            </div>
          </section>
        </section>`;

      const widget = mountTimerWidget(ref(root, 'timer'), deps);

      function renderFigures() {
        const day = todayKey(clock());
        const focusMs = history.focusMsOn(day) + timer.liveFocusMs();
        const figures = [
          [store.getState().pomos[day] || 0, 'pomodoros'],
          [formatDuration(focusMs), 'de concentration'],
          [history.streak(), "jours d'affilée"],
        ];
        ref(root, 'figures').innerHTML = figures
          .map(([value, label]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`)
          .join('');
      }

      function renderCard(task, index, focusId, running) {
        const isFocus = focusId === task.id;
        const live = isFocus ? timer.liveFocusMs() : 0;
        const startLabel = isFocus && running ? 'En cours…' : 'Commencer';
        return `
          <article class="card${task.done ? ' is-done' : ''}${isFocus ? ' is-focus' : ''}">
            <span class="card-num" aria-hidden="true">${index + 1}</span>
            <div class="card-body">
              <p class="card-title">${escapeHtml(task.title)}</p>
              <label class="card-step"><span>Premier pas</span>
                <input data-action="step" data-id="${escapeHtml(task.id)}" maxlength="200" value="${escapeHtml(task.step)}" placeholder="la plus petite action possible">
              </label>
              <div class="card-actions">
                ${task.done ? '' : `<button type="button" class="btn ${isFocus && running ? '' : 'btn-primary'}" data-action="start" data-id="${escapeHtml(task.id)}">${startLabel}</button>`}
                <button type="button" class="btn" data-action="done" data-id="${escapeHtml(task.id)}">${task.done ? 'Rouvrir' : 'Terminé ✓'}</button>
                <button type="button" class="btn btn-ghost" data-action="unpin" data-id="${escapeHtml(task.id)}">Retirer</button>
                <span class="spent" data-spent="${escapeHtml(task.id)}">${formatDuration(task.spent + live)}</span>
              </div>
            </div>
          </article>`;
      }

      function renderCards() {
        const list = tasks.priorities();
        const v = timer.view();
        const done = list.filter((t) => t.done).length;
        let html = list.map((t, i) => renderCard(t, i, v.focusId, v.running)).join('');
        for (let i = list.length; i < MAX_PRIORITIES; i += 1) {
          html += `<a class="card-empty" href="#inbox"><span class="card-num" aria-hidden="true">${i + 1}</span><span>Choisis une tâche dans « Vider ma tête ».</span></a>`;
        }
        ref(root, 'cards').innerHTML = html;
        ref(root, 'bar').style.width = `${(done / MAX_PRIORITIES) * 100}%`;
        ref(root, 'progress').textContent = `${done} / ${MAX_PRIORITIES} faites`;
        ref(root, 'cheer').hidden = done < MAX_PRIORITIES;
      }

      function renderChecks() {
        const { checks } = store.getState();
        root.querySelectorAll('[data-action="check"]').forEach((input) => {
          input.checked = Boolean(checks[input.dataset.key]);
        });
      }

      function update() {
        ref(root, 'date').textContent = formatLongDate(clock());
        renderFigures();
        renderCards();
        renderChecks();
        widget.update();
      }

      /** Met à jour chaque seconde le temps de la tâche en focus. */
      function tickLive() {
        const v = timer.view();
        const task = tasks.find(v.focusId);
        const el = task && root.querySelector(`[data-spent="${CSS.escape(task.id)}"]`);
        if (el) el.textContent = formatDuration(task.spent + timer.liveFocusMs());
        if (v.running) renderFigures();
      }

      function setZen(on) {
        document.body.classList.toggle('zen', on);
        ref(root, 'zen').textContent = on ? 'Quitter le mode focus' : 'Mode focus : cacher le reste';
      }

      const offClick = onAction(root, 'click', (action, el) => {
        const id = el.dataset.id;
        if (action === 'start') timer.startTask(id);
        if (action === 'done') {
          timer.release(id);
          if (tasks.toggleDone(id)) toast.show('Bien joué ! Une de moins.');
        }
        if (action === 'unpin') {
          timer.release(id);
          tasks.demote(id);
        }
        if (action === 'zen') setZen(!document.body.classList.contains('zen'));
      });
      const offChange = onAction(root, 'change', (action, el) => {
        if (action === 'check') tasks.setCheck(el.dataset.key, el.checked);
      });
      const offInput = onAction(root, 'input', (action, el) => {
        if (action === 'step') tasks.setStep(el.dataset.id, el.value);
      });
      const quick = ref(root, 'quick');
      const onQuick = (e) => {
        e.preventDefault();
        const input = quick.querySelector('input');
        if (tasks.add(input.value)) {
          input.value = '';
          toast.show('Notée dans « Vider ma tête ». Reviens à ta tâche.');
        }
      };
      quick.addEventListener('submit', onQuick);
      const offTick = ticker.subscribe(tickLive);

      update();
      return {
        update,
        destroy() {
          setZen(false);
          [offClick, offChange, offInput, offTick, widget.destroy].forEach((off) => off());
          quick.removeEventListener('submit', onQuick);
        },
      };
    },
  };
}
