import { useEffect, useState } from "react";
import { fetchHeadlines, forecastAlerts } from "../utils/news";
import { usePlaceName } from "../utils/usePlaceName";

function WeatherNews({ place, weather }) {
  const found = usePlaceName(place.lat, place.lon);
  const name = place.name === "My location" ? found : place.name;
  const town = /^-?\d/.test(name) ? "" : name.split(",").slice(0, 2).join(","); // wait for a real name, not coordinates
  const [news, setNews] = useState({ town: "", items: null });
  const alerts = forecastAlerts(weather);

  useEffect(() => {
    if (!town) return;
    const controller = new AbortController();
    fetchHeadlines(town, controller.signal)
      .then((items) => setNews({ town, items }))
      .catch((e) => e.name !== "AbortError" && setNews({ town, items: undefined }));
    return () => controller.abort();
  }, [town]);

  const items = news.town === town ? news.items : null;

  return (
    <section className="news">
      <h3>Weather alerts and news</h3>
      <ul>
        {alerts.length ? alerts.map((a) => <li key={a}>{a}</li>) : <li>No rough weather in the 7-day forecast.</li>}
      </ul>
      <small>Alerts are worked out from the forecast and are not official warnings.</small>
      <h4>Headlines{town && ` for ${town}`}</h4>
      {items === null && <p>Loading headlines…</p>}
      {items === undefined && <p>Headlines could not be loaded right now.</p>}
      {items?.length === 0 && <p>No recent weather headlines found.</p>}
      <ul>
        {items?.map((n) => (
          <li key={n.url}><a href={n.url} target="_blank" rel="noreferrer">{n.title}</a> <small>({n.domain})</small></li>
        ))}
      </ul>
      {town && (
        <a href={`https://news.google.com/search?q=${encodeURIComponent(`${town} weather`)}`} target="_blank" rel="noreferrer">
          Search Google News
        </a>
      )}
    </section>
  );
}

export default WeatherNews;
