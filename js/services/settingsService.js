/**
 * Réglages simples. Les durées du minuteur sont gérées par timerService,
 * car les changer agit aussi sur le minuteur en cours.
 */
export function createSettingsService(store) {
  return {
    get: () => store.getState().settings,
    setSound(enabled) {
      store.update((s) => {
        s.settings.sound = Boolean(enabled);
      });
    },
  };
}
