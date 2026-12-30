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

// Headlines from Google News RSS. Browsers can't read it directly (CORS),
// so "/news-rss" is answered by netlify/functions/news-rss.mts on the live site
// and by the proxy in vite.config.js during local development.
const cache = new Map();

// GNews stories come with pictures. Returns [] if there is no key or the daily limit is used up.
async function pictureNews(area, signal) {
  const params = new URLSearchParams({ q: area, lang: "en", max: "10", sortby: "publishedAt" });
  const res = await fetch(`/news-api?${params}`, { signal });
  if (!res.ok) return [];
  const { articles = [] } = await res.json();
  return articles.map((a) => ({ url: a.url, title: a.title, domain: a.source?.name ?? "", image: a.image, date: new Date(a.publishedAt) }));
}

export async function fetchHeadlines(area, signal) {
  const hit = cache.get(area);
  if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.items;
  const withPictures = await pictureNews(area, signal).catch((e) => {
    if (e.name === "AbortError") throw e;
    return [];
  });
  if (withPictures.length) {
    cache.set(area, { at: Date.now(), items: withPictures });
    return withPictures;
  }
  const params = new URLSearchParams({
    q: `${area} when:30d`, hl: "en-US", gl: "US", ceid: "US:en",
  });
  const res = await fetch(`/news-rss?${params}`, { signal });
  if (!res.ok) throw new Error(`News service error (${res.status})`);
  const xml = new DOMParser().parseFromString(await res.text(), "text/xml");
  // a host without the proxy answers with the app's own page instead of a feed
  if (!xml.querySelector("rss")) throw new Error("News proxy is not set up");
  const items = [...xml.querySelectorAll("item")].map((item) => {
    const text = (tag) => item.querySelector(tag)?.textContent ?? "";
    const source = text("source");
    return { url: text("link"), title: text("title").replace(` - ${source}`, ""), domain: source, date: new Date(text("pubDate")) };
  });
  // Magzter entries are pages of a printed newspaper, mostly not about the place
  items.splice(0, items.length, ...items.filter((n) => n.domain !== "Magzter"));
  items.sort((a, b) => b.date - a.date); // newest first
  items.splice(20);
  cache.set(area, { at: Date.now(), items });
  return items;
}
