/**
 * Forme des données enregistrées, valeurs par défaut et migrations.
 *
 * Quand le format change : augmenter SCHEMA_VERSION et ajouter une étape
 * dans `migrations` (version N → N+1). Les anciennes données sont alors
 * converties au chargement au lieu d'être perdues.
 */

export const SCHEMA_VERSION = 1;
export const MAX_PRIORITIES = 3;
export const DEFAULT_SETTINGS = Object.freeze({ focusMin: 25, breakMin: 5, sound: true });

/** @typedef {{id:string,title:string,step:string,done:boolean,doneAt:string|null,createdAt:string|null,spent:number,log:Record<string,number>,tomorrow:boolean,archived:boolean}} Task */

export function createInitialState(today) {
  return {
    version: SCHEMA_VERSION,
    day: today,
    tasks: [],
    top: [],
    focusId: null,
    pomos: {},
    checks: {},
    reviews: [],
    settings: { ...DEFAULT_SETTINGS },
    timer: createTimerState(DEFAULT_SETTINGS.focusMin),
  };
}

export function createTimerState(focusMin) {
  return { mode: 'focus', running: false, remaining: focusMin * 60000, endsAt: 0, segmentStart: 0 };
}

/** Étapes de migration : { [version]: (state) => stateVersionSuivante } */
const migrations = {
  // Exemple pour plus tard :
  // 1: (state) => ({ ...state, version: 2, nouveauChamp: [] }),
};

/**
 * Valide et convertit des données brutes (localStorage ou fichier importé).
 * Renvoie un état propre, ou null si les données sont inutilisables.
 */
export function migrate(raw, today) {
  if (!isObject(raw) || !Number.isInteger(raw.version)) return null;
  if (raw.version > SCHEMA_VERSION) return null;

  let state = raw;
  while (state.version < SCHEMA_VERSION) {
    const step = migrations[state.version];
    if (!step) return null;
    state = step(state);
  }
  return normalize(state, today);
}

/* ---------- normalisation : on ne garde que des valeurs valides ---------- */

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const toNumber = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
const toText = (v, max) => String(v ?? '').slice(0, max);
const toDayOrNull = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

function toNumberMap(v) {
  if (!isObject(v)) return {};
  return Object.fromEntries(Object.entries(v).filter(([k, n]) => toDayOrNull(k) && Number.isFinite(n) && n >= 0));
}

function normalizeTask(t) {
  return {
    id: t.id,
    title: toText(t.title, 200),
    step: toText(t.step, 200),
    done: Boolean(t.done),
    doneAt: t.done ? toDayOrNull(t.doneAt) : null,
    createdAt: toDayOrNull(t.createdAt),
    spent: toNumber(t.spent),
    log: toNumberMap(t.log),
    tomorrow: Boolean(t.tomorrow),
    archived: Boolean(t.archived),
  };
}

function normalizeSettings(s) {
  const merged = { ...DEFAULT_SETTINGS, ...(isObject(s) ? s : {}) };
  const clampMin = (v, fallback) => (Number.isInteger(v) && v >= 1 && v <= 120 ? v : fallback);
  return {
    focusMin: clampMin(merged.focusMin, DEFAULT_SETTINGS.focusMin),
    breakMin: clampMin(merged.breakMin, DEFAULT_SETTINGS.breakMin),
    sound: Boolean(merged.sound),
  };
}

function normalizeTimer(t, settings) {
  const fallback = createTimerState(settings.focusMin);
  if (!isObject(t)) return fallback;
  const running = Boolean(t.running) && toNumber(t.endsAt) > 0;
  return {
    mode: t.mode === 'break' ? 'break' : 'focus',
    running,
    remaining: toNumber(t.remaining) || fallback.remaining,
    endsAt: running ? t.endsAt : 0,
    segmentStart: running ? toNumber(t.segmentStart) : 0,
  };
}

function normalize(s, today) {
  const tasks = (Array.isArray(s.tasks) ? s.tasks : [])
    .filter((t) => isObject(t) && typeof t.id === 'string' && typeof t.title === 'string' && t.title.trim())
    .map(normalizeTask);
  const ids = new Set(tasks.map((t) => t.id));
  const settings = normalizeSettings(s.settings);

  return {
    version: SCHEMA_VERSION,
    day: toDayOrNull(s.day) ?? today,
    tasks,
    top: [...new Set(Array.isArray(s.top) ? s.top : [])].filter((id) => ids.has(id)).slice(0, MAX_PRIORITIES),
    focusId: ids.has(s.focusId) ? s.focusId : null,
    pomos: toNumberMap(s.pomos),
    checks: isObject(s.checks) ? Object.fromEntries(Object.entries(s.checks).map(([k, v]) => [k, Boolean(v)])) : {},
    reviews: (Array.isArray(s.reviews) ? s.reviews : [])
      .filter((r) => isObject(r) && toDayOrNull(r.date))
      .map((r) => ({ date: r.date, text: toText(r.text, 2000), tomorrow: toText(r.tomorrow, 200) })),
    settings,
    timer: normalizeTimer(s.timer, settings),
  };
}
