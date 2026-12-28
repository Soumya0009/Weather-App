import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import MainCard from "./Components/MainCard";
import MyNavbar from "./Components/MyNavbar";
import WeatherEffects from "./Components/WeatherEffects";
import { fetchWeather } from "./utils/weatherApi";

// Used when the browser can't or won't share the device location
const DEFAULT_PLACE = { name: "Bhubaneswar, Odisha, India", lat: 20.2333, lon: 85.8333, countryCode: "IN" };
const REFRESH_MS = 10 * 60 * 1000;

function App() {
  const [place, setPlace] = useState(() => (navigator.geolocation ? null : DEFAULT_PLACE));
  const [result, setResult] = useState(null); // { place, weather }
  const [error, setError] = useState("");
  const searched = useRef(false);

  const locate = useCallback(() => {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        if (!searched.current) {
          setPlace({ name: "My location", lat: coords.latitude, lon: coords.longitude });
        }
      },
      () => setPlace((current) => current ?? DEFAULT_PLACE),
      { timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    if (!place) return;
    const controller = new AbortController();

    const load = () =>
      fetchWeather(place.lat, place.lon, controller.signal)
        .then((weather) => {
          setResult({ place, weather });
          setError("");
        })
        .catch((e) => {
          if (e.name !== "AbortError") setError(`Could not load weather for ${place.name}. ${e.message}`);
        });

    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [place]);

  const selectPlace = (next) => {
    searched.current = true;
    setPlace(next);
  };

  const useMyLocation = () => {
    searched.current = false;
    locate();
  };

  return (
    <>
      {result && <WeatherEffects current={result.weather.current} place={result.place} timezone={result.weather.timezone} />}
      <MyNavbar onSelect={selectPlace} onLocate={useMyLocation} />
      {error && <div className="status error" role="alert">{error}</div>}
      {result ? (
        <MainCard place={result.place} weather={result.weather} />
      ) : (
        !error && <div className="status">Loading weather…</div>
      )}
    </>
  );
}

export default App;
