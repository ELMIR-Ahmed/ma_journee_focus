import { todayKey, shiftDay } from '../core/dates.js';

/**
 * Lecture seule : historique par jour, série de jours, statistiques.
 */
export function createHistoryService(store, clock = Date.now) {
  const focusMsOn = (s, day) => s.tasks.reduce((sum, t) => sum + (t.log[day] || 0), 0);
  const doneOn = (s, day) => s.tasks.filter((t) => t.done && t.doneAt === day);

  return {
    focusMsOn: (day) => focusMsOn(store.getState(), day),
    doneCountOn: (day) => doneOn(store.getState(), day).length,

    /** Les jours actifs, du plus récent au plus ancien. */
    days(limit = 30) {
      const s = store.getState();
      const keys = new Set([...Object.keys(s.pomos), ...s.reviews.map((r) => r.date)]);
      s.tasks.forEach((t) => {
        if (t.done && t.doneAt) keys.add(t.doneAt);
        Object.keys(t.log).forEach((k) => keys.add(k));
      });
      return [...keys].sort().reverse().slice(0, limit).map((date) => ({
        date,
        tasks: doneOn(s, date).map(({ id, title, spent }) => ({ id, title, spent })),
        pomos: s.pomos[date] || 0,
        focusMs: focusMsOn(s, date),
        review: s.reviews.find((r) => r.date === date) ?? null,
      }));
    },

    /** Nombre de jours d'affilée avec au moins une tâche terminée. */
    streak() {
      const s = store.getState();
      const active = new Set(s.tasks.filter((t) => t.done && t.doneAt).map((t) => t.doneAt));
      let day = todayKey(clock());
      if (!active.has(day)) day = shiftDay(day, -1);
      let count = 0;
      while (active.has(day)) {
        count += 1;
        day = shiftDay(day, -1);
      }
      return count;
    },

    /** Les `n` derniers jours, du plus ancien à aujourd'hui. */
    lastDays(n = 7) {
      const s = store.getState();
      const today = todayKey(clock());
      return Array.from({ length: n }, (_, i) => {
        const date = shiftDay(today, i - n + 1);
        return { date, done: doneOn(s, date).length, focusMs: focusMsOn(s, date), pomos: s.pomos[date] || 0 };
      });
    },
  };
}
