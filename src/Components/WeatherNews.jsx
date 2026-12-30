import { useEffect, useState } from "react";
import { fetchHeadlines, forecastAlerts } from "../utils/news";
import PlaceInfo from "./PlaceInfo";
import { usePlaceName } from "../utils/usePlaceName";

function WeatherNews({ place, weather }) {
  const found = usePlaceName(place.lat, place.lon);
  const name = place.name === "My location" ? found : place.name;
  const town = /^-?\d/.test(name) ? "" : name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(",").slice(0, 2).join(","); // wait for a real name, not coordinates
  const [news, setNews] = useState({ town: "", items: null });
  const alerts = forecastAlerts(weather);

  useEffect(() => {
    if (!town) return;
    const controller = new AbortController();
    const [city, state] = town.split(",").map((part) => part.trim());
    // a small town may have no headlines of its own, so then show its state's
    fetchHeadlines(`"${city}"`, controller.signal)
      .then(async (items) => {
        if (items.length || !state) return setNews({ town, items, area: city });
        setNews({ town, items: await fetchHeadlines(state, controller.signal), area: state });
      })
      .catch((e) => e.name !== "AbortError" && setNews({ town, items: undefined }));
    return () => controller.abort();
  }, [town]);

  const items = news.town === town ? news.items : null;

  const pictures = items?.filter((n) => n.image) ?? [];
  const [lead, ...others] = pictures;
  const hide = (e) => { e.currentTarget.style.display = "none"; };
  const picture = (n, className) => (
    <img src={n.image} alt="" className={className} loading="lazy" referrerPolicy="no-referrer" onError={hide} />
  );

  return (
    <section className="news">
      <h3>Weather alerts and local news</h3>
      <ul>
        {alerts.length ? alerts.map((a) => <li key={a}>{a}</li>) : <li>No rough weather in the 7-day forecast.</li>}
      </ul>
      <small>Alerts are worked out from the forecast and are not official warnings.</small>
      {town && <PlaceInfo town={town} />}
      <h4>Latest news{items && ` for ${news.area}`}</h4>
      {items === null && <p>Loading headlines…</p>}
      {items === undefined && <p>Headlines could not be loaded right now.</p>}
      {items?.length === 0 && <p>No news found for this place in the last 30 days.</p>}
      {items?.length > 0 && !lead && (
        <p><small>Story pictures are unavailable: the picture news service (GNews) returned nothing. Check your key and connection.</small></p>
      )}
      {lead && (
        <a className="news-banner" href={lead.url} target="_blank" rel="noreferrer">
          {picture(lead)}
          <span>{lead.title}</span>
        </a>
      )}
      {others.length > 0 && (
        <div className="news-gallery">
          {others.map((n) => (
            <a key={n.url} href={n.url} target="_blank" rel="noreferrer" title={n.title} aria-label={n.title}>{picture(n)}</a>
          ))}
        </div>
      )}
      <ul>
        {items?.map((n) => (
          <li key={n.url} className="news-item">
            {n.image && picture(n, "news-thumb")}<a href={n.url} target="_blank" rel="noreferrer">{n.title}</a> <small>({n.domain}{!isNaN(n.date) && `, ${n.date.toLocaleDateString(undefined, { day: "numeric", month: "short" })}`})</small></li>
        ))}
      </ul>
      {town && (
        <a href={`https://news.google.com/search?q=${encodeURIComponent(town)}`} target="_blank" rel="noreferrer">
          More news on Google News
        </a>
      )}
      {town && (
        <a className="btn btn-outline-info btn-sm ms-3" href={`https://www.google.com/search?q=${encodeURIComponent(town)}`}
          target="_blank" rel="noreferrer">
          Search Google for {town}
        </a>
      )}
    </section>
  );
}

export default WeatherNews;
