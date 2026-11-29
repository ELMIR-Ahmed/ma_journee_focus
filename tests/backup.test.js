import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp } from './helpers.js';
import { migrate, SCHEMA_VERSION } from '../js/core/schema.js';

test('export puis import redonne les mêmes tâches', () => {
  const first = createTestApp();
  first.tasks.add('A');
  first.tasks.toggleDone(first.tasks.add('B').id);
  const json = first.backup.exportJson();

  const second = createTestApp();
  assert.equal(second.backup.importJson(json), 2);
  assert.deepEqual(second.store.getState().tasks.map((t) => t.title), ['A', 'B']);
});

test('un fichier invalide est refusé sans rien changer', () => {
  const { backup, tasks, store } = createTestApp();
  tasks.add('Garde-moi');
  assert.throws(() => backup.importJson('pas du json'), /pas une sauvegarde valide/);
  assert.throws(() => backup.importJson('{"foo":1}'), /pas une sauvegarde/);
  assert.equal(store.getState().tasks.length, 1);
});

test('le minuteur importé est toujours arrêté', () => {
  const first = createTestApp();
  const t = first.tasks.add('A');
  first.timer.startTask(t.id);
  const second = createTestApp();
  second.backup.importJson(first.backup.exportJson());
  assert.equal(second.store.getState().timer.running, false);
});

test('tout effacer remet l’application à zéro', () => {
  const { backup, tasks, store } = createTestApp();
  tasks.add('A');
  backup.resetAll();
  assert.equal(store.getState().tasks.length, 0);
});

test('la migration rejette une version future et nettoie les valeurs', () => {
  assert.equal(migrate({ version: SCHEMA_VERSION + 1 }, '2026-11-28'), null);
  assert.equal(migrate(null, '2026-11-28'), null);
  const state = migrate({
    version: 1,
    tasks: [{ id: 'a', title: 'Ok', spent: -5 }, { id: 'b' }, 'nimporte'],
    top: ['a', 'a', 'inconnu'],
    settings: { focusMin: 9999 },
  }, '2026-11-28');
  assert.equal(state.tasks.length, 1);
  assert.equal(state.tasks[0].spent, 0);
  assert.deepEqual(state.top, ['a']);
  assert.equal(state.settings.focusMin, 25);
});
