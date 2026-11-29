import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp } from './helpers.js';

test('ajouter une tâche nettoie le texte et ignore le vide', () => {
  const { tasks } = createTestApp();
  assert.equal(tasks.add('   '), null);
  const task = tasks.add('  Réviser  ');
  assert.equal(task.title, 'Réviser');
  assert.equal(tasks.openTasks().length, 1);
});

test('on ne peut pas avoir plus de 3 priorités', () => {
  const { tasks } = createTestApp();
  const ids = ['A', 'B', 'C', 'D'].map((t) => tasks.add(t).id);
  assert.deepEqual(ids.map((id) => tasks.promote(id)), [true, true, true, false]);
  assert.equal(tasks.priorities().length, 3);
  assert.equal(tasks.canPromote(), false);
});

test('la première priorité devient la tâche en focus', () => {
  const { tasks, store } = createTestApp();
  const a = tasks.add('A');
  tasks.promote(a.id);
  assert.equal(store.getState().focusId, a.id);
});

test('terminer une tâche enregistre le jour', () => {
  const { tasks } = createTestApp();
  const a = tasks.add('A');
  assert.equal(tasks.toggleDone(a.id), true);
  assert.equal(tasks.find(a.id).doneAt, '2026-11-28');
  assert.equal(tasks.toggleDone(a.id), false);
  assert.equal(tasks.find(a.id).doneAt, null);
});

test('supprimer une tâche la retire des priorités et du focus', () => {
  const { tasks, store } = createTestApp();
  const a = tasks.add('A');
  tasks.promote(a.id);
  tasks.remove(a.id);
  assert.deepEqual(store.getState().top, []);
  assert.equal(store.getState().focusId, null);
});

test('ranger les terminées les garde dans l’historique', () => {
  const { tasks, history } = createTestApp();
  const a = tasks.add('A');
  tasks.toggleDone(a.id);
  tasks.archiveCompleted();
  assert.equal(tasks.completedTasks().length, 0);
  assert.equal(history.days()[0].tasks[0].title, 'A');
});

test('un nouveau jour retire les priorités terminées et décoche la liste', () => {
  const { tasks, store, clock } = createTestApp();
  const a = tasks.add('A');
  const b = tasks.add('B');
  tasks.promote(a.id);
  tasks.promote(b.id);
  tasks.toggleDone(a.id);
  tasks.setCheck('phone', true);
  clock.advance(24 * 3600000);
  assert.equal(tasks.rollover(), true);
  assert.deepEqual(store.getState().top, [b.id]);
  assert.deepEqual(store.getState().checks, {});
  assert.equal(tasks.rollover(), false);
});

test('les données sont enregistrées dans le stockage', () => {
  const { tasks, storage } = createTestApp();
  tasks.add('Persistante');
  assert.equal(storage.load('test').tasks[0].title, 'Persistante');
});
