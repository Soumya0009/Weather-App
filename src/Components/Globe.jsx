import { useEffect, useRef, useState } from "react";
import { sublunarPoint, subsolarPoint } from "../utils/sunPoint";
import { getMoonIllumination } from "suncalc";
import MoonDisc from "./MoonDisc";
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

// Live view: puts the Sun or Moon on a ring around the globe, in its direction from
// the searched place. It is faded when below that place's horizon (behind the Earth).
function placeAround(element, point, view) {
  const [x, y, z] = vector(point);
  const [cLat, cLon] = [view.lat * rad, view.lon * rad];
  const along = Math.cos(cLon) * x + Math.sin(cLon) * y;
  const right = Math.cos(cLon) * y - Math.sin(cLon) * x;
  const up = Math.cos(cLat) * z - Math.sin(cLat) * along;
  const near = Math.cos(cLat) * along + Math.sin(cLat) * z;
  const angle = Math.atan2(up, right);

  element.style.left = `${50 + 39 * Math.cos(angle)}%`;
  element.style.top = `${50 - 41 * Math.sin(angle)}%`;
  element.style.opacity = near < 0 ? 0.4 : 1;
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
    gl.uniform3fv(pinAt, vector(pin));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function Globe({ lat, lon, timezone }) {
  const canvasRef = useRef(null);
  const sunRef = useRef(null);
  const moonRef = useRef(null);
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
    let frame;
    let timer;
    const pin = { lat, lon };
    // drop the positions set by the other mode
    sunRef.current.style.cssText = "";
    moonRef.current.style.cssText = "";

    const paintLive = (date) => {
      draw(view.current, pin, date);
      placeAround(sunRef.current, subsolarPoint(date), view.current);
      placeAround(moonRef.current, sublunarPoint(date), view.current);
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
        draw(view.current, pin, date);
        placeMoon(moonRef.current, getMoonIllumination(date).phase);
        setTime(date);
        if (t < 1) frame = requestAnimationFrame(step);
        else setPlaying(0);
      };
      frame = requestAnimationFrame(step);
    } else {
      // Turn smoothly to face the searched place, the short way round
      const from = { ...view.current };
      const turn = ((((lon - from.lon) % 360) + 540) % 360) - 180;
      const length = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800;
      const start = performance.now();
      const step = (now) => {
        const t = length ? Math.min(1, Math.max(0, (now - start) / length)) : 1;
        const ease = t * t * (3 - 2 * t);
        view.current = { lat: from.lat + (lat - from.lat) * ease, lon: from.lon + turn * ease };
        const date = new Date();
        paintLive(date);
        if (t < 1) frame = requestAnimationFrame(step);
        else setTime(date);
      };
      frame = requestAnimationFrame(step);
      // The day/night line keeps moving with the real Sun
      timer = setInterval(() => {
        const date = new Date();
        paintLive(date);
        setTime(date);
      }, 30000);
    }

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [draw, lat, lon, playing]);

  const moon = getMoonIllumination(time);

  if (failed) return <p className="globe-box">The 3D globe could not load on this device.</p>;

  return (
    <div className="globe-box">
      <div className={playing ? "space playing" : "space"}>
        <canvas ref={canvasRef} width="1200" height="1200" className="globe" role="img"
          aria-label="Globe showing day and night, with your location marked" />
        <img ref={sunRef} src="/sun.png" alt="Sun" className="space-sun" />
        <div ref={moonRef} className="space-moon">
          <MoonDisc fraction={moon.fraction} waxing={moon.waxing} lat={lat} />
        </div>
      </div>
      <div className="globe-controls">
        <span>
          {time.toLocaleString([], {
            day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: timezone,
          })}
        </span>
        {playing ? (
          <button type="button" className="btn btn-info btn-sm" onClick={() => setPlaying(0)}>Back to now</button>
        ) : (
          <>
            <button type="button" className="btn btn-outline-info btn-sm" onClick={() => setPlaying(1)}>Play 1 day</button>
            <button type="button" className="btn btn-outline-info btn-sm" onClick={() => setPlaying(30)}>Play 1 month</button>
          </>
        )}
      </div>
    </div>
  );
}

export default Globe;
