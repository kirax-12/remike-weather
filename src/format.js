/**
 * Format tanggal & angka untuk tampilan Bahasa Indonesia.
 * Tanggal dari Open-Meteo berbentuk ISO lokal ("2026-12-01T14:00"),
 * jadi di-parse manual agar tidak bergeser zona waktu.
 */

/**
 * @param {string} iso "YYYY-MM-DD" atau "YYYY-MM-DDTHH:MM"
 * @returns {Date} Date lokal sesuai komponen string
 */
export function parseLocal(iso) {
  const [datePart, timePart = '00:00'] = iso.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });
const dayShortFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short' });
const dateFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** @param {string} iso @returns {string} mis. "Selasa" */
export function dayName(iso) {
  return dayFmt.format(parseLocal(iso));
}

/** @param {string} iso @returns {string} mis. "Sel" */
export function dayNameShort(iso) {
  return dayShortFmt.format(parseLocal(iso));
}

/** @param {string} iso @returns {string} mis. "1 Desember 2026" */
export function fullDate(iso) {
  return dateFmt.format(parseLocal(iso));
}

/** @param {string} iso @returns {string} mis. "14.00" */
export function hourLabel(iso) {
  const d = parseLocal(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  return `${hh}.00`;
}

/** @param {number} n @returns {string} suhu dibulatkan, mis. "29°" */
export function temp(n) {
  return `${Math.round(n)}°`;
}
