import { createId } from '../core/id.js';
import { todayKey } from '../core/dates.js';
import { MAX_PRIORITIES } from '../core/schema.js';

/**
 * Gestion des tâches : ajout, priorités, fin de tâche, liste de vérification.
 * Ne connaît ni l'affichage ni le minuteur.
 */
export function createTaskService(store, clock = Date.now) {
  const today = () => todayKey(clock());
  const findIn = (state, id) => state.tasks.find((t) => t.id === id);

  return {
    find: (id) => findIn(store.getState(), id),

    /* ----- lectures ----- */

    priorities() {
      const state = store.getState();
      return state.top.map((id) => findIn(state, id)).filter(Boolean);
    },

    openTasks() {
      const { tasks, top } = store.getState();
      return tasks.filter((t) => !t.done && !top.includes(t.id));
    },

    completedTasks() {
      const { tasks, top } = store.getState();
      return tasks.filter((t) => t.done && !t.archived && !top.includes(t.id));
    },

    canPromote: () => store.getState().top.length < MAX_PRIORITIES,

    /* ----- écritures ----- */

    add(title, { front = false, tomorrow = false } = {}) {
      const clean = String(title ?? '').trim().slice(0, 200);
      if (!clean) return null;
      const task = {
        id: createId(), title: clean, step: '', done: false, doneAt: null,
        createdAt: today(), spent: 0, log: {}, tomorrow, archived: false,
      };
      store.update((s) => (front ? s.tasks.unshift(task) : s.tasks.push(task)));
      return task;
    },

    remove(id) {
      store.update((s) => {
        s.tasks = s.tasks.filter((t) => t.id !== id);
        s.top = s.top.filter((x) => x !== id);
        if (s.focusId === id) s.focusId = null;
      });
    },

    toggleDone(id) {
      let done = false;
      store.update((s) => {
        const task = findIn(s, id);
        if (!task) return;
        task.done = !task.done;
        task.doneAt = task.done ? today() : null;
        task.tomorrow = false;
        task.archived = false;
        if (task.done && s.focusId === id) s.focusId = null;
        done = task.done;
      });
      return done;
    },

    promote(id) {
      let ok = false;
      store.update((s) => {
        const task = findIn(s, id);
        if (!task || task.done || s.top.includes(id) || s.top.length >= MAX_PRIORITIES) return;
        s.top.push(id);
        s.focusId ??= id;
        ok = true;
      });
      return ok;
    },

    demote(id) {
      store.update((s) => {
        s.top = s.top.filter((x) => x !== id);
        if (s.focusId === id) s.focusId = null;
      });
    },

    /** Enregistré sans redessiner, pour ne pas gêner la saisie. */
    setStep(id, step) {
      store.update((s) => {
        const task = findIn(s, id);
        if (task) task.step = String(step).slice(0, 200);
      }, { silent: true });
    },

    /** Range les tâches terminées : elles restent visibles dans l'historique. */
    archiveCompleted() {
      store.update((s) => {
        s.tasks.forEach((t) => {
          if (t.done && !s.top.includes(t.id)) t.archived = true;
        });
      });
    },

    setCheck(key, value) {
      store.update((s) => {
        s.checks[key] = Boolean(value);
      });
    },

    /** Nouveau jour : on retire les priorités terminées et on décoche la liste. */
    rollover() {
      const day = today();
      if (store.getState().day === day) return false;
      store.update((s) => {
        s.top = s.top.filter((id) => {
          const task = findIn(s, id);
          return task && !task.done;
        });
        s.checks = {};
        s.day = day;
      });
      return true;
    },
  };
}
