import "./Landscape.css";

// Scenery drawn in a 1600 x 900 box, the same 16:9 shape as the sky.
// "dim" parts darken at night. Windows, lamps and fireflies stay bright.

const HOUSES = [
  { x: 190, y: 735, s: 1.15, wall: "#e9c9a0", roof: "#a8432f", smoke: true },
  { x: 370, y: 690, s: 0.85, wall: "#f1e3c6", roof: "#6d4a7e" },
  { x: 520, y: 745, s: 1, wall: "#c9d6c2", roof: "#8a3b2a", smoke: true },
  { x: 1080, y: 705, s: 0.8, wall: "#f4d8b0", roof: "#3f6b7a" },
  { x: 1230, y: 755, s: 1.1, wall: "#e6b8a2", roof: "#7b2f3a", smoke: true },
  { x: 1430, y: 725, s: 0.9, wall: "#efe6d2", roof: "#9a5b24" },
];

const TREES = [
  [60, 730, 1.2], [110, 760, 0.9], [285, 715, 0.8], [640, 720, 0.75], [690, 752, 1],
  [990, 735, 0.9], [1150, 700, 0.65], [1340, 730, 0.85], [1520, 760, 1.25], [1575, 720, 0.9],
];

const FIREFLIES = [
  [130, 800], [300, 830], [450, 795], [610, 850], [700, 790], [930, 810],
  [1020, 860], [1180, 815], [1360, 840], [1490, 800],
];

// Seeded random numbers, so the scenery is identical on every render
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Turns a few key points into a rough, natural looking ridge line
function ridge(points, rough, seed, steps = 5) {
  const rand = seeded(seed);
  let line = points;
  for (let n = 0; n < steps; n++) {
    const next = [line[0]];
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      next.push([(ax + bx) / 2, (ay + by) / 2 + (rand() - 0.5) * rough * 0.55 ** n], line[i]);
    }
    line = next;
  }
  return line;
}

const path = (line) => "M" + line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
const area = (line) => `${path(line)} L1600 900 L0 900 Z`;

const BACK = ridge([[0, 545], [110, 505], [260, 560], [420, 480], [640, 570], [850, 510], [960, 455], [1180, 545], [1340, 470], [1600, 540]], 34, 11);
const PEAKS = [[0, 610], [190, 430], [345, 555], [520, 390], [730, 585], [820, 610], [905, 560], [1095, 400], [1280, 555], [1425, 445], [1600, 575]];
const MAIN = ridge(PEAKS, 30, 7);
// the shaded right face of each large peak
const SHADES = [[190, 430, 345, 555], [520, 390, 730, 585], [1095, 400, 1280, 555], [1425, 445, 1600, 575]].map(
  ([x, y, ex, ey], i) =>
    path([...ridge([[x, y], [ex, ey]], 26, 31 + i), [ex - 60, 660], ...ridge([[x + 25, 660], [x, y]], 46, 61 + i)]) + " Z"
);
const SNOW = path([[0, 300], [1600, 300], ...ridge([[1600, 490], [1425, 505], [1270, 450], [1095, 485], [900, 450], [690, 440], [520, 482], [350, 440], [190, 492], [0, 450]], 70, 5)]) + " Z";
const HILLS = ridge([[0, 570], [190, 545], [420, 610], [640, 655], [800, 668], [990, 645], [1230, 575], [1420, 548], [1600, 565]], 22, 19);
const GROUND = ridge([[0, 668], [260, 650], [520, 682], [800, 672], [1060, 660], [1300, 678], [1600, 655]], 14, 23);

const rand = seeded(97);
// distant forest: small pines following the hill line, denser at the sides
const FOREST = HILLS.filter((_, i) => i % 2 === 0)
  .flatMap(([x, y]) => [0, 1].map((row) => [x + rand() * 16 - 8, y + 6 + row * 17 + rand() * 9, 7 + rand() * 8]))
  .filter(([x]) => x < 620 || x > 990)
  .sort((a, b) => a[1] - b[1]);
const GRASS = Array.from({ length: 420 }, () => [rand() * 1600, 690 + rand() * 210]);

