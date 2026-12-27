import { useEffect, useState } from "react";
import { getCountries, getHolidays } from "../utils/holidays";
import "./Extras.css";

const pad = (n) => String(n).padStart(2, "0");

// Country of the chosen place; "My location" has none, so make a best guess
function guessCountry(place, timezone) {
  if (place.countryCode) return place.countryCode;
  if (timezone === "Asia/Kolkata" || timezone === "Asia/Calcutta") return "IN";
  return navigator.language.split("-")[1] ?? "IN";
}

function HolidayCalendar({ place, timezone }) {
  // en-CA gives YYYY-MM-DD; "today" is the date in the chosen city
  const today = new Date().toLocaleDateString("en-CA", { timeZone: timezone });
  const [picked, setPicked] = useState(null); // { place, code } when changed by hand
  const [month, setMonth] = useState(null); // { year, index } when browsing
  const [countries, setCountries] = useState([]);
  const [data, setData] = useState({ key: "", list: [], failed: false });

  const country = picked?.place === place ? picked.code : guessCountry(place, timezone);
  const year = month?.year ?? Number(today.slice(0, 4));
  const index = month?.index ?? Number(today.slice(5, 7)) - 1;
  const key = `${country}-${year}`;

  useEffect(() => {
    getCountries().then(setCountries).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    // next year too, so "coming up" still works in December
    Promise.all([getHolidays(country, year), getHolidays(country, year + 1)])
      .then((lists) => !cancelled && setData({ key, list: lists.flat(), failed: false }))
      .catch(() => !cancelled && setData({ key, list: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [country, year, key]);

  const ready = data.key === key;
  const list = ready ? data.list : [];
  const prefix = `${year}-${pad(index + 1)}`;
  const blanks = new Date(Date.UTC(year, index, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const title = new Date(Date.UTC(year, index, 1)).toLocaleDateString([], {
    month: "long", year: "numeric", timeZone: "UTC",
  });
  const from = month ? `${prefix}-01` : today;
  const upcoming = list.filter((h) => h.date >= from).slice(0, 5);

  const move = (step) => {
    const d = new Date(Date.UTC(year, index + step, 1));
    setMonth({ year: d.getUTCFullYear(), index: d.getUTCMonth() });
  };

  const format = (date) =>
    new Date(`${date}T12:00:00Z`).toLocaleDateString([], {
      weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    });

  return (
    <section className="calendar">
      <h3>Calendar and holidays</h3>
      <select
        className="form-select form-select-sm"
        aria-label="Holiday country"
        value={country}
        onChange={(e) => setPicked({ place, code: e.target.value })}
      >
        {!countries.some(([code]) => code === country) && <option value={country}>{country}</option>}
        {countries.map(([code, name]) => (
          <option key={code} value={code}>{name}</option>
        ))}
      </select>

      <div className="month-bar">
        <button type="button" className="btn btn-outline-info btn-sm" onClick={() => move(-1)} aria-label="Previous month">‹</button>
        <strong>{title}</strong>
        <button type="button" className="btn btn-outline-info btn-sm" onClick={() => move(1)} aria-label="Next month">›</button>
      </div>

      <div className="month-grid">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <small key={d}>{d}</small>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length }, (_, i) => {
          const date = `${prefix}-${pad(i + 1)}`;
          const names = list.filter((h) => h.date === date).map((h) => h.name).join(", ");
          return (
            <span key={date} title={names || undefined}
              className={`${names ? "holiday" : ""} ${date === today ? "today" : ""}`}>
              {i + 1}
            </span>
          );
        })}
      </div>

      <h4>Coming up</h4>
      {!ready && <p>Loading holidays…</p>}
      {ready && data.failed && <p>Could not load holidays.</p>}
      {ready && !data.failed && !upcoming.length && <p>No holidays listed for this country.</p>}
      <ul className="holiday-list">
        {upcoming.map((h) => (
          <li key={h.date + h.name}>
            <span>{h.name}</span>
            <time dateTime={h.date}>{format(h.date)}</time>
          </li>
        ))}
      </ul>
      <small>
        Holiday data: <a href="https://github.com/commenthol/date-holidays" target="_blank" rel="noreferrer">date-holidays</a>
        {" "}(CC BY-SA 3.0). Some dates can change.
      </small>
    </section>
  );
}

export default HolidayCalendar;
