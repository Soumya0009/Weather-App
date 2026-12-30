import { mapsUrl } from "../utils/maps";

const W = 960;
const H = 280;

function WeatherGraph({ place, hourly }) {
  if (!hourly?.time?.length) return null;
  const temps = hourly.temperature_2m;
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const x = (i) => 30 + (i * (W - 60)) / Math.max(temps.length - 1, 1);
  const y = (t) => 40 + ((max - t) / (max - min || 1)) * (H - 90);
  const rising = (i) => i > 0 && temps[i] > temps[i - 1];
  const line = temps.map((t, i) => `${x(i)},${y(t)}`).join(" ");

  return (
    <section className="graph">
      <h3>Temperature, next 24 hours</h3>
      <p>Red shows rising temperature. Select any point to open {place.name} in Google Maps.</p>
      <div className="graph-scroll">
        <svg viewBox={`0 0 ${W} ${H}`}>
          <polygon points={`${x(0)},${H - 35} ${line} ${x(temps.length - 1)},${H - 35}`} fill="#4dabf7" opacity="0.15" />
          {temps.slice(1).map((t, i) => (
            <line key={hourly.time[i + 1]} x1={x(i)} y1={y(temps[i])} x2={x(i + 1)} y2={y(t)}
              stroke={rising(i + 1) ? "#ff4d4d" : "#4dabf7"} strokeWidth={rising(i + 1) ? 5 : 2} />
          ))}
          {temps.map((t, i) => (
            <a key={hourly.time[i]} href={mapsUrl(place.lat, place.lon)} target="_blank" rel="noreferrer"
              aria-label={`${hourly.time[i].slice(11)}, ${t}°C${rising(i) ? ", rising" : ""}. Open in Google Maps`}>
              <title>{`${hourly.time[i].slice(11)}: ${t}°C`}</title>
              <circle cx={x(i)} cy={y(t)} r={t === max ? 9 : 6} fill={t === max ? "#ffd43b" : rising(i) ? "#ff4d4d" : "#4dabf7"} />
              {i % 2 === 0 && (
                <>
                  <text x={x(i)} y={y(t) - 14} textAnchor="middle">{Math.round(t)}°</text>
                  <text x={x(i)} y={H - 12} textAnchor="middle">{hourly.time[i].slice(11)}</text>
                </>
              )}
            </a>
          ))}
        </svg>
      </div>
    </section>
  );
}

export default WeatherGraph;
