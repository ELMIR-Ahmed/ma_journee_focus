/**
 * Outils de dates. Un « jour » est représenté par une clé texte "AAAA-MM-JJ"
 * dans le fuseau horaire local de l'utilisateur.
 */

const pad = (n) => String(n).padStart(2, '0');

/** @param {Date} date @returns {string} */
export function toDayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** @param {number} [now] horodatage en ms @returns {string} */
export function todayKey(now = Date.now()) {
  return toDayKey(new Date(now));
}

/** Décale une clé de jour de `delta` jours (négatif = passé). */
export function shiftDay(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  return toDayKey(new Date(y, m - 1, d + delta));
}

function parseDayKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

/** 1 500 000 ms → "25 min", 5 400 000 → "1 h 30". */
export function formatDuration(ms) {
  if (!ms || ms <= 0) return '0 min';
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${pad(minutes % 60)}`;
}

/** 90 000 ms → "01:30". */
export function formatClock(ms) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

/** "Aujourd'hui", "Hier" ou "jeudi 26 novembre". */
export function formatDayLabel(key, today) {
  if (key === today) return "Aujourd'hui";
  if (key === shiftDay(today, -1)) return 'Hier';
  return parseDayKey(key).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** "jeu. 26". */
export function formatShortDay(key) {
  return parseDayKey(key).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
}

/** "samedi 28 novembre". */
export function formatLongDate(now = Date.now()) {
  return new Date(now).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}
