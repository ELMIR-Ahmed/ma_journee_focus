import { downloadText, onAction, ref } from '../dom.js';

const CONFIRM_DELAY = 5000;

/** Réglages : minuteur, son, sauvegarde et remise à zéro. */
export function createSettingsView({ timer, settings, backup, toast }) {
  return {
    id: 'settings',
    label: 'Réglages',
    icon: 'settings',

    mount(root) {
      root.innerHTML = `
        <section class="page page-narrow">
          <header class="page-head">
            <div>
              <h1>Réglages</h1>
              <p class="muted">Tes données sont enregistrées dans ce navigateur, sur cet appareil.</p>
            </div>
          </header>

          <form class="panel form" data-ref="durations">
            <h2 class="section-title">Minuteur</h2>
            <div class="field-row">
              <label>Concentration (minutes)<input id="focus-min" type="number" min="1" max="120" inputmode="numeric" required></label>
              <label>Pause (minutes)<input id="break-min" type="number" min="1" max="120" inputmode="numeric" required></label>
            </div>
            <label class="check"><input type="checkbox" id="sound" data-action="sound"> Jouer un son doux à la fin</label>
            <div><button class="btn btn-primary">Enregistrer</button></div>
          </form>

          <section class="panel form">
            <h2 class="section-title">Sauvegarde</h2>
            <p class="hint">Exporte régulièrement un fichier de sauvegarde. Il sert aussi à passer sur un autre appareil ou navigateur.</p>
            <div class="btn-row btn-row-start">
              <button type="button" class="btn" data-action="export">Exporter mes données</button>
              <label class="btn file-btn">Importer une sauvegarde<input type="file" accept="application/json,.json" data-action="import" class="sr-only"></label>
            </div>
          </section>

          <section class="panel form">
            <h2 class="section-title">Tout effacer</h2>
            <p class="hint">Supprime toutes les tâches, l'historique et les bilans de ce navigateur. Exporte d'abord si tu veux les garder.</p>
            <div><button type="button" class="btn btn-danger" data-action="reset" data-ref="reset">Tout effacer</button></div>
          </section>
        </section>`;

      const form = ref(root, 'durations');
      const focusInput = root.querySelector('#focus-min');
      const breakInput = root.querySelector('#break-min');
      const soundInput = root.querySelector('#sound');
      const resetButton = ref(root, 'reset');
      let confirmTimer = null;

      function update() {
        const s = settings.get();
        if (document.activeElement !== focusInput) focusInput.value = s.focusMin;
        if (document.activeElement !== breakInput) breakInput.value = s.breakMin;
        soundInput.checked = s.sound;
      }

      function armReset() {
        resetButton.textContent = 'Confirmer : tout effacer';
        resetButton.dataset.armed = 'true';
        clearTimeout(confirmTimer);
        confirmTimer = setTimeout(disarmReset, CONFIRM_DELAY);
      }
      function disarmReset() {
        resetButton.textContent = 'Tout effacer';
        delete resetButton.dataset.armed;
      }

      async function importFile(input) {
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        try {
          const count = backup.importJson(await file.text());
          toast.show(`Sauvegarde importée : ${count} tâche${count > 1 ? 's' : ''}.`);
        } catch (error) {
          toast.show(error.message);
        }
      }

      const onSubmit = (e) => {
        e.preventDefault();
        timer.setDurations(focusInput.value, breakInput.value);
        focusInput.blur();
        breakInput.blur();
        update();
        toast.show('Durées enregistrées.');
      };
      form.addEventListener('submit', onSubmit);

      const offClick = onAction(root, 'click', (action) => {
        if (action === 'export') downloadText(backup.fileName(), backup.exportJson());
        if (action === 'reset') {
          if (!resetButton.dataset.armed) return armReset();
          disarmReset();
          backup.resetAll();
          toast.show('Toutes les données ont été effacées.');
        }
      });
      const offChange = onAction(root, 'change', (action, el) => {
        if (action === 'sound') settings.setSound(el.checked);
        if (action === 'import') importFile(el);
      });

      update();
      return {
        update,
        destroy() {
          clearTimeout(confirmTimer);
          offClick();
          offChange();
          form.removeEventListener('submit', onSubmit);
        },
      };
    },
  };
}
