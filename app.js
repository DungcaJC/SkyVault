/* ============================================
   SKYVAULT — app.js
   Fetches live weather from OpenWeatherMap API
   Free API key demo — replace with your own:
   https://openweathermap.org/api
   ============================================ */

// ─── CONFIG ──────────────────────────────────
// NOTE: For production, never expose API keys in client-side JS.
// Use a backend proxy. This demo key is for illustration only.
const API_KEY  = 'demo';                         // ← Replace with your free key
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const UNITS    = 'metric';                        // 'imperial' for °F

// ─── DOM REFS ────────────────────────────────
const cityInput   = document.getElementById('cityInput');
const searchBtn   = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weather-card');
const skeleton    = document.getElementById('skeleton');
const errorMsg    = document.getElementById('error-msg');

// ─── WEATHER EMOJI MAP ───────────────────────
function getWeatherEmoji(id) {
  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 600) return '🌧️';
  if (id >= 600 && id < 700) return '❄️';
  if (id >= 700 && id < 800) return '🌫️';
  if (id === 800)             return '☀️';
  if (id === 801)             return '🌤️';
  if (id >= 802 && id < 900) return '☁️';
  return '🌡️';
}

// ─── FORMAT HELPERS ──────────────────────────
const fmt = {
  temp:    c  => `${Math.round(c)}°C`,
  speed:   ms => `${(ms * 3.6).toFixed(1)} km/h`,
  vis:     m  => m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`,
  time:    ts => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  now:     ()  => new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
};

// ─── SHOW / HIDE HELPERS ─────────────────────
function showSkeleton()  {
  skeleton.classList.remove('hidden');
  weatherCard.classList.add('hidden');
  errorMsg.classList.add('hidden');
}

function hideSkeleton()  { skeleton.classList.add('hidden'); }

function showError(msg)  {
  hideSkeleton();
  weatherCard.classList.add('hidden');
  errorMsg.textContent = `⚠ ${msg}`;
  errorMsg.classList.remove('hidden');
}

function hideError()     { errorMsg.classList.add('hidden'); }

// ─── POPULATE CARD ───────────────────────────
function renderWeather(data) {
  document.getElementById('city-name').textContent   = data.name;
  document.getElementById('country').textContent     = data.sys.country;
  document.getElementById('weather-icon').textContent = getWeatherEmoji(data.weather[0].id);
  document.getElementById('temp').textContent        = fmt.temp(data.main.temp);
  document.getElementById('feels-like').textContent  = `Feels like ${fmt.temp(data.main.feels_like)}`;
  document.getElementById('description').textContent = data.weather[0].description;
  document.getElementById('humidity').textContent    = `${data.main.humidity}%`;
  document.getElementById('wind').textContent        = fmt.speed(data.wind.speed);
  document.getElementById('visibility').textContent  = fmt.vis(data.visibility);
  document.getElementById('pressure').textContent    = `${data.main.pressure} hPa`;
  document.getElementById('timestamp').textContent   = `Updated: ${fmt.now()}`;

  hideSkeleton();
  weatherCard.classList.remove('hidden');
  // Re-trigger animation
  weatherCard.style.animation = 'none';
  void weatherCard.offsetHeight; // reflow
  weatherCard.style.animation = '';
}

// ─── FALLBACK DEMO DATA (no real API key) ────
function useDemoData(city) {
  const demos = {
    london:  { name:'London',   sys:{country:'GB'}, main:{temp:14,feels_like:12,humidity:72,pressure:1012}, weather:[{id:803,description:'broken clouds'}], wind:{speed:5.2}, visibility:10000 },
    tokyo:   { name:'Tokyo',    sys:{country:'JP'}, main:{temp:22,feels_like:21,humidity:60,pressure:1018}, weather:[{id:800,description:'clear sky'}],     wind:{speed:3.1}, visibility:10000 },
    manila:  { name:'Manila',   sys:{country:'PH'}, main:{temp:34,feels_like:39,humidity:80,pressure:1005}, weather:[{id:500,description:'light rain'}],    wind:{speed:4.5}, visibility:8000  },
    paris:   { name:'Paris',    sys:{country:'FR'}, main:{temp:18,feels_like:17,humidity:65,pressure:1015}, weather:[{id:801,description:'few clouds'}],    wind:{speed:4.0}, visibility:10000 },
    sydney:  { name:'Sydney',   sys:{country:'AU'}, main:{temp:26,feels_like:25,humidity:55,pressure:1020}, weather:[{id:800,description:'clear sky'}],     wind:{speed:6.0}, visibility:10000 },
    newyork: { name:'New York', sys:{country:'US'}, main:{temp:19,feels_like:18,humidity:58,pressure:1016}, weather:[{id:802,description:'scattered clouds'}], wind:{speed:5.5}, visibility:9000 },
  };
  const key = city.toLowerCase().replace(/\s/g,'');
  return demos[key] || { name:city, sys:{country:'??'}, main:{temp:21,feels_like:20,humidity:62,pressure:1013}, weather:[{id:800,description:'clear sky'}], wind:{speed:4.0}, visibility:10000 };
}

// ─── FETCH WEATHER ───────────────────────────
async function fetchWeather(city) {
  if (!city.trim()) return;

  showSkeleton();

  // If using real API key, call live endpoint
  if (API_KEY !== 'demo') {
    try {
      const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}`;
      const res  = await fetch(url);

      if (res.status === 404) { showError(`City "${city}" not found. Try another name.`); return; }
      if (res.status === 401) { showError('Invalid API key. Get a free one at openweathermap.org'); return; }
      if (!res.ok)            { showError(`Request failed (${res.status}). Please try again.`);  return; }

      const data = await res.json();
      renderWeather(data);
    } catch (err) {
      showError('Network error — check your connection and try again.');
      console.error('Weather fetch error:', err);
    }
  } else {
    // Demo mode — simulate network delay, use fallback data
    await new Promise(r => setTimeout(r, 900));
    hideError();
    renderWeather(useDemoData(city));
  }
}

// ─── EVENT LISTENERS ─────────────────────────
searchBtn.addEventListener('click', () => fetchWeather(cityInput.value));

cityInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchWeather(cityInput.value);
});

// ─── INIT — load a default city on page load ──
window.addEventListener('DOMContentLoaded', () => {
  cityInput.value = 'Manila';
  fetchWeather('Manila');
});
