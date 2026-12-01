import { searchCities, fetchWeather } from './api.js';
import { describeWeather, windDirectionLabel } from './weathercodes.js';
import { dayName, dayNameShort, fullDate, parseLocal, temp } from './format.js';
import { hourlyChartSvg } from './chart.js';

const STORAGE_KEY = 'remike-weather:lastPlace';

/** Kota bawaan kalau belum pernah mencari (markas Remike Dev). */
const DEFAULT_PLACE = {
  name: 'Kota Tangerang',
  latitude: -6.17806,
  longitude: 106.63,
  admin1: 'Provinsi Banten',
  country: 'Indonesia',
  timezone: 'Asia/Jakarta',
};

const QUICK_CITIES = ['Jakarta', 'Tangerang', 'Bandung', 'Surabaya', 'Medan', 'Denpasar'];

const els = {
  form: document.querySelector('#search-form'),
  input: document.querySelector('#search-input'),
  results: document.querySelector('#search-results'),
  chips: document.querySelector('#quick-chips'),
  status: document.querySelector('#status'),
  errorBox: document.querySelector('#error-box'),
  errorText: document.querySelector('#error-text'),
  retry: document.querySelector('#retry-btn'),
  content: document.querySelector('#content'),
  placeName: document.querySelector('#place-name'),
  placeMeta: document.querySelector('#place-meta'),
  currentTemp: document.querySelector('#current-temp'),
  currentDesc: document.querySelector('#current-desc'),
  feels: document.querySelector('#stat-feels'),
  humidity: document.querySelector('#stat-humidity'),
  wind: document.querySelector('#stat-wind'),
  windDir: document.querySelector('#stat-winddir'),
  hourly: document.querySelector('#hourly-chart'),
  daily: document.querySelector('#daily-list'),
};

/** @type {import('./api.js').Place} */
let currentPlace = loadSavedPlace() ?? DEFAULT_PLACE;
let searchTimer = null;
let searchSeq = 0;

function loadSavedPlace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const place = JSON.parse(raw);
    if (typeof place?.latitude !== 'number' || typeof place?.longitude !== 'number') return null;
    return place;
  } catch {
    return null;
  }
}

function savePlace(place) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(place));
  } catch {
    // localStorage penuh/diblokir — aplikasi tetap jalan tanpa menyimpan.
  }
}

function setStatus(text) {
  els.status.textContent = text;
}

function showError(message) {
  els.errorText.textContent = message;
  els.errorBox.hidden = false;
}

function hideError() {
  els.errorBox.hidden = true;
}

function closeResults() {
  els.results.hidden = true;
  els.results.innerHTML = '';
  els.input.setAttribute('aria-expanded', 'false');
}

/** Muat dan tampilkan cuaca untuk satu lokasi. */
async function loadPlace(place) {
  currentPlace = place;
  closeResults();
  hideError();
  setStatus(`Memuat cuaca ${place.name}…`);
  try {
    const weather = await fetchWeather(place);
    render(place, weather);
    savePlace(place);
    setStatus('');
  } catch (err) {
    setStatus('');
    showError(err instanceof Error ? err.message : 'Terjadi kesalahan tak terduga.');
  }
}

