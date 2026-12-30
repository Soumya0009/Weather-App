import { useEffect, useRef } from "react";

// A 3D Sun or Moon drawn with a shader, so no extra textures are needed
const FRAGMENT = `
precision highp float;
varying vec2 p;
uniform float isSun, spin, phase, flip;

float hash(vec3 v) { return fract(sin(dot(v, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float noise(vec3 v) {
  vec3 i = floor(v), f = fract(v);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float rough(vec3 v) { return noise(v) * 0.55 + noise(v * 2.7) * 0.3 + noise(v * 7.0) * 0.15; }

void main() {
  float r = length(p);
  if (r > 1.0) discard;
  vec3 n = vec3(p, sqrt(1.0 - r * r));
  vec3 s = vec3(n.x * cos(spin) + n.z * sin(spin), n.y, n.z * cos(spin) - n.x * sin(spin));
  vec3 colour;
  if (isSun > 0.5) {
    colour = mix(vec3(0.95, 0.35, 0.0), vec3(1.0, 0.92, 0.45), rough(s * 7.0)) * (0.65 + 0.35 * n.z);
  } else {
    float tone = 0.35 + 0.45 * rough(s * 3.0) + 0.2 * noise(s * 14.0);
    float a = phase * 6.28318530718;
    vec3 light = vec3(flip * sin(a), 0.0, -cos(a));
    colour = vec3(tone) * (0.08 + 0.92 * smoothstep(-0.05, 0.25, dot(n, light)));
  }
  gl_FragColor = vec4(colour, 1.0);
}`;

const VERTEX = "attribute vec2 c; varying vec2 p; void main() { p = c; gl_Position = vec4(c, 0.0, 1.0); }";

function Orb({ type, phase = 0, flip = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const gl = ref.current.getContext("webgl");
    if (!gl) return;
    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "c");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const set = (name, value) => gl.uniform1f(gl.getUniformLocation(program, name), value);
    set("isSun", type === "sun" ? 1 : 0);
    set("phase", phase);
    set("flip", flip ? -1 : 1);

    // only the Sun turns; the Moon always shows us the same face
    const moving = type === "sun" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    const draw = (now) => {
      set("spin", moving ? now / 8000 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (moving) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [type, phase, flip]);

  return <canvas ref={ref} width="400" height="400" className="orb" role="img" aria-label={type === "sun" ? "Sun" : "Moon"} />;
}

export default Orb;
