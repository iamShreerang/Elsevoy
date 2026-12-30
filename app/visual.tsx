import { useState } from "react";
const icons = [
  "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  "M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M16 8L13 13L8 16L11 11Z",
  "M12 21L3 12C-2 4 7 1 12 7C17 1 26 4 21 12Z",
  "M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21C4 12 20 12 20 21",
  "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z",
  "M5 12H19M13 6L19 12L13 18",
  "M7 17L17 7M7 7H17V17",
  "M3 19L9 12L13 16L21 5M14 5H21V12",
];
export function Icon({ i }: { i: number }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[i]} />
    </svg>
  );
}
export function Chart({ series }: { series: number[][] }) {
  const [month, move] = useState(12);
  const max = Math.max(1, ...series.flat()),
    min = Math.min(0, ...series.flat()),
    x = (i: number) => 15 + i * 46,
    y = (v: number) => 15 + ((max - v) / (max - min)) * 144;
  return (
    <section className="chart">
      <div className="row">
        <b>Cash over time</b>
        <small>MONTH {month}</small>
      </div>
      <svg viewBox="0 0 582 179" width="100%" aria-hidden>
        {[0, 3, 6, 9, 12].map((i) => (
          <path key={i} stroke="#ffffff16" d={"M" + x(i) + " 8v158"} />
        ))}
        <path
          d={"M15 " + y(0) + "h552"}
          stroke="#ffffff66"
          strokeDasharray="4 5"
        />
        <path d={"M" + x(month) + " 6v164"} stroke="#fff8" />
        {series.map((s, i) => (
          <g key={i} stroke={["#9caefa", "#ffbe75", "#6bdfc6"][i]} fill="none">
            <polyline
              className="draw"
              points={s.map((v, j) => x(j) + "," + y(v)).join(" ")}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle
              cx={x(month)}
              cy={y(s[month])}
              r={6 - i}
              fill="#11232a"
              strokeWidth="3"
            />
          </g>
        ))}
      </svg>
      <input
        type="range"
        aria-label="Month of comparison"
        min={0}
        max={12}
        value={month}
        onChange={(e) => move(+e.target.value)}
      />
      {series.map((s, i) => (
        <div className="row" key={i}>
          <span style={{ color: ["#9caefa", "#ffbe75", "#6bdfc6"][i] }}>
            ●　{["Stay", "Change now", "Wait 3 months"][i]}
          </span>
          <b>₹{s[month].toLocaleString("en-IN")}</b>
        </div>
      ))}
    </section>
  );
}
