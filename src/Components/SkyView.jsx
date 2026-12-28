import { useEffect, useState } from "react";
import MoonDisc from "./MoonDisc";
import Particles from "./Particles";
import Landscape from "./Landscape";
import { auroraChance } from "../utils/aurora";
import { sceneFor } from "../utils/scene";
import { nextFullMoon } from "../utils/fullMoon";
import "./SkyView.css";

const SHOW_AURORA_FROM = 10; // percent

// Left to right is compass direction, height is altitude above the horizon.
// The view faces south in the northern hemisphere and north in the southern.
function skyPosition({ azimuth, altitude }, lat) {
  const offset = (azimuth - (lat >= 0 ? 180 : 0) + 540) % 360;
  return {
    left: `${6 + (offset / 360) * 88}%`,
    top: `${48 - (Math.max(altitude, 0) / 90) * 38}%`, // 48% is just above the mountains
  };
}

function useAurora(lat, lon) {
  const place = `${lat},${lon}`;
  const [result, setResult] = useState({ place: "", chance: null });

  useEffect(() => {
    let cancelled = false;
    const check = () =>
      auroraChance(lat, lon)
        .then((chance) => !cancelled && setResult({ place, chance }))
        .catch(() => !cancelled && setResult({ place, chance: undefined }));
    check();
    const timer = setInterval(check, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [lat, lon, place]);

  return result.place === place ? result.chance : null; // null: loading, undefined: failed
}

// Place name from OpenStreetMap's Nominatim service (no key, at most 1 request a second)
const placeCache = new Map();

function usePlaceName(lat, lon) {
  const key = `${Number(lat).toFixed(3)},${Number(lon).toFixed(3)}`;
  const [result, setResult] = useState({ key: "", name: "" });

  useEffect(() => {
    if (placeCache.has(key)) return;
    let cancelled = false;
    const [la, lo] = key.split(",");
    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=en&lat=${la}&lon=${lo}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("lookup failed"))))
      .then(({ address: a = {} }) => {
        const town = a.city || a.town || a.village || a.municipality || a.county;
        const name = [town, a.state, a.country].filter(Boolean).join(", ");
        placeCache.set(key, name);
        if (!cancelled) setResult({ key, name });
      })
      .catch(() => !cancelled && setResult({ key, name: "" }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  // falls back to the coordinates while loading or if the lookup fails
  return placeCache.get(key) || (result.key === key && result.name) || key.replace(",", ", ");
}

function SkyView({ astro, weather, lat, lon }) {
  const [preview, setPreview] = useState(false);
  const chance = useAurora(lat, lon);
  const placeName = usePlaceName(lat, lon);
  const [testScene, setTestScene] = useState(""); // "" means live weather
  const fullMoon = nextFullMoon();

  const { sunPos, moonPos } = astro;
  const light = sunPos.altitude > 0 ? "day" : sunPos.altitude > -6 ? "twilight" : "night";
  const scene = testScene || sceneFor(weather.weather_code);
  const cover = testScene && testScene !== "clear" ? 0.9 : testScene ? 0 : weather.cloud_cover / 100;
  const sunUp = sunPos.altitude > -0.8;
  const moonUp = moonPos.altitude > 0;
  const realAurora = chance >= SHOW_AURORA_FROM && light === "night";
  const aurora = preview || realAurora;
  const sky = preview ? "night" : light;

  let auroraText = `Aurora chance ${chance}%`;
  if (chance === null) auroraText = "Checking aurora…";
  else if (chance === undefined) auroraText = "Aurora data unavailable";
  else if (chance >= SHOW_AURORA_FROM && light !== "night") auroraText += ", but the sky is too bright";

  const present = [
    sunUp && "Sun",
    moonUp && "Moon",
    realAurora && "Aurora",
  ].filter(Boolean);

  return (
    <figure className="skyview">
      <div className={`sky-scene ${sky} ${scene}`} role="img"
        aria-label={`Sky now: ${present.join(", ") || "no Sun, Moon or aurora"}`}>
        {sky !== "day" && <Particles count={70} type="star" />}

        {aurora && (
          <div className="aurora" style={{ opacity: preview ? 1 : 1 - cover * 0.8 }}>
            <i /><i /><i />
          </div>
        )}

        {/* in preview the sky is shown as night, so the Sun is hidden */}
        {sunUp && !preview && (
          <img src="/sun.png" alt="" className="body sun"
            style={{ ...skyPosition(sunPos, lat), opacity: 1 - cover * 0.6 }} />
        )}
        {moonUp && (
          <div className="body moon" style={{ ...skyPosition(moonPos, lat), opacity: 1 - cover * 0.35 }}>
            <MoonDisc fraction={astro.fraction} waxing={astro.waxing} lat={lat} />
          </div>
        )}

        <div className="weather-layer" style={{ opacity: cover }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="cloud"
              style={{ top: `${5 + i * 11}%`, animationDuration: `${50 + i * 8}s`, animationDelay: `${-i * 19}s` }} />
          ))}
        </div>
        <Landscape light={sky} scene={scene}
          birds={sky !== "night" && scene !== "rain" && scene !== "storm" && scene !== "snow"} />
        {(scene === "rain" || scene === "storm") && <Particles count={70} type="drop" />}
        {scene === "snow" && <Particles count={50} type="flake" />}
        {scene === "fog" && <div className="fog-layer" />}
        {scene === "storm" && <div className="lightning" />}

        <span className="direction left">{lat >= 0 ? "N" : "S"}</span>
        <span className="direction mid">{lat >= 0 ? "S" : "N"}</span>
        <span className="direction right">{lat >= 0 ? "N" : "S"}</span>
        {(preview || testScene) && <strong className="preview-tag">PREVIEW, not live</strong>}
      </div>

      <figcaption>
        <span>
          Location: <strong>{placeName}</strong>{" "}
          <small>(<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>)</small>
          <br />
          In the sky now: <strong>{present.join(", ") || "no Sun, Moon or aurora"}</strong>. {auroraText}.
          {!moonUp && " The Moon is below the horizon here now."}
          <br />
          {fullMoon.isToday ? <strong>Today is full moon day.</strong> : (
            <>Next full moon: <strong>{fullMoon.date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</strong>.</>
          )}
        </span>
        <select className="form-select form-select-sm w-auto" aria-label="Weather view"
          value={testScene} onChange={(e) => setTestScene(e.target.value)}>
          <option value="">Live weather</option>
          <option value="clear">Preview clear</option>
          <option value="rain">Preview rain</option>
          <option value="snow">Preview snow</option>
        </select>
        <button type="button" className="btn btn-outline-info btn-sm" aria-pressed={preview}
          onClick={() => setPreview((v) => !v)}>
          {preview ? "Back to live sky" : "Preview aurora"}
        </button>
      </figcaption>
    </figure>
  );
}

export default SkyView;
