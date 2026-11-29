import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp, MINUTE } from './helpers.js';

const DAY = 24 * 3600000;

test('l’historique regroupe les tâches terminées par jour', () => {
  const { tasks, history, clock } = createTestApp();
  tasks.toggleDone(tasks.add('Hier').id);
  clock.advance(DAY);
  tasks.toggleDone(tasks.add('Aujourd’hui 1').id);
  tasks.toggleDone(tasks.add('Aujourd’hui 2').id);
  const days = history.days();
  assert.equal(days.length, 2);
  assert.equal(days[0].date, '2026-11-29');
  assert.equal(days[0].tasks.length, 2);
  assert.equal(days[1].tasks[0].title, 'Hier');
});

test('la série compte les jours consécutifs', () => {
  const { tasks, history, clock } = createTestApp();
  tasks.toggleDone(tasks.add('J1').id);
  clock.advance(DAY);
  tasks.toggleDone(tasks.add('J2').id);
  clock.advance(DAY);
  assert.equal(history.streak(), 2, 'aujourd’hui pas encore fait : la série tient encore');
  tasks.toggleDone(tasks.add('J3').id);
  assert.equal(history.streak(), 3);
  clock.advance(2 * DAY);
  assert.equal(history.streak(), 0);
});

test('les 7 derniers jours incluent le temps de concentration', () => {
  const { tasks, timer, history, clock } = createTestApp();
  const task = tasks.add('A');
  timer.startTask(task.id);
  clock.advance(10 * MINUTE);
  timer.pause();
  const week = history.lastDays(7);
  assert.equal(week.length, 7);
  assert.equal(week[6].date, '2026-11-28');
  assert.equal(week[6].focusMs, 10 * MINUTE);
});

test('le bilan ajoute la priorité de demain une seule fois', () => {
  const { reviews, tasks } = createTestApp();
  reviews.save({ text: 'Bonne journée', tomorrow: 'Finir le rapport' });
  reviews.save({ text: 'Bonne journée !', tomorrow: 'Finir le rapport' });
  const open = tasks.openTasks();
  assert.equal(open.length, 1);
  assert.equal(open[0].tomorrow, true);
  assert.equal(reviews.get().text, 'Bonne journée !');
  assert.equal(reviews.list().length, 1);
});
