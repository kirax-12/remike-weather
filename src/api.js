/**
 * Klien API Open-Meteo (gratis, tanpa API key).
 * - Geocoding: https://geocoding-api.open-meteo.com/v1/search
 * - Forecast:  https://api.open-meteo.com/v1/forecast
 */

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * @typedef {Object} Place
 * @property {string} name
 * @property {number} latitude
 * @property {number} longitude
 * @property {string} [admin1] provinsi / negara bagian
 * @property {string} [country]
 * @property {string} [timezone]
 */

/**
 * Ambil JSON dengan pesan error yang jelas untuk UI.
 * @param {string} url
 * @returns {Promise<any>}
 */
async function fetchJson(url) {
  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new Error('Tidak bisa terhubung ke server cuaca. Periksa koneksi internet kamu.');
  }
  if (!res.ok) {
    throw new Error(`Server cuaca menjawab dengan error (HTTP ${res.status}). Coba lagi sebentar.`);
  }
  return res.json();
}

/**
 * Cari kota berdasarkan nama.
 * @param {string} query
 * @returns {Promise<Place[]>} maksimal 6 hasil
 */
export async function searchCities(query) {
  const params = new URLSearchParams({
    name: query,
    count: '6',
    language: 'id',
    format: 'json',
  });
  const data = await fetchJson(`${GEOCODING_URL}?${params}`);
  if (!Array.isArray(data.results)) return [];
  return data.results.map((r) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    admin1: r.admin1 ?? '',
    country: r.country ?? '',
    timezone: r.timezone ?? 'auto',
  }));
}

/**
 * Ambil cuaca lengkap untuk satu lokasi: kondisi saat ini,
 * suhu per jam, dan prakiraan 7 hari.
 * @param {Place} place
 * @returns {Promise<{current: object, hourly: object, daily: object, timezone: string}>}
 */
export async function fetchWeather(place) {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: place.timezone && place.timezone !== '' ? place.timezone : 'auto',
    forecast_days: '7',
  });
  const data = await fetchJson(`${FORECAST_URL}?${params}`);
  if (!data.current || !data.daily || !data.hourly) {
    throw new Error('Data cuaca yang diterima tidak lengkap. Coba kota lain.');
  }
  return {
    current: data.current,
    hourly: data.hourly,
    daily: data.daily,
    timezone: data.timezone,
  };
}
