// Open-Meteo: no API key needed (free for non-commercial use)
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function getJson(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Weather service error (${res.status})`);
  return res.json();
}

export async function searchCity(name, signal) {
  const params = new URLSearchParams({ name, count: "5", language: "en" });
  const data = await getJson(`${GEO_URL}?${params}`, signal);
  return (data.results ?? []).map((r) => ({
    id: r.id,
    name: [r.name, r.admin1, r.country].filter(Boolean).join(", "),
    lat: r.latitude,
    lon: r.longitude,
    countryCode: r.country_code,
  }));
}

export function fetchWeather(lat, lon, signal) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,is_day,cloud_cover,wind_speed_10m,wind_direction_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max",
    hourly: "temperature_2m",
    forecast_hours: "24",
    timezone: "auto",
    forecast_days: "7",
  });
  return getJson(`${FORECAST_URL}?${params}`, signal);
}
