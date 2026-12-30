import { useEffect, useState } from "react";
import { getAstro } from "./utils/astro";
import { compass } from "./utils/format";
import Globe from "./Components/Globe";
import WorldMap from "./Components/WorldMap";
import SkyView from "./Components/SkyView";

function SunTimes({ lat, lon, timezone, utcOffset, weather, countryCode }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const a = getAstro(now, lat, lon, utcOffset);

  const fmt = (t) =>
    t ? t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: timezone }) : "None today";
  const hours =
    a.dayLength === null
      ? "--"
      : `${Math.floor(Math.round(a.dayLength / 60000) / 60)}h ${Math.round(a.dayLength / 60000) % 60}m`;
  const where = (p) => `${p.altitude.toFixed(1)}° high, ${p.azimuth.toFixed(0)}° ${compass(p.azimuth)}`;

  return (
    <>
      <Globe lat={lat} lon={lon} timezone={timezone} weather={weather} />
      <WorldMap lat={lat} lon={lon} weather={weather} />
      {/* key: a new place always starts on the live sky */}
      <SkyView key={`${lat},${lon}`} astro={a} weather={weather} lat={lat} lon={lon} timezone={timezone} countryCode={countryCode} />

      <dl className="astro-list">
        <div><dt>🌅 Sunrise</dt><dd>{fmt(a.sunrise)}</dd></div>
        <div><dt>🌇 Sunset</dt><dd>{fmt(a.sunset)}</dd></div>
        <div><dt>Day length</dt><dd>{hours}</dd></div>
        <div><dt>Moon phase</dt><dd>{a.phaseName}, {Math.round(a.fraction * 100)}% lit</dd></div>
        <div><dt>Moonrise</dt><dd>{fmt(a.moonrise)}</dd></div>
        <div><dt>Moonset</dt><dd>{fmt(a.moonset)}</dd></div>
        <div><dt>Sun now</dt><dd>{where(a.sunPos)}</dd></div>
        <div><dt>Moon now</dt><dd>{where(a.moonPos)}</dd></div>
      </dl>
    </>
  );
}

export default SunTimes;
