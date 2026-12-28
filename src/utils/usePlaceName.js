import { useEffect, useState } from "react";

// Place name from OpenStreetMap's Nominatim service (no key, at most 1 request a second)
const placeCache = new Map();

export function usePlaceName(lat, lon) {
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