function render(place, weather) {
  const { current, hourly, daily } = weather;
  const desc = describeWeather(current.weather_code);
  const now = parseLocal(current.time);

  els.placeName.textContent = [place.name, place.admin1].filter(Boolean).join(', ');
  els.placeMeta.textContent = `${dayName(current.time)}, ${fullDate(current.time)} · pukul ${String(
    now.getHours(),
  ).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')} waktu setempat`;
  els.currentTemp.textContent = temp(current.temperature_2m);
  els.currentDesc.textContent = `${desc.icon} ${desc.label}`;
  els.feels.textContent = temp(current.apparent_temperature);
  els.humidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  els.wind.textContent = `${Math.round(current.wind_speed_10m)} km/jam`;
  els.windDir.textContent = windDirectionLabel(current.wind_direction_10m);

  // Suhu per jam untuk hari pertama prakiraan (= hari ini di lokasi itu).
  const today = daily.time[0];
  const points = [];
  hourly.time.forEach((t, i) => {
    if (t.startsWith(today)) points.push({ time: t, value: hourly.temperature_2m[i] });
  });
  const isToday = current.time.startsWith(today);
  els.hourly.innerHTML = hourlyChartSvg(points, isToday ? now.getHours() : -1);

  // Prakiraan 7 hari.
  els.daily.innerHTML = daily.time
    .map((date, i) => {
      const d = describeWeather(daily.weather_code[i]);
      const rain = daily.precipitation_probability_max?.[i];
      const rainText = rain == null ? '—' : `${Math.round(rain)}%`;
      const label = i === 0 ? 'Hari ini' : `${dayNameShort(date)}, ${parseLocal(date).getDate()}`;
      return `
      <li class="daily-row">
        <span class="daily-day">${label}</span>
        <span class="daily-desc"><span aria-hidden="true">${d.icon}</span> ${d.label}</span>
        <span class="daily-rain" title="Peluang hujan">💧 ${rainText}</span>
        <span class="daily-temps"><span class="t-min">${temp(daily.temperature_2m_min[i])}</span> / <strong>${temp(daily.temperature_2m_max[i])}</strong></span>
      </li>`;
    })
    .join('');

  els.content.hidden = false;
}

/** Tampilkan daftar hasil pencarian kota. */
function renderResults(places) {
  if (places.length === 0) {
    els.results.innerHTML = '<li class="result-empty">Kota tidak ditemukan. Coba ejaan lain.</li>';
    els.results.hidden = false;
    els.input.setAttribute('aria-expanded', 'true');
    return;
  }
  els.results.innerHTML = places
    .map((p, i) => {
      const meta = [p.admin1, p.country].filter(Boolean).join(', ');
      return `<li><button type="button" class="result-item" data-idx="${i}" role="option">${p.name}<span class="result-meta">${meta}</span></button></li>`;
    })
    .join('');
  els.results.hidden = false;
  els.input.setAttribute('aria-expanded', 'true');
  els.results.querySelectorAll('.result-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const place = places[Number(btn.dataset.idx)];
      els.input.value = place.name;
      loadPlace(place);
    });
  });
}

async function runSearch(query) {
  const seq = ++searchSeq;
  if (query.trim().length < 2) {
    closeResults();
    return;
  }
  try {
    const places = await searchCities(query.trim());
    if (seq !== searchSeq) return; // hasil lama, abaikan
    renderResults(places);
  } catch (err) {
    if (seq !== searchSeq) return;
    closeResults();
    showError(err instanceof Error ? err.message : 'Pencarian gagal.');
  }
}

// --- Event wiring ---

els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const first = els.results.querySelector('.result-item');
  if (first && !els.results.hidden) {
    first.click();
  } else {
    runSearch(els.input.value);
  }
});

els.input.addEventListener('input', () => {
  hideError();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => runSearch(els.input.value), 350);
});

els.input.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeResults();
});

document.addEventListener('click', (e) => {
  if (!els.form.contains(e.target)) closeResults();
});

els.retry.addEventListener('click', () => loadPlace(currentPlace));

// Chip kota populer: jalan lewat pencarian yang sama agar koordinat selalu segar.
QUICK_CITIES.forEach((city) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip';
  btn.textContent = city;
  btn.addEventListener('click', async () => {
    hideError();
    setStatus(`Memuat cuaca ${city}…`);
    try {
      const places = await searchCities(city);
      const match =
        places.find((p) => p.country === 'Indonesia' && p.name.toLowerCase().includes(city.toLowerCase())) ??
        places[0];
      if (!match) throw new Error(`Kota ${city} tidak ditemukan.`);
      els.input.value = match.name;
      loadPlace(match);
    } catch (err) {
      setStatus('');
      showError(err instanceof Error ? err.message : 'Terjadi kesalahan tak terduga.');
    }
  });
  els.chips.appendChild(btn);
});

// Muat kota terakhir (atau bawaan) saat halaman dibuka.
loadPlace(currentPlace);
