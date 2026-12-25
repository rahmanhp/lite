/** Drawn pictures for the demos, so the docs need no photos. Their colors are part of the picture, not of the theme. */

const DAY = { sky: ["#9ed0ff", "#e9f5ff"], sun: "#ffd166", far: "#8fb9a8", near: "#5b9a78", front: "#3c7a5a" };
const NIGHT = { sky: ["#0b1437", "#33407a"], sun: "#f4f1de", far: "#2c3e63", near: "#1f2f50", front: "#141f38" };

export function Valley({ night = false, label }: { night?: boolean; label: string }) {
  const c = night ? NIGHT : DAY;
  const id = night ? "valley-night" : "valley-day";
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky[0]} />
          <stop offset="1" stopColor={c.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id})`} />
      <circle cx="450" cy="95" r="34" fill={c.sun} />
      {night && [60, 130, 210, 290, 350, 540, 600].map((x, i) => <circle key={x} cx={x} cy={30 + ((i * 37) % 90)} r={1.5 + (i % 2)} fill="#fff" />)}
      <path d="M0 220 120 120l90 80 110-110 130 130 90-60 100 80v140H0Z" fill={c.far} />
      <path d="M0 270c120-60 220-40 320 0s220 20 320-30v120H0Z" fill={c.near} />
      <path d="M0 320c160-40 300-10 640 0v40H0Z" fill={c.front} />
      <path d="M150 285v-34l24-18 24 18v34Z" fill={night ? "#0d1528" : "#fff"} />
      <rect x="168" y="258" width="12" height="14" fill={night ? "#ffd166" : "#5b7fa8"} />
    </svg>
  );
}

const PLACES = [
  ["#8ecae6", "#219ebc", "#126782"],
  ["#cdb4db", "#8e7dbe", "#4a4e8a"],
  ["#d8f3dc", "#74c69d", "#2d6a4f"],
  ["#ffe8d6", "#f4a261", "#2a9d8f"],
  ["#dbe7f5", "#8d99ae", "#475569"],
];

export function Place({ index }: { index: number }) {
  const [sky, middle, front] = PLACES[index % PLACES.length];
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="aspect-16/9 w-full">
      <rect width="320" height="180" fill={sky} />
      <circle cx={70 + index * 40} cy="50" r="20" fill="#fff" opacity="0.8" />
      <path d={index % 2 ? "M0 130 40 80h40v30h40V60h50v50h40V85h50v30h60v65H0Z" : "M0 130 80 70l60 50 80-70 100 80v50H0Z"} fill={middle} />
      <path d="M0 150c100-30 200 10 320-10v40H0Z" fill={front} />
    </svg>
  );
}
