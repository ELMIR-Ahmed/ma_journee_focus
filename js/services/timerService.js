import { todayKey } from '../core/dates.js';

const MINUTE = 60000;
const clampMinutes = (v) => Math.min(120, Math.max(1, Math.round(Number(v) || 0)));

/**
 * Minuteur Pomodoro.
 *
 * Le temps est calculé à partir d'une heure de fin (`endsAt`) et non en
 * comptant les secondes : le minuteur reste juste même si l'onglet dort
 * ou si la page est rechargée.
 *
 * Le temps de concentration est ajouté à la tâche en focus par
 * « segments » : à chaque pause, arrêt, fin, ou toutes les minutes.
 *
 * @param {{ onFinish?: (mode: 'focus'|'break') => void }} [options]
 */
export function createTimerService(store, clock = Date.now, { onFinish } = {}) {
  const durationOf = (s, mode) => (mode === 'focus' ? s.settings.focusMin : s.settings.breakMin) * MINUTE;

  /* Les fonctions « ...Into » modifient un brouillon d'état fourni par store.update. */

  function commitInto(s, until = clock()) {
    const t = s.timer;
    if (!t.running || t.mode !== 'focus' || !t.segmentStart) return;
    const end = Math.min(until, t.endsAt);
    const elapsed = end - t.segmentStart;
    t.segmentStart = end;
    const task = s.tasks.find((x) => x.id === s.focusId);
    if (!task || elapsed <= 0) return;
    const day = todayKey(end);
    task.spent += elapsed;
    task.log[day] = (task.log[day] || 0) + elapsed;
  }

  function stopInto(s) {
    const t = s.timer;
    if (t.running) t.remaining = Math.max(0, t.endsAt - clock());
    t.running = false;
    t.endsAt = 0;
    t.segmentStart = 0;
  }

  function startInto(s) {
    const t = s.timer;
    if (t.running) return;
    const now = clock();
    if (t.remaining <= 0) t.remaining = durationOf(s, t.mode);
    t.endsAt = now + t.remaining;
    t.running = true;
    t.segmentStart = t.mode === 'focus' ? now : 0;
  }

  function switchInto(s, mode) {
    s.timer.mode = mode;
    s.timer.remaining = durationOf(s, mode);
  }

  function finish() {
    let ended = null;
    store.update((s) => {
      const t = s.timer;
      ended = t.mode;
      commitInto(s, t.endsAt);
      if (ended === 'focus') {
        const day = todayKey(t.endsAt);
        s.pomos[day] = (s.pomos[day] || 0) + 1;
      }
      t.running = false;
      t.endsAt = 0;
      t.segmentStart = 0;
      switchInto(s, ended === 'focus' ? 'break' : 'focus');
    });
    onFinish?.(ended);
  }

  const start = () => store.update(startInto);
  const pause = () => store.update((s) => { commitInto(s); stopInto(s); });

  return {
    /** Ce que l'écran doit afficher. */
    view() {
      const s = store.getState();
      const t = s.timer;
      const total = durationOf(s, t.mode);
      const remaining = t.running ? Math.max(0, t.endsAt - clock()) : t.remaining;
      return { mode: t.mode, running: t.running, remaining, total, started: t.running || remaining < total, focusId: s.focusId };
    },

    /** Temps du segment en cours, pas encore ajouté à la tâche. */
    liveFocusMs() {
      const t = store.getState().timer;
      if (!t.running || t.mode !== 'focus' || !t.segmentStart) return 0;
      return Math.max(0, Math.min(clock(), t.endsAt) - t.segmentStart);
    },

    start,
    pause,
    toggle: () => (store.getState().timer.running ? pause() : start()),

    reset() {
      store.update((s) => {
        commitInto(s);
        stopInto(s);
        s.timer.remaining = durationOf(s, s.timer.mode);
      });
    },

    skip() {
      store.update((s) => {
        commitInto(s);
        stopInto(s);
        switchInto(s, s.timer.mode === 'focus' ? 'break' : 'focus');
      });
    },

    /** Met la tâche en focus et lance la concentration. */
    startTask(id) {
      store.update((s) => {
        if (!s.tasks.some((t) => t.id === id && !t.done)) return;
        if (s.focusId !== id) {
          commitInto(s);
          stopInto(s);
          s.focusId = id;
          switchInto(s, 'focus');
        } else if (s.timer.mode === 'break') {
          stopInto(s);
          switchInto(s, 'focus');
        }
        startInto(s);
      });
    },

    /** À appeler avant de terminer, retirer ou supprimer une tâche. */
    release(id) {
      if (store.getState().focusId !== id) return;
      store.update((s) => {
        commitInto(s);
        stopInto(s);
        switchInto(s, 'focus');
      });
    },

    setDurations(focusMin, breakMin) {
      store.update((s) => {
        s.settings.focusMin = clampMinutes(focusMin);
        s.settings.breakMin = clampMinutes(breakMin);
        if (!s.timer.running) s.timer.remaining = durationOf(s, s.timer.mode);
      });
    },

    /** Appelé régulièrement par l'interface. */
    tick() {
      const t = store.getState().timer;
      if (!t.running) return;
      const now = clock();
      if (now >= t.endsAt) finish();
      else if (t.mode === 'focus' && now - t.segmentStart >= MINUTE) store.update(commitInto, { silent: true });
    },
  };
}
