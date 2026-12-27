// NOAA Space Weather Prediction Center: short-range aurora forecast (free, no key)
const URL = "https://services.swpc.noaa.gov/json/ovation_aurora_latest.json";
const KEEP_MS = 15 * 60 * 1000;
let cache = null; // { at, request }

function load() {
  if (!cache || Date.now() - cache.at > KEEP_MS) {
    const request = fetch(URL).then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))));
    cache = { at: Date.now(), request };
    request.catch(() => {
      cache = null; // try again next time
    });
  }
  return cache.request;
}

// Highest aurora probability (%) at the place or up to 4° towards the pole,
// because an aurora further poleward can be seen low in the sky
export async function auroraChance(lat, lon) {
  const { coordinates } = await load();
  if (!Array.isArray(coordinates)) throw new Error("Unexpected aurora data");
  const wantedLon = ((Math.round(lon) % 360) + 360) % 360;
  const from = Math.round(lat);
  const to = from + (lat >= 0 ? 4 : -4);

  // each entry is [longitude 0-359, latitude -90..90, probability]
  return coordinates.reduce(
    (best, [x, y, value]) =>
      x === wantedLon && y >= Math.min(from, to) && y <= Math.max(from, to) ? Math.max(best, value) : best,
    0
  );
}
