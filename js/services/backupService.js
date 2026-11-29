import { todayKey } from '../core/dates.js';

export const APP_ID = 'ma-journee-focus';

/**
 * Sauvegarde : export / import d'un fichier JSON et remise à zéro.
 * Les dépendances de schéma sont injectées pour rester testables.
 */
export function createBackupService(store, { migrate, createInitialState, clock = Date.now }) {
  const today = () => todayKey(clock());

  return {
    fileName: () => `${APP_ID}-${today()}.json`,

    exportJson() {
      return JSON.stringify({ app: APP_ID, exportedAt: new Date(clock()).toISOString(), data: store.getState() }, null, 2);
    },

    /** @returns {number} nombre de tâches importées */
    importJson(text) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error("Ce fichier n'est pas une sauvegarde valide.");
      }
      const data = parsed?.app === APP_ID ? parsed.data : parsed;
      const state = migrate(data, today());
      if (!state) throw new Error("Ce fichier n'est pas une sauvegarde de Ma journée focus.");
      state.timer = { ...state.timer, running: false, endsAt: 0, segmentStart: 0 };
      store.replace(state);
      return state.tasks.length;
    },

    resetAll() {
      store.replace(createInitialState(today()));
    },
  };
}
