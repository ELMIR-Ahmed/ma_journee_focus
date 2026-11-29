/**
 * Petit carillon doux de fin de minuteur.
 * Les navigateurs n'autorisent le son qu'après une action de l'utilisateur :
 * `unlock()` est appelé au premier clic.
 */
export function createSound() {
  let context = null;

  return {
    unlock() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!context && AudioCtx) context = new AudioCtx();
        context?.resume?.();
      } catch {
        context = null;
      }
    },

    chime() {
      if (!context) return;
      const start = context.currentTime;
      [0, 0.4, 0.8].forEach((offset) => {
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = 'sine';
        osc.frequency.value = 660;
        gain.gain.setValueAtTime(0.15, start + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.35);
        osc.connect(gain).connect(context.destination);
        osc.start(start + offset);
        osc.stop(start + offset + 0.35);
      });
    },
  };
}