// the swollen river while it rains
const FLOOD = "M752 668 C800 705 640 735 705 775 C760 815 610 850 540 900 H1055 C990 850 1085 815 955 775 C860 738 945 700 842 668 Z";
const RIVER = "M786 668 C840 705 700 735 770 775 C840 815 700 850 650 900 H930 C900 850 990 815 880 775 C800 738 900 700 806 668 Z";
const DROPS = [[790, 690], [775, 735], [800, 770], [720, 868], [860, 790], [745, 800], [840, 885], [900, 872], [650, 885], [925, 800]];
const PUDDLES = [[150, 824, 46], [420, 841, 60], [1110, 822, 52], [1390, 842, 70]];

function River({ rain, snow }) {
  return (
    <g className="dim">
      <path fill={snow ? "#c7deef" : "url(#water)"} stroke="#8a8266" strokeWidth="7" d={RIVER} />
      {rain && <path className="flood" fill="url(#water)" stroke="#a9c7d6" strokeWidth="5" d={FLOOD} />}
      <g className="ripples">
        <path d="M795 672 C855 708 735 737 812 776 C895 818 790 855 760 900" />
        <path d="M790 680 C830 710 715 737 785 776 C850 815 735 855 700 900" />
        {rain && (
          <>
            <path d="M770 672 C815 705 670 737 735 776 C800 815 665 855 615 900" />
            <path d="M822 672 C900 705 800 737 905 776 C990 815 900 855 975 900" />
            <path d="M805 690 C860 712 770 737 858 776 C940 815 840 855 865 900" />
          </>
        )}
      </g>
      {rain && DROPS.map(([x, y], i) => (
        <ellipse key={x + y} className="splash" cx={x} cy={y} rx="12" ry="4" style={{ animationDelay: `${-i * 0.17}s` }} />
      ))}
      {snow && [[780, 730, 20], [830, 800, 30], [730, 860, 36], [870, 875, 24]].map(([x, y, r]) => (
        <ellipse key={y} cx={x} cy={y} rx={r} ry={r / 3} fill="#f4f9ff" opacity="0.85" />
      ))}
    </g>
  );
}

function Terrain({ snow }) {
  return (
    <>
      <path className="dim" fill={snow ? "#dce7f5" : "url(#far)"} d={area(BACK)} />
      <rect y="420" width="1600" height="230" fill="url(#haze)" className="haze" />
      <g className="dim">
        <path fill="url(#rock)" d={area(MAIN)} />
        <clipPath id="peaks"><path d={area(MAIN)} /></clipPath>
        <g clipPath="url(#peaks)">
          <path fill="url(#snow)" d={SNOW} />
          {SHADES.map((d) => <path key={d} d={d} fill="#1b2a4a" opacity="0.32" />)}
          {PEAKS.filter(([, y]) => y < 500).map(([x, y], i) => (
            <path key={x} d={[-55, -18, 30, 70].map((dx, j) => path(ridge([[x, y + 8], [x + dx, y + 100 + j * 12]], 24, 80 + i * 4 + j, 4))).join(" ")}
              fill="none" stroke="#2c3b58" strokeOpacity="0.35" strokeWidth="2" />
          ))}
        </g>
      </g>
      <rect y="520" width="1600" height="160" fill="url(#haze)" className="haze" />
      <g className="dim">
        <path fill={snow ? "url(#snow)" : "url(#hill)"} d={area(HILLS)} />
        {FOREST.map(([x, y, h]) => (
          <path key={`${x}`} fill={snow ? (h > 11 ? "#c3d4e6" : "#e8f0fa") : h > 11 ? "#1f4a37" : "#2a5a42"}
            d={`M${x} ${y - h * 2.2} L${x + h * 0.7} ${y} L${x - h * 0.7} ${y} Z`} />
        ))}
        <path fill={snow ? "url(#snow)" : "url(#grass)"} d={area(GROUND)} />
        {GRASS.map(([x, y]) => (
          <path key={x} d={`M${x} ${y} l-3 -7 M${x} ${y} l1 -9 M${x} ${y} l4 -6`} stroke={snow ? "#b4c4da" : "#3d6b32"} strokeWidth="1.3" fill="none" />
        ))}
      </g>
    </>
  );
}

