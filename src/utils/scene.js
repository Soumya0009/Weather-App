// Turns an Open-Meteo weather code into the kind of scene to draw
export function sceneFor(code) {
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (code === 2 || code === 3) return "cloudy";
  return "clear";
}

export const HOT_C = 35;
export const WINDY_KMH = 25;

// India: Oct-Nov. Other northern places: Sep-Nov. Southern: Mar-May. Other tropics: none.
function isAutumn({ lat, lon, countryCode }, timezone) {
  const month = Number(new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: timezone }).format(new Date()));
  // "My location" has no country code, so fall back to a rough box around India
  const india = countryCode ? countryCode === "IN" : lat > 6 && lat < 36 && lon > 68 && lon < 97;
  if (india) return month === 10 || month === 11;
  if (Math.abs(lat) < 23.5) return false;
  return lat > 0 ? month >= 9 && month <= 11 : month >= 3 && month <= 5;
}

// What to animate: from the live weather, or from a preview choice
export function effectsFor(current, place, timezone, test = "") {
  if (test) {
    return {
      scene: { rain: "rain", snow: "snow", windy: "cloudy" }[test] ?? "clear",
      hot: test === "hot",
      windy: test === "windy" || test === "hot",
      autumn: test === "autumn",
    };
  }
  const temp = current.temperature_2m;
  const scene = temp < 0 ? "snow" : sceneFor(current.weather_code);
  const snowing = scene === "snow";
  const hot = temp >= HOT_C;
  return {
    scene,
    hot,
    windy: !snowing && (hot || current.wind_speed_10m >= WINDY_KMH),
    autumn: !snowing && isAutumn(place, timezone),
  };
}
