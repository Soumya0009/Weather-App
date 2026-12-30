import { useEffect, useState } from "react";
import WeatherIcon from "./WeatherIcon";
import { describeWeather } from "../utils/format";
import { mapsUrl } from "../utils/maps";

const SCALE = 3;
const clamp = (v) => Math.min(100 - 100 / SCALE, Math.max(0, v));

function WorldMap({ lat, lon, weather }) {
  const [zoom, setZoom] = useState(false);
  // show the whole world first, then fly to the location
  useEffect(() => {
    const timer = setTimeout(() => setZoom(true), 900);
    return () => clearTimeout(timer);
  }, []);

  const x = ((lon + 180) / 360) * 100;
  const y = ((90 - lat) / 180) * 100;
  const s = zoom ? SCALE : 1;
  const left = zoom ? clamp(x - 50 / SCALE) : 0;
  const top = zoom ? clamp(y - 50 / SCALE) : 0;
  const [label] = describeWeather(weather.weather_code);
  const text = `${label}, ${Math.round(weather.temperature_2m)}°C`;

  return (
    <div className="worldmap">
      <div className="map-frame">
        <img src="/earth-day.jpg" alt="World map" style={{ transform: `scale(${s}) translate(${-left}%, ${-top}%)` }} />
        <a className="map-marker" href={mapsUrl(lat, lon)} target="_blank" rel="noreferrer"
          aria-label={`${text}. Open in Google Maps`} style={{ left: `${(x - left) * s}%`, top: `${(y - top) * s}%` }}>
          <span className="map-icon"><WeatherIcon code={weather.weather_code} isDay={weather.is_day} /></span>
          <span className="map-label">{text}</span>
        </a>
      </div>
      <button type="button" className="btn btn-outline-info btn-sm" onClick={() => setZoom((z) => !z)}>
        {zoom ? "Show whole world" : "Zoom to location"}
      </button>
    </div>
  );
}

export default WorldMap;