function Defs() {
  const grad = (id, stops) => (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c, a = 1]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
    </linearGradient>
  );
  return (
    <defs>
      {grad("far", [[0, "#93a9c9"], [0.5, "#a9bdd6"]])}
      {grad("rock", [[0, "#5b6680"], [0.35, "#66738c"], [0.65, "#6f849a"]])}
      {grad("snow", [[0, "#ffffff"], [1, "#d3dff0"]])}
      {grad("haze", [[0, "#cfe0f2", 0], [0.7, "#cfe0f2", 0.45], [1, "#cfe0f2", 0]])}
      {grad("hill", [[0, "#4c7a55"], [1, "#2f5a3c"]])}
      {grad("grass", [[0, "#7ba355"], [1, "#3f6a33"]])}
      {grad("water", [[0, "#b9d8ee"], [0.4, "#5d9cc6"], [1, "#2b5f8c"]])}
      {grad("road", [[0, "#77736f"], [1, "#4e4b49"]])}
      {grad("roofShade", [[0, "#fff", 0.18], [1, "#000", 0.28]])}
      {grad("wallShade", [[0, "#000", 0.22], [0.35, "#000", 0], [1, "#000", 0.12]])}
    </defs>
  );
}

function House({ x, y, s, wall, roof, smoke, snow }) {
  // the origin is the middle of the house floor
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {smoke && (
        <g transform="translate(29 -112)">
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} className="smoke" r="9" style={{ animationDelay: `${-i * 1.3}s` }} />
          ))}
        </g>
      )}
      <g className="dim">
        <ellipse cx="18" cy="2" rx="92" ry="9" fill="#000" opacity="0.28" />
        <path d="M50 -62 L82 -74 V-10 L50 0 Z" fill={wall} />
        <path d="M50 -62 L82 -74 V-10 L50 0 Z" fill="#000" opacity="0.3" />
        <rect x="20" y="-112" width="17" height="44" fill="#7a5a4c" />
        <rect x="17" y="-116" width="23" height="6" fill="#4d3a33" />
        <rect x="-50" y="-62" width="100" height="62" fill={wall} />
        <rect x="-50" y="-62" width="100" height="62" fill="url(#wallShade)" />
        <path d="M-50 -58 L0 -102 L50 -58 Z" fill={wall} />
        <path d="M0 -112 L36 -124 L98 -70 L64 -56 Z" fill={roof} />
        <path d="M0 -112 L36 -124 L98 -70 L64 -56 Z" fill="#000" opacity="0.18" />
        <path d="M8 -105 L44 -117 M20 -94 L56 -106 M33 -83 L69 -95 M46 -72 L82 -84" stroke="#000" strokeOpacity="0.3" strokeWidth="2" />
        <path d="M-64 -55 L0 -112 L64 -55 L57 -51 L0 -101 L-57 -51 Z" fill={roof} />
        <path d="M-64 -55 L0 -112 L64 -55 L57 -51 L0 -101 L-57 -51 Z" fill="url(#roofShade)" />
        <rect x="-50" y="-7" width="100" height="7" fill="#77706a" />
        {snow && (
          <g fill="#f7fbff">
            <path d="M0 -114 L36 -126 L98 -72 L64 -58 Z" />
            <path d="M-66 -55 L0 -115 L66 -55 Q57 -46 50 -58 L0 -100 L-50 -58 Q-58 -46 -66 -55 Z" />
            <rect x="15" y="-121" width="27" height="8" rx="4" />
            <path d="M-72 2 Q-40 -11 -12 0 H14 Q55 -13 98 -5 L104 5 H-76 Z" />
          </g>
        )}
        <path d="M58 -40 l14 -5 v18 l-14 5 Z" fill="#33495c" />
        <rect x="-12" y="-37" width="24" height="37" fill="#e9e2d2" />
        <rect x="-9" y="-34" width="18" height="34" fill="#5a3724" />
        <circle cx="5" cy="-16" r="2" fill="#e8c56a" />
      </g>
      {[-42, 20].map((wx) => (
        <g key={wx}>
          <rect x={wx - 3} y="-47" width="28" height="28" fill="#e9e2d2" className="dim" />
          <rect className="window" x={wx} y="-44" width="22" height="22" />
          {snow && <rect x={wx - 5} y="-22" width="32" height="6" rx="3" fill="#f7fbff" className="dim" />}
          <path d={`M${wx + 11} -44 v22 M${wx} -33 h22`} stroke="#4a2f22" strokeWidth="2" />
        </g>
      ))}
      <circle className="window" cx="0" cy="-76" r="8" />
    </g>
  );
}

