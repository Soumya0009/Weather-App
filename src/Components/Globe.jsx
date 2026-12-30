import { useEffect, useRef, useState } from "react";
import { subsolarPoint } from "../utils/sunPoint";
import { getMoonIllumination } from "suncalc";
import WeatherIcon from "./WeatherIcon";
import Particles from "./Particles";
import Starfield from "./Starfield";
import Orb from "./Orb";
import { mapsUrl } from "../utils/maps";
import "./Globe.css";

const VERTEX = `
attribute vec2 corner;
varying vec2 p;
void main() {
  p = corner;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

// Draws a sphere pixel by pixel, lit from the direction of the Sun
const FRAGMENT = `
precision highp float;
varying vec2 p;
uniform sampler2D dayMap;
uniform sampler2D nightMap;
uniform vec2 centre; // lat, lon facing the viewer (radians)
uniform vec3 sun;
uniform vec3 pin;
const float PI = 3.14159265359;

void main() {
  float r = length(p);
  if (r > 1.0) discard;
  float z = sqrt(1.0 - r * r);

  float sLat = sin(centre.x), cLat = cos(centre.x);
  float sLon = sin(centre.y), cLon = cos(centre.y);
  vec3 forward = vec3(cLat * cLon, cLat * sLon, sLat);
  vec3 east = vec3(-sLon, cLon, 0.0);
  vec3 north = vec3(-sLat * cLon, -sLat * sLon, cLat);
  vec3 g = east * p.x + north * p.y + forward * z;

  vec2 uv = vec2(atan(g.y, g.x) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(g.z, -1.0, 1.0)) / PI);
  vec3 day = texture2D(dayMap, uv).rgb;
  vec3 night = texture2D(nightMap, uv).rgb + day * 0.08;
  vec3 colour = mix(night, day, smoothstep(-0.1, 0.15, dot(g, sun)));

  colour += vec3(0.15, 0.35, 0.7) * pow(1.0 - z, 3.0); // thin blue atmosphere
  float d = distance(g, pin);
  if (d < 0.035) colour = d < 0.022 ? vec3(1.0, 0.25, 0.2) : vec3(1.0);

  // a hollow ring when your location has turned to the far side
  float ring = distance(p, vec2(dot(pin, east), dot(pin, north)));
  if (dot(pin, forward) < 0.0 && abs(ring - 0.03) < 0.007) colour = vec3(1.0, 0.55, 0.5);

  gl_FragColor = vec4(colour, 1.0);
}`;

const rad = Math.PI / 180;
const vector = ({ lat, lon }) => [
  Math.cos(lat * rad) * Math.cos(lon * rad),
  Math.cos(lat * rad) * Math.sin(lon * rad),
  Math.sin(lat * rad),
];

// While playing, the Sun stays fixed on the left, so the camera follows the Sun.
// This is how far east of the overhead-Sun point the camera looks.
const VIEW_FROM_SUN = 60;

// The Moon circles the Earth once a month: phase 0 (new) is on the Sun's side,
// 0.5 (full) is opposite. Distances and sizes are not to scale.
function placeMoon(element, phase) {
  const angle = (180 + phase * 360) * rad;
  element.style.left = `${58 + 31 * Math.cos(angle)}%`;
  element.style.top = `${50 - 41.3 * Math.sin(angle)}%`;
}

// Puts the Google Maps link on top of the red pin, and hides it on the far side
function placePin(element, pin, view) {
  const [x, y, z] = vector(pin);
  const [cLat, cLon] = [view.lat * rad, view.lon * rad];
  const along = Math.cos(cLon) * x + Math.sin(cLon) * y;
  element.style.left = `${50 + 50 * (Math.cos(cLon) * y - Math.sin(cLon) * x)}%`;
  element.style.top = `${50 - 50 * (Math.cos(cLat) * z - Math.sin(cLat) * along)}%`;
  element.hidden = Math.cos(cLat) * along + Math.sin(cLat) * z < 0;
}

// By day the Sun goes on the side where it really is (east is right).
// Night and play mode use the positions in the stylesheet.
function placeSun(element, view, date, place, playing) {
  const sun = vector(subsolarPoint(date));
  if (playing || vector(place).reduce((sum, v, i) => sum + v * sun[i], 0) < 0) {
    element.style.cssText = "";
    return;
  }
  const [x, y, z] = sun;
  const [cLat, cLon] = [view.lat * rad, view.lon * rad];
  const right = Math.cos(cLon) * y - Math.sin(cLon) * x;
  const up = Math.cos(cLat) * z - Math.sin(cLat) * (Math.cos(cLon) * x + Math.sin(cLon) * y);
  element.style.left = right >= 0 ? "89%" : "11%";
  element.style.top = `${50 - (32 * up) / (Math.hypot(right, up) || 1)}%`;
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

// Returns a draw(view, pin, date) function, or throws if WebGL is unavailable
async function createRenderer(canvas) {
  const images = await Promise.all([loadImage("/earth-day.jpg"), loadImage("/earth-night.jpg")]);
  const gl = canvas.getContext("webgl");
  if (!gl) throw new Error("WebGL unavailable");

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  images.forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(gl.getUniformLocation(program, "dayMap"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "nightMap"), 1);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const centre = uniform("centre");
  const sun = uniform("sun");
  const pinAt = uniform("pin");

  return (view, pin, date) => {
    gl.uniform2f(centre, view.lat * rad, view.lon * rad);
    gl.uniform3fv(sun, vector(subsolarPoint(date)));
    gl.uniform3fv(pinAt, pin ? vector(pin) : [0, 0, 0]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function Globe({ lat: rawLat, lon: rawLon, timezone, weather }) {
  // coordinates may arrive as text, and text breaks the turning arithmetic
  const lat = Number(rawLat);
  const lon = Number(rawLon);
  const canvasRef = useRef(null);
  const pinRef = useRef(null);
  const sunRef = useRef(null);
  const moonRef = useRef(null);
  // spins once to each new place, then stays still ("found")
  const [phase, setPhase] = useState("spinning");
  const [shown, setShown] = useState(`${lat},${lon}`);
  if (shown !== `${lat},${lon}`) {
    setShown(`${lat},${lon}`);
    setPhase("spinning");
  }
  // the spin waits until the globe is on screen, so it isn't missed
  const boxRef = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.5), { threshold: 0.5 });
    watcher.observe(boxRef.current);
    return () => watcher.disconnect();
  }, []);
  const find = () => !playing && setPhase("spinning");
  const view = useRef({ lat: 0, lon: lon - 120 }); // what faces the viewer; starts turned away
  const [draw, setDraw] = useState(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(0); // days being played, 0 = live
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    let cancelled = false;
    createRenderer(canvasRef.current)
      .then((render) => !cancelled && setDraw(() => render))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!draw) return;
    // never keep a broken camera position, which would show 0°, 0°
    if (!Number.isFinite(view.current.lat) || !Number.isFinite(view.current.lon)) view.current = { lat, lon };
    let frame;
    let timer;
    const pin = { lat, lon };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    moonRef.current.style.cssText = "";

    // the pin and the red dot appear only once the Earth has stopped on the place
    const paint = (date) => {
      const found = phase === "found";
      draw(view.current, found ? pin : null, date);
      placePin(pinRef.current, pin, view.current);
      if (!found) pinRef.current.hidden = true;
      placeSun(sunRef.current, view.current, date, pin, playing);
      if (playing) placeMoon(moonRef.current, getMoonIllumination(date).phase);
    };

    if (playing) {
      // 10 seconds for one day, 30 seconds for one month
      const from = new Date();
      const duration = playing === 1 ? 10000 : 30000;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const date = new Date(from.getTime() + t * playing * 86400000);
        view.current = { lat, lon: subsolarPoint(date).lon + VIEW_FROM_SUN };
        paint(date);
        setTime(date);
        if (t < 1) frame = requestAnimationFrame(step);
        else setPlaying(0);
      };
      frame = requestAnimationFrame(step);
    } else if (phase === "spinning" && visible) {
      // one full turn eastwards, plus whatever is left to reach the place
      const from = { ...view.current };
      const turn = -360 - ((((from.lon - lon) % 360) + 360) % 360);
      const length = reduced ? 0 : 3500;
      const start = performance.now();
      const step = (now) => {
        const t = length ? Math.min(1, Math.max(0, (now - start) / length)) : 1;
        const ease = t * t * (3 - 2 * t);
        view.current = { lat: from.lat + (lat - from.lat) * ease, lon: from.lon + turn * ease };
        paint(new Date());
        if (t < 1) frame = requestAnimationFrame(step);
        else {
          view.current = { lat, lon };
          setPhase("found");
        }
      };
      frame = requestAnimationFrame(step);
    } else {
      if (phase === "found") view.current = { lat, lon };
      const refresh = () => {
        const date = new Date();
        paint(date);
        setTime(date);
      };
      frame = requestAnimationFrame(refresh);
      timer = setInterval(refresh, 30000);
    }

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [draw, lat, lon, playing, phase, visible]);

  const moon = getMoonIllumination(time);

  // Night when the Sun is below the searched place's horizon
  const sunAt = vector(subsolarPoint(time));
  const night = vector({ lat, lon }).reduce((sum, v, i) => sum + v * sunAt[i], 0) < 0;
  const mode = playing ? "playing" : night ? "night" : "day";

  if (failed) return <p className="globe-box">The 3D globe could not load on this device.</p>;

  return (
    <div className="globe-box">
      <div ref={boxRef} className={`space ${mode}`}>
        <Starfield />
        <Particles count={40} type="star" />
        <i className="shoot" /><i className="shoot" /><i className="shoot" />
        <div className="earth">
          <canvas ref={canvasRef} width="1200" height="1200" className="globe" role="img" onClick={find}
            aria-label="Globe showing day and night, with your location marked" />
          <a ref={pinRef} className="map-pin" href={mapsUrl(lat, lon)} target="_blank" rel="noreferrer"
            aria-label="Open this location in Google Maps" title="Open in Google Maps">
            <span className="pin-weather"><WeatherIcon code={weather.weather_code} isDay={weather.is_day} /></span>
            <svg viewBox="0 0 24 32" aria-hidden="true">
              <path d="M12 0a12 12 0 0 1 12 12c0 8-12 20-12 20S0 20 0 12A12 12 0 0 1 12 0z" fill="#ff3d71" stroke="#fff" strokeWidth="1.5" />
              <circle cx="12" cy="12" r="4.5" fill="#fff" />
            </svg>
          </a>
        </div>
        <div ref={sunRef} className="space-sun"><Orb type="sun" /></div>
        <div ref={moonRef} className="space-moon">
          <Orb type="moon" phase={moon.phase} flip={lat < 0} />
        </div>
      </div>
      <div className="globe-controls">
        <span>
          {playing ? "" : night ? "Night, " : "Day, "}
          {time.toLocaleString([], {
            day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: timezone,
          })}
        </span>
        <span>
          Pointing at {Math.abs(lat).toFixed(2)}°{lat >= 0 ? "N" : "S"}, {Math.abs(lon).toFixed(2)}°{lon >= 0 ? "E" : "W"}
        </span>
        {playing ? (
          <button type="button" className="btn btn-info btn-sm" onClick={() => setPlaying(0)}>Back to now</button>
        ) : (
          <>
            <button type="button" className="btn btn-info btn-sm" onClick={find} disabled={phase === "spinning"}>
              {phase === "spinning" ? "Finding…" : "Show location again"}
            </button>
            <button type="button" className="btn btn-outline-info btn-sm" onClick={() => setPlaying(1)}>Play 1 day</button>
            <button type="button" className="btn btn-outline-info btn-sm" onClick={() => setPlaying(30)}>Play 1 month</button>
          </>
        )}
      </div>
    </div>
  );
}

export default Globe;
