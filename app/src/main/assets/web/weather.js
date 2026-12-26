// Forecast from Open-Meteo (free, no account). Only the city's position is sent.
import { iso } from './engine.js';
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const words = c => c === 0 ? 'clear' : c <= 2 ? 'mostly clear' : c === 3 ? 'cloudy' : c <= 48 ? 'foggy' : c <= 57 ? 'drizzle' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'showers' : 'storms';

export async function forecast(city) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&hourly=apparent_temperature,temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=16`;
  const r = await fetch(u, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('forecast ' + r.status);
  return read(await r.json());
}
export function read(j) {
  const days = {};
  j.daily.time.forEach((date, k) => {
    const h = j.hourly, at = (a, b, key) => h.time.map((t, n) => [t, h[key][n]]).filter(([t, v]) => t.startsWith(date) && +t.slice(11, 13) >= a && +t.slice(11, 13) <= b && v !== null).map(x => x[1]);
    const noon = at(10, 17, 'apparent_temperature'), early = at(7, 9, 'apparent_temperature'), late = at(18, 22, 'apparent_temperature');
    if (!noon.length || j.daily.temperature_2m_max[k] === null) return;
    const codes = at(9, 20, 'weather_code').sort((a, b) => a - b);
    days[date] = {
      day: mean(noon) * .75 + (mean(early) ?? mean(noon)) * .25, eve: mean(late) ?? mean(noon), min: j.daily.temperature_2m_min[k], max: j.daily.temperature_2m_max[k],
      rain: Math.max(0, ...at(8, 21, 'precipitation_probability')), text: words(codes[Math.floor(codes.length * .6)] ?? 0)
    };
    if (days[date].rain >= 50 && !/rain|showers|storms|drizzle|snow/.test(days[date].text)) days[date].text = 'rain likely';
  });
  return { at: Date.now(), today: iso(new Date()), days };
}
export async function findCity(name) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5`, { signal: AbortSignal.timeout(12000) });
  return ((await r.json()).results || []).map(c => ({ name: c.name, where: [c.admin1, c.country].filter(Boolean).join(', '), lat: c.latitude, lon: c.longitude }));
}
