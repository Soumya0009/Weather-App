import "./WeatherEffects.css";
import Particles from "./Particles";
import { sceneFor } from "../utils/scene";

// Spaces the clouds evenly down the screen
const spread = (i, step) => (i * step) % 100;

function WeatherEffects({ current }) {
  const scene = sceneFor(current.weather_code);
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
            animationDuration: `${60 + i * 9}s`,
            animationDelay: `${-i * 17}s`,
          }}
        />
      ))}
      {wet && <Particles count={90} type="drop" />}
      {scene === "snow" && <Particles count={60} type="flake" />}
      {scene === "fog" && <div className="mist" />}
      {scene === "storm" && <div className="lightning" />}
    </div>
  );
}

export default WeatherEffects;