const AUTUMN = ["#d9822b", "#c0492c", "#e2b13c"];
const CROWN = [[0, -82, 34], [-24, -60, 25], [24, -60, 25], [0, -52, 28], [0, -110, 22]];
const LEAF = "M0 -7 Q7 -2 0 7 Q-7 -2 0 -7 Z";

// A broadleaf tree that sheds its leaves (pines don't)
function AutumnTree({ x, y, s, i }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="dim">
        <rect x="-6" y="-50" width="12" height="52" fill="#5b3a26" />
        <g className="sway" style={{ animationDelay: `${-i * 0.7}s` }}>
          {CROWN.map(([cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill={AUTUMN[(i + j) % 3]} />)}
        </g>
        {[0, 1, 2, 3, 4, 5].map((j) => (
          <g key={j} transform={`translate(${((j * 23) % 61) - 30} ${-90 + ((j * 17) % 40)})`}>
            <path className="falling" d={LEAF} fill={AUTUMN[j % 3]} style={{ animationDelay: `${-(i * 0.9 + j * 1.1)}s` }} />
          </g>
        ))}
      </g>
    </g>
  );
}

// Leaves blown across the whole valley
function Gusts({ autumn }) {
  const colors = autumn ? AUTUMN : ["#8fae3f", "#b08a3e", "#6f9440"];
  return (
    <g className="dim">
      {Array.from({ length: 45 }, (_, i) => (
        <g key={i} transform={`translate(0 ${420 + ((i * 83) % 440)})`}>
          <path className="gust" d={LEAF} fill={colors[i % 3]}
            style={{ animationDelay: `${-((i * 0.73) % 6)}s`, animationDuration: `${3 + (i % 5) * 0.7}s` }} />
        </g>
      ))}
      {[470, 610, 740].map((y, i) => (
        <path key={y} className="streak" d={`M0 ${y} q90 -26 180 0 t180 0`} style={{ animationDelay: `${-i * 1.4}s` }} />
      ))}
    </g>
  );
}

function Tree({ x, y, s, i, snow }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="dim">
        <rect x="-5" y="-20" width="10" height="22" fill="#5b3a26" />
        <g className="sway" style={{ animationDelay: `${-i * 0.7}s` }}>
          <path d="M0 -130 L9 -108 L4 -109 L18 -88 L9 -90 L27 -66 L16 -69 L34 -42 L20 -46 L40 -14 L14 -22 L0 -12 L-16 -22 L-40 -14 L-20 -46 L-34 -42 L-16 -69 L-27 -66 L-9 -90 L-18 -88 L-4 -109 L-9 -108 Z" fill="#2b6043" />
          <path d="M0 -130 L9 -108 L4 -109 L18 -88 L9 -90 L27 -66 L16 -69 L34 -42 L20 -46 L40 -14 L14 -22 L0 -12 Z" fill="#000" opacity="0.28" />
          {snow && (
            <path fill="#f7fbff" d="M0 -131 L11 -105 L0 -111 L-11 -105 Z M-20 -84 L0 -96 L20 -84 L8 -87 L0 -81 L-8 -87 Z M-30 -60 L0 -76 L30 -60 L12 -65 L0 -57 L-12 -65 Z M-38 -36 L0 -52 L38 -36 L16 -41 L0 -32 L-16 -41 Z" />
          )}
        </g>
      </g>
    </g>
  );
}

