import { HOT_C, WINDY_KMH } from "./scene";

const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString([], { weekday: "long", timeZone: "UTC" });

// Alerts worked out from the forecast. These are not official warnings.
export function forecastAlerts({ current, daily }) {
  const out = [];
  const first = (values, test) => daily.time.findIndex((_, i) => test(values[i]));
  const check = (values, test, text) => {
    const i = first(values, test);
    if (i >= 0) out.push(text(i === 0 ? "today" : `on ${day(daily.time[i])}`, Math.round(values[i])));
  };
  if (current.temperature_2m < 0) out.push("It is below freezing now. Watch for ice.");
  check(daily.temperature_2m_min, (t) => t < 0, (when, t) => `Freezing weather ${when}: low of ${t}°C.`);
  check(daily.temperature_2m_max, (t) => t >= HOT_C, (when, t) => `Hot ${when}: up to ${t}°C. Drink water and avoid the midday sun.`);
  check(daily.wind_speed_10m_max, (w) => w >= WINDY_KMH, (when, w) => `Windy ${when}: up to ${w} km/h.`);
  check(daily.weather_code, (c) => c >= 95, (when) => `Thunderstorms expected ${when}.`);
  check(daily.precipitation_probability_max, (p) => p >= 70, (when, p) => `Rain likely ${when} (${p}% chance).`);
  return out;
}

// Headlines from GDELT (no key). It limits requests, so results are kept for 30 minutes.
const cache = new Map();

export async function fetchHeadlines(town, signal) {
  const hit = cache.get(town);
  if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.items;
  const params = new URLSearchParams({
    query: `"${town}" (weather OR rain OR storm OR heatwave OR snow OR cyclone OR fog) sourcelang:english`,
    mode: "ArtList", format: "json", maxrecords: "6", timespan: "7d", sort: "DateDesc",
  });
  const res = await fetch(`https://api.gdeltproject.org/api/v2/doc/doc?${params}`, { signal });
  if (!res.ok) throw new Error("News service busy");
  const items = (await res.json()).articles ?? [];
  cache.set(town, { at: Date.now(), items });
  return items;
}
