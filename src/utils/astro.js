import * as SunCalc from "suncalc";

const PHASES = [
  "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
  "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent",
];

// utcOffset is in minutes, so "today" means today in the chosen city
export function getAstro(now, lat, lon, utcOffset) {
  const sun = SunCalc.getTimes(now, lat, lon, 0, utcOffset);
  const moon = SunCalc.getMoonTimes(now, lat, lon, utcOffset);
  const light = SunCalc.getMoonIllumination(now);

  let dayLength = null;
  if (sun.sunrise && sun.sunset) dayLength = sun.sunset - sun.sunrise;
  else if (sun.alwaysUp) dayLength = 24 * 3600 * 1000;
  else if (sun.alwaysDown) dayLength = 0;

  return {
    sunrise: sun.sunrise,
    sunset: sun.sunset,
    dayLength,
    moonrise: moon.rise ?? null,
    moonset: moon.set ?? null,
    phaseName: PHASES[Math.round(light.phase * 8) % 8],
    fraction: light.fraction,
    waxing: light.waxing,
    // altitude and azimuth are in degrees; azimuth runs clockwise from north
    sunPos: SunCalc.getPosition(now, lat, lon),
    moonPos: SunCalc.getMoonPosition(now, lat, lon),
  };
}
