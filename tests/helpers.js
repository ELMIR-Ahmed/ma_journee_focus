import { createMemoryStorage } from '../js/core/storage.js';
import { createStore } from '../js/core/store.js';
import { createInitialState, migrate } from '../js/core/schema.js';
import { todayKey } from '../js/core/dates.js';
import { createTaskService } from '../js/services/taskService.js';
import { createTimerService } from '../js/services/timerService.js';
import { createHistoryService } from '../js/services/historyService.js';
import { createReviewService } from '../js/services/reviewService.js';
import { createBackupService } from '../js/services/backupService.js';

export const MINUTE = 60000;

/** Horloge contrôlable : on avance le temps à la main. */
export function createFakeClock(start = new Date(2026, 10, 28, 10, 0).getTime()) {
  let now = start;
  const clock = () => now;
  clock.advance = (ms) => { now += ms; };
  clock.set = (ms) => { now = ms; };
  return clock;
}

/** Une application complète, sans interface, branchée sur un stockage en mémoire. */
export function createTestApp({ onFinish } = {}) {
  const clock = createFakeClock();
  const storage = createMemoryStorage();
  const store = createStore({ storage, key: 'test', initialState: createInitialState(todayKey(clock())) });
  const tasks = createTaskService(store, clock);
  const timer = createTimerService(store, clock, { onFinish });
  const history = createHistoryService(store, clock);
  const reviews = createReviewService(store, tasks, clock);
  const backup = createBackupService(store, { migrate, createInitialState, clock });
  return { clock, storage, store, tasks, timer, history, reviews, backup };
}
