/**
 * Point d'entrée : crée chaque pièce et les relie entre elles.
 * C'est le seul fichier qui connaît toutes les dépendances
 * (les autres les reçoivent en paramètre).
 */
import { todayKey } from './core/dates.js';
import { createLocalStorage } from './core/storage.js';
import { createStore } from './core/store.js';
import { createInitialState, migrate } from './core/schema.js';

import { createTaskService } from './services/taskService.js';
import { createTimerService } from './services/timerService.js';
import { createHistoryService } from './services/historyService.js';
import { createReviewService } from './services/reviewService.js';
import { createBackupService } from './services/backupService.js';
import { createSettingsService } from './services/settingsService.js';

import { createToast } from './ui/toast.js';
import { createSound } from './ui/sound.js';
import { createTicker } from './ui/ticker.js';
import { createRouter } from './ui/router.js';
import { createSidebar } from './ui/sidebar.js';
import { createTimerBadges } from './ui/timerBadges.js';
import { icon } from './ui/icons.js';

import { createTodayView } from './ui/views/todayView.js';
import { createInboxView } from './ui/views/inboxView.js';
import { createHistoryView } from './ui/views/historyView.js';
import { createReviewView } from './ui/views/reviewView.js';
import { createStatsView } from './ui/views/statsView.js';
import { createSettingsView } from './ui/views/settingsView.js';

const STORAGE_KEY = 'ma-journee-focus:state';
const byId = (id) => document.getElementById(id);

/* ---------- données ---------- */

const clock = () => Date.now();
const storage = createLocalStorage();
const toast = createToast(byId('toast'));

let saveWarningShown = false;
const store = createStore({
  storage,
  key: STORAGE_KEY,
  initialState: migrate(storage.load(STORAGE_KEY), todayKey(clock())) ?? createInitialState(todayKey(clock())),
  onSaveError() {
    if (saveWarningShown) return;
    saveWarningShown = true;
    toast.show("Ton navigateur bloque l'enregistrement : tes données seront perdues à la fermeture. Pense à exporter une sauvegarde.");
  },
});

/* ---------- services ---------- */

const sound = createSound();
const settings = createSettingsService(store);
const tasks = createTaskService(store, clock);
const timer = createTimerService(store, clock, {
  onFinish(mode) {
    if (settings.get().sound) sound.chime();
    toast.show(mode === 'focus' ? `Bravo ! Prends ${settings.get().breakMin} minutes de pause.` : 'Pause terminée. On reprend ?');
  },
});
const history = createHistoryService(store, clock);
const reviews = createReviewService(store, tasks, clock);
const backup = createBackupService(store, { migrate, createInitialState, clock });

/* ---------- interface ---------- */

const ticker = createTicker(500);
const deps = { store, tasks, timer, history, reviews, backup, settings, toast, ticker, clock };

const views = [
  createTodayView(deps),
  createInboxView(deps),
  createHistoryView(deps),
  createReviewView(deps),
  createStatsView(deps),
  createSettingsView(deps),
];

byId('menu-toggle').innerHTML = icon('menu');
byId('guide-link').insertAdjacentHTML('afterbegin', icon('guide'));

const sidebar = createSidebar({ nav: byId('nav'), toggle: byId('menu-toggle'), backdrop: byId('backdrop'), views });
const badges = createTimerBadges([byId('sidebar-timer'), byId('topbar-timer')]);

const router = createRouter({
  outlet: byId('view'),
  views,
  store,
  defaultId: 'today',
  onRoute(view) {
    sidebar.setActive(view.id);
    byId('topbar-title').textContent = view.label;
  },
});

/* ---------- démarrage ---------- */

tasks.rollover();
timer.tick(); // termine un minuteur arrivé à échéance pendant que la page était fermée

ticker.subscribe(() => {
  timer.tick();
  tasks.rollover();
  badges.render(timer.view());
});

document.addEventListener('pointerdown', () => sound.unlock(), { passive: true });
window.addEventListener('storage', (e) => {
  // Une autre fenêtre a modifié les données : on recharge pour rester à jour.
  if (e.key === STORAGE_KEY) window.location.reload();
});

router.start();
badges.render(timer.view());
ticker.start();
