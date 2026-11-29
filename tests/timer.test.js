import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp, MINUTE } from './helpers.js';

function appWithTask(options) {
  const app = createTestApp(options);
  const task = app.tasks.add('Réviser');
  app.tasks.promote(task.id);
  return { ...app, task };
}

test('commencer une tâche lance le minuteur', () => {
  const { timer, task, clock } = appWithTask();
  timer.startTask(task.id);
  clock.advance(5 * MINUTE);
  const view = timer.view();
  assert.equal(view.running, true);
  assert.equal(view.mode, 'focus');
  assert.equal(view.remaining, 20 * MINUTE);
});

test('la pause ajoute le temps passé à la tâche', () => {
  const { timer, task, tasks, clock } = appWithTask();
  timer.startTask(task.id);
  clock.advance(7 * MINUTE);
  timer.pause();
  assert.equal(tasks.find(task.id).spent, 7 * MINUTE);
  assert.equal(tasks.find(task.id).log['2026-11-28'], 7 * MINUTE);
  clock.advance(10 * MINUTE);
  assert.equal(timer.view().remaining, 18 * MINUTE, 'le temps ne bouge pas en pause');
});

test('à la fin, un pomodoro est compté et la pause commence', () => {
  let finished = null;
  const { timer, task, tasks, store, clock } = appWithTask({ onFinish: (m) => { finished = m; } });
  timer.startTask(task.id);
  clock.advance(30 * MINUTE); // au-delà des 25 minutes
  timer.tick();
  assert.equal(finished, 'focus');
  assert.equal(store.getState().pomos['2026-11-28'], 1);
  assert.equal(tasks.find(task.id).spent, 25 * MINUTE, 'le temps est plafonné à la durée');
  assert.equal(timer.view().mode, 'break');
  assert.equal(timer.view().running, false);
});

test('le temps est enregistré chaque minute', () => {
  const { timer, task, tasks, clock } = appWithTask();
  timer.startTask(task.id);
  clock.advance(MINUTE + 1000);
  timer.tick();
  assert.equal(tasks.find(task.id).spent, MINUTE + 1000);
  assert.equal(timer.liveFocusMs(), 0);
});

test('libérer la tâche en focus arrête et remet le minuteur à zéro', () => {
  const { timer, task, tasks, clock } = appWithTask();
  timer.startTask(task.id);
  clock.advance(3 * MINUTE);
  timer.release(task.id);
  assert.equal(timer.view().running, false);
  assert.equal(timer.view().remaining, 25 * MINUTE);
  assert.equal(tasks.find(task.id).spent, 3 * MINUTE);
});

test('les durées sont limitées entre 1 et 120 minutes', () => {
  const { timer, store } = createTestApp();
  timer.setDurations(500, 0);
  assert.equal(store.getState().settings.focusMin, 120);
  assert.equal(store.getState().settings.breakMin, 1);
  assert.equal(timer.view().remaining, 120 * MINUTE);
});

test('passer bascule entre concentration et pause', () => {
  const { timer } = createTestApp();
  timer.skip();
  assert.equal(timer.view().mode, 'break');
  assert.equal(timer.view().remaining, 5 * MINUTE);
});
