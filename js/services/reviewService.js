import { todayKey } from '../core/dates.js';

/**
 * Bilan du soir. La priorité de demain est ajoutée en tête de la liste.
 */
export function createReviewService(store, taskService, clock = Date.now) {
  const today = () => todayKey(clock());
  const get = (day = today()) => store.getState().reviews.find((r) => r.date === day) ?? null;

  return {
    get,

    list(limit = 14) {
      return [...store.getState().reviews].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
    },

    save({ text, tomorrow }) {
      const date = today();
      const review = {
        date,
        text: String(text ?? '').trim().slice(0, 2000),
        tomorrow: String(tomorrow ?? '').trim().slice(0, 200),
      };
      const previous = get(date);
      if (review.tomorrow && review.tomorrow !== previous?.tomorrow) {
        taskService.add(review.tomorrow, { front: true, tomorrow: true });
      }
      store.update((s) => {
        s.reviews = s.reviews.filter((r) => r.date !== date);
        s.reviews.push(review);
      });
      return review;
    },
  };
}
