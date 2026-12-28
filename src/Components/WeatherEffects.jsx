import "./WeatherEffects.css";
import Particles from "./Particles";
import { effectsFor } from "../utils/scene";

// Spaces the clouds evenly down the screen
const spread = (i, step) => (i * step) % 100;

function WeatherEffects({ current, place, timezone }) {
  const { scene, windy, autumn } = effectsFor(current, place, timezone);
  const isDay = current.is_day === 1;
  const wet = scene === "rain" || scene === "storm";
  const clouds = { clear: 0, cloudy: 6, fog: 4, rain: 6, storm: 7, snow: 5 }[scene];

  return (
    <div className={`weather-bg ${scene} ${isDay ? "day" : "night"}`} aria-hidden="true">
      {scene === "clear" && isDay && <div className="glow" />}
      {!isDay && (scene === "clear" || scene === "cloudy") && <Particles count={60} type="star" />}
      {Array.from({ length: clouds }, (_, i) => (
        <span
          key={i}
          className="cloud"
          style={{
            top: `${spread(i, 29)}%`,
            animationDuration: `${(60 + i * 9) / (windy ? 4 : 1)}s`,
            animationDelay: `${-i * 17}s`,
          }}
        />
      ))}
      {wet && <Particles count={90} type="drop" />}
      {scene === "snow" && <Particles count={120} type="flake" />}
      {(windy || autumn) && Array.from({ length: 24 }, (_, i) => (
        <span key={`leaf${i}`} className={windy ? "leaf blown" : "leaf"}
          style={{ left: windy ? 0 : `${spread(i, 37)}%`, top: windy ? `${spread(i, 43)}%` : "-5vh",
            animationDuration: `${(windy ? 4 : 9) + (i % 5)}s`, animationDelay: `${-i * 0.8}s` }} />
      ))}
      {scene === "fog" && <div className="mist" />}
      {scene === "storm" && <div className="lightning" />}
    </div>
  );
}

export default WeatherEffects;
