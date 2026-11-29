import { formatClock } from '../../core/dates.js';
import { onAction, ref } from '../dom.js';

const PRESETS = [[25, 5], [50, 10], [15, 3]];
const CIRCUMFERENCE = 2 * Math.PI * 52;

/** Le minuteur rond, ses boutons et ses durées rapides. */
export function mountTimerWidget(container, { timer, tasks, settings, ticker }) {
  container.innerHTML = `
    <h2 class="section-title">Minuteur</h2>
    <div class="ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle class="ring-track" cx="60" cy="60" r="52"/>
        <circle class="ring-value" data-ref="arc" cx="60" cy="60" r="52"/>
      </svg>
      <div class="ring-center" role="timer" aria-live="off">
        <span class="clock" data-ref="clock">25:00</span>
        <span class="muted small" data-ref="mode"></span>
      </div>
    </div>
    <p class="timer-task" data-ref="task"></p>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" data-action="toggle" data-ref="toggle"></button>
      <button type="button" class="btn" data-action="reset">Réinitialiser</button>
      <button type="button" class="btn" data-action="skip">Passer</button>
    </div>
    <div class="btn-row presets" role="group" aria-label="Durées rapides">
      ${PRESETS.map(([f, b]) => `<button type="button" class="btn btn-small" data-action="preset" data-focus="${f}" data-break="${b}">${f} / ${b}</button>`).join('')}
    </div>`;

  const arc = ref(container, 'arc');
  arc.style.strokeDasharray = String(CIRCUMFERENCE);

  function draw() {
    const v = timer.view();
    ref(container, 'clock').textContent = formatClock(v.remaining);
    ref(container, 'mode').textContent = v.mode === 'focus' ? 'Concentration' : 'Pause';
    ref(container, 'toggle').textContent = v.running ? 'Pause' : v.started ? 'Reprendre' : 'Démarrer';
    arc.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - v.remaining / v.total));
    container.classList.toggle('is-break', v.mode === 'break');
  }

  function update() {
    const focus = tasks.find(timer.view().focusId);
    ref(container, 'task').textContent = focus && !focus.done ? `Sur : ${focus.title}` : 'Choisis une priorité et clique « Commencer ».';
    const { focusMin, breakMin } = settings.get();
    container.querySelectorAll('[data-action="preset"]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.focus) === focusMin && Number(b.dataset.break) === breakMin));
    });
    draw();
  }

  const offClick = onAction(container, 'click', (action, el) => {
    if (action === 'toggle') timer.toggle();
    if (action === 'reset') timer.reset();
    if (action === 'skip') timer.skip();
    if (action === 'preset') timer.setDurations(el.dataset.focus, el.dataset.break);
  });
  const offTick = ticker.subscribe(draw);

  update();
  return {
    update,
    destroy() {
      offClick();
      offTick();
    },
  };
}
