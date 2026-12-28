// Time of full moon, from Jean Meeus, "Astronomical Algorithms", chapter 49
// (main terms only, good to within a few minutes).
const rad = Math.PI / 180;

function fullMoonAt(k) {
  const T = k / 1236.85;
  const E = 1 - 0.002516 * T;
  const M = (2.5534 + 29.1053567 * k) * rad; // Sun's anomaly
  const Mp = (201.5643 + 385.81693528 * k) * rad; // Moon's anomaly
  const F = (160.7108 + 390.67050284 * k) * rad;
  const O = (124.7746 - 1.56375588 * k) * rad;
  const jde =
    2451550.09766 + 29.530588861 * k + 0.00015437 * T * T
    - 0.40614 * Math.sin(Mp) + 0.17302 * E * Math.sin(M)
    + 0.01614 * Math.sin(2 * Mp) + 0.01043 * Math.sin(2 * F)
    + 0.00734 * E * Math.sin(Mp - M) - 0.00515 * E * Math.sin(Mp + M)
    + 0.00209 * E * E * Math.sin(2 * M) - 0.00111 * Math.sin(Mp - 2 * F)
    - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M)
    - 0.00042 * Math.sin(3 * Mp) + 0.00042 * E * Math.sin(M + 2 * F)
    + 0.00038 * E * Math.sin(M - 2 * F) - 0.00024 * E * Math.sin(2 * Mp - M)
    - 0.00017 * Math.sin(O);
  // Julian day to JavaScript date; 69 s converts astronomical time to UTC
  return new Date((jde - 2440587.5) * 86400000 - 69000);
}

// The first full moon that falls today or later, in the device's time zone
export function nextFullMoon(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let k = Math.floor((now.getFullYear() + now.getMonth() / 12 - 2000) * 12.3685) - 2 + 0.5;
  while (fullMoonAt(k) < today) k += 1;
  const date = fullMoonAt(k);
  return { date, isToday: date.toDateString() === now.toDateString() };
}