function Person({ className, shirt, umbrella }) {
  return (
    <g className={className}>
      <g className="bob dim">
        <circle cy="-36" r="7" fill="#e3b08a" />
        {umbrella && (
          <>
            <path d="M6 -22 V-52" stroke="#222" strokeWidth="2" />
            <path d="M-14 -50 Q6 -72 26 -50 Z" fill={shirt} />
          </>
        )}
        <path d="M0 -29 V-12" stroke={shirt} strokeWidth="9" strokeLinecap="round" />
        <path className="leg" d="M0 -13 L-5 0" stroke="#26303f" strokeWidth="4" strokeLinecap="round" />
        <path className="leg other" d="M0 -13 L5 0" stroke="#26303f" strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Car() {
  return (
    <g className="car">
      <path className="beam" d="M58 -14 L170 -30 L170 8 Z" />
      <g className="dim">
        <path d="M-56 -8 V-24 H-30 L-16 -44 H24 L40 -24 H56 Q62 -22 60 -8 Z" fill="#d8453b" />
        <path d="M-22 -27 L-12 -39 H2 V-27 Z M7 -27 V-39 H21 L31 -27 Z" fill="#bfe3f5" />
        {[-32, 34].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="-6" r="12" fill="#1b1b22" />
            <circle cx={cx} cy="-6" r="4" fill="#c9ced6" />
          </g>
        ))}
      </g>
      <circle className="window" cx="58" cy="-15" r="4" />
    </g>
  );
}

function Landscape({ light, birds, scene, windy, autumn }) {
  const rain = scene === "rain" || scene === "storm";
  const snow = scene === "snow";

  return (
    <svg className={`scenery ${light} ${scene}${windy ? " windy" : ""}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Defs />
      {birds && (
        <g className="flock">
          {[[0, 250], [55, 225], [60, 275], [115, 255]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path className="bird" style={{ animationDelay: `${-i * 0.2}s` }} d="M-14 0 Q-7 -10 0 0 Q7 -10 14 0" />
            </g>
          ))}
        </g>
      )}

      <Terrain snow={snow} />

      {/* windmill on the right slope */}
      <g transform="translate(1340 565)">
        <g className="dim">
          <path d="M-20 75 L-8 0 H8 L20 75 Z" fill="#d9d3c7" />
          <g className="blades">
            {[0, 90, 180, 270].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M0 0 L8 -68 L24 -64 Z" fill="#f2efe8" />
            ))}
          </g>
          <circle r="7" fill="#7b4b32" />
        </g>
      </g>

      <River rain={rain} snow={snow} />

      {TREES.map(([x, y, s], i) => autumn
        ? <AutumnTree key={x} x={x} y={y} s={s} i={i} />
        : <Tree key={x} x={x} y={y} s={s} i={i} snow={snow} />)}
      {HOUSES.map((h) => <House key={h.x} {...h} snow={snow} />)}

      {/* road and bridge */}
      <g className="dim">
        <rect y="812" width="1600" height="38" fill={snow ? "#e8f0fa" : "url(#road)"} />
        <path d="M0 813 H1600 M0 849 H1600" stroke="#a9a196" strokeWidth="3" />
        {snow ? (
          // tyre tracks in the snow
          <path d="M0 830 H1600 M0 842 H1600" stroke="#9aabc2" strokeWidth="5" />
        ) : (
          <path d="M0 831 H1600" stroke="#f3e6b0" strokeWidth="3" strokeDasharray="28 24" />
        )}
        {rain && PUDDLES.map(([x, y, rx]) => (
          <ellipse key={x} cx={x} cy={y} rx={rx} ry="6" fill="#a9cbe4" opacity="0.7" />
        ))}
        <path d={rain ? "M590 808 H1010 M590 854 H1010" : "M640 808 H950 M640 854 H950"} stroke="#8b5a36" strokeWidth="9" />
      </g>

      {windy && <Gusts autumn={autumn} />}
      <Car />
      <Person className="walker one" shirt="#f2a63b" umbrella={rain} />
      <Person className="walker two" shirt="#8e5bd1" umbrella={rain} />

      {light !== "day" && !rain && !snow && FIREFLIES.map(([x, y], i) => (
        <circle key={x} className="firefly" cx={x} cy={y} r="3.5" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
    </svg>
  );
}

export default Landscape;
