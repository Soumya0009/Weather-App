import "./MainCard.css";
import SunTimes from "../SunTimes";
import HolidayCalendar from "./HolidayCalendar";
import Horoscope from "./Horoscope";
import LocalClock from "./LocalClock";
import WeatherGraph from "./WeatherGraph";
import WeatherNews from "./WeatherNews";
import { compass, describeWeather } from "../utils/format";

const dayName = (date) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString([], { weekday: "short", day: "numeric", timeZone: "UTC" });

function MainCard({ place, weather }) {
  const { current, daily, timezone, utc_offset_seconds: offset } = weather;
  const [label, icon] = describeWeather(current.weather_code);

  return (
    <div className="mainCard">
      <section className="current">
        <h2>{place.name}</h2>
        <LocalClock timezone={timezone} />
        <div className="current-temp">
          <span aria-hidden="true">{icon}</span> {Math.round(current.temperature_2m)}°C
        </div>
        <p>
          {label}, feels like {Math.round(current.apparent_temperature)}°C
        </p>
      </section>

      <section className="astro">
        <SunTimes lat={place.lat} lon={place.lon} timezone={timezone} utcOffset={offset / 60} weather={current} countryCode={place.countryCode} />
      </section>

      <WeatherGraph place={place} hourly={weather.hourly} />

      <section className="days">
        <h3>7-day forecast</h3>
        <ul className="day-list">
          {daily.time.map((date, i) => {
            const [dayLabel, dayIcon] = describeWeather(daily.weather_code[i]);
            return (
              <li key={date}>
                <span>{dayName(date)}</span>
                <span className="day-icon" title={dayLabel} role="img" aria-label={dayLabel}>{dayIcon}</span>
                <strong>{Math.round(daily.temperature_2m_max[i])}°</strong>
                <span>{Math.round(daily.temperature_2m_min[i])}°</span>
                <small>💧 {daily.precipitation_probability_max[i] ?? "--"}%</small>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="clouds">
        <h3>Clouds and wind</h3>
        <dl className="astro-list">
          <div><dt>Cloud cover</dt><dd>{current.cloud_cover}%</dd></div>
          <div><dt>Humidity</dt><dd>{current.relative_humidity_2m}%</dd></div>
          <div><dt>Wind</dt><dd>{Math.round(current.wind_speed_10m)} km/h from {compass(current.wind_direction_10m)}</dd></div>
          <div><dt>Precipitation</dt><dd>{current.precipitation} mm</dd></div>
        </dl>
        <small>
          Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo.com</a>
        </small>
      </section>

      <WeatherNews place={place} weather={weather} />

      <Horoscope />
      <HolidayCalendar place={place} timezone={timezone} />
    </div>
  );
}

export default MainCard;
