/**
 * Pemetaan kode cuaca WMO (dipakai Open-Meteo) ke label Bahasa Indonesia.
 * Setiap entri: [label, ikon].
 * Kode yang tidak dikenal jatuh ke label umum "Berawan".
 */
const WMO = {
  0: ['Cerah', '☀️'],
  1: ['Sebagian besar cerah', '🌤️'],
  2: ['Berawan sebagian', '⛅'],
  3: ['Mendung', '☁️'],
  45: ['Berkabut', '🌫️'],
  48: ['Berkabut tebal', '🌫️'],
  51: ['Gerimis ringan', '🌦️'],
  53: ['Gerimis', '🌦️'],
  55: ['Gerimis lebat', '🌦️'],
  56: ['Gerimis membeku ringan', '🌧️'],
  57: ['Gerimis membeku lebat', '🌧️'],
  61: ['Hujan ringan', '🌧️'],
  63: ['Hujan', '🌧️'],
  65: ['Hujan lebat', '🌧️'],
  66: ['Hujan membeku ringan', '🌧️'],
  67: ['Hujan membeku lebat', '🌧️'],
  71: ['Salju ringan', '❄️'],
  73: ['Salju', '❄️'],
  75: ['Salju lebat', '❄️'],
  77: ['Butiran salju', '❄️'],
  80: ['Hujan lokal ringan', '🌦️'],
  81: ['Hujan lokal', '🌧️'],
  82: ['Hujan lokal lebat', '🌧️'],
  85: ['Salju lokal ringan', '❄️'],
  86: ['Salju lokal lebat', '❄️'],
  95: ['Badai petir', '⛈️'],
  96: ['Badai petir, hujan es ringan', '⛈️'],
  99: ['Badai petir, hujan es lebat', '⛈️'],
};

/**
 * @param {number} code kode cuaca WMO
 * @returns {{ label: string, icon: string }}
 */
export function describeWeather(code) {
  const entry = WMO[code];
  if (!entry) return { label: 'Berawan', icon: '☁️' };
  return { label: entry[0], icon: entry[1] };
}

/**
 * Arah mata angin dalam Bahasa Indonesia dari derajat arah angin.
 * @param {number} deg 0–360
 * @returns {string}
 */
export function windDirectionLabel(deg) {
  const dirs = [
    'Utara', 'Timur Laut', 'Timur', 'Tenggara',
    'Selatan', 'Barat Daya', 'Barat', 'Barat Laut',
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}
