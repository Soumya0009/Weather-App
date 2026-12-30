import "./WorldMap.css";

// Animated icon for an Open-Meteo weather code
function WeatherIcon({ code, isDay }) {
  const storm = code >= 95;
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || storm;
  const cloud = code >= 2;
  return (
    <svg viewBox="0 0 64 64" className="wicon" aria-hidden="true">
      {code <= 2 && (isDay ? (
        <g className="wi-sun">
          <circle cx="32" cy="28" r="12" fill="#ffd43b" />
          <circle cx="32" cy="28" r="19" fill="none" stroke="#ffd43b" strokeWidth="6" strokeDasharray="4 6" />
        </g>
      ) : (
        <path d="M38 10a19 19 0 1 0 14 30A17 17 0 0 1 38 10z" fill="#ffe066" />
      ))}
      {cloud && (
        <path className="wi-cloud" fill={rain ? "#adb5bd" : "#e7f5ff"}
          d="M18 46a11 11 0 0 1 1-22 15 15 0 0 1 28 2 10 10 0 0 1-1 20z" />
      )}
      {(rain || snow) && [20, 32, 44].map((x) => (
        <circle key={x} className="wi-drop" cx={x} cy="50" r="3" fill={snow ? "#fff" : "#4dabf7"}
          style={{ animationDelay: `${x / 40}s` }} />
      ))}
      {storm && <path className="wi-bolt" d="M34 34l-10 16h8l-3 13 13-19h-8l5-10z" fill="#fab005" />}
      {(code === 45 || code === 48) && <path d="M10 52h44M16 60h36" stroke="#dee2e6" strokeWidth="4" />}
    </svg>
  );
}

export default WeatherIcon;
