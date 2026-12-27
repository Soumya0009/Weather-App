import * as SunCalc from "suncalc";

// The point on Earth where the Sun is directly overhead right now
export function subsolarPoint(date) {
  // Seen from the poles, the Sun's altitude is its declination (+ at north, - at south).
  // Using half the difference mostly cancels SunCalc's correction for the atmosphere.
  const north = SunCalc.getPosition(date, 90, 0).altitude;
  const south = SunCalc.getPosition(date, -90, 0).altitude;
  const lat = (north - south) / 2;

  // The Earth turns 15° an hour, so time from solar noon at 0° gives the longitude
  const { solarNoon } = SunCalc.getTimes(date, 0, 0, 0, 0);
  const lon = ((((solarNoon - date) / 3600000) * 15 + 540) % 360) - 180;

  return { lat, lon };
}

// The point on Earth where the Moon is overhead (within about 1°)
export function sublunarPoint(date) {
  // Convert what an observer at latitude 0, longitude 0 sees into a map position
  const { altitude, azimuth } = SunCalc.getMoonPosition(date, 0, 0);
  const rad = Math.PI / 180;
  const up = Math.sin(altitude * rad);
  const east = Math.cos(altitude * rad) * Math.sin(azimuth * rad);
  const north = Math.cos(altitude * rad) * Math.cos(azimuth * rad);
  return { lat: Math.asin(north) / rad, lon: Math.atan2(east, up) / rad };
}
