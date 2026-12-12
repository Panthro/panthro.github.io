import { useState } from "react";

type Point = {
  /** ISO date, e.g. "2026-10-18". */
  date: string;
  value: number;
};

type Marker = {
  date: string;
  /** Short label drawn at the top of the marker line. */
  label: string;
};

type Props = {
  title?: string;
  /** What the y value counts, e.g. "grandfathered violations". */
  unit: string;
  points: Point[];
  markers?: Marker[];
  caption?: string;
};

const W = 640;
const H = 260;
const PAD = { top: 36, right: 16, bottom: 28, left: 44 };

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * A single-series line over time with labelled markers for moments the rules
 * changed. Hover or focus a point for its value; a table view is included for
 * screen readers.
 */
export function RatchetChart({ title, unit, points, markers = [], caption }: Props) {
  const [hover, setHover] = useState<number | null>(null);

  const times = points.map((p) => Date.parse(p.date));
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const max = Math.max(...points.map((p) => p.value));
  const yMax = Math.ceil(max / 500) * 500;

  const x = (iso: string) => PAD.left + ((Date.parse(iso) - t0) / (t1 - t0)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / yMax) * (H - PAD.top - PAD.bottom);

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const ticks = Array.from({ length: yMax / 500 + 1 }, (_, i) => i * 500);
  const active = hover === null ? null : points[hover];

  const show = (index: number) => {
    if (hover !== index) window.posthog?.capture("ratchet_chart_point_viewed", { date: points[index].date });
    setHover(index);
  };

  return (
    <figure suppressHydrationWarning className="article-reveal not-prose my-12" aria-label={title ?? "Ratchet over time"}>
      {title && <div className="font-mono text-xs text-meta tracking-wider mb-4">{title}</div>}

      <div className="relative border border-zinc-200 dark:border-zinc-800 p-2 sm:p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${unit} over time`}>
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y(t)}
                y2={y(t)}
                className="stroke-zinc-200 dark:stroke-zinc-800"
                strokeWidth={1}
              />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[11px]">
                {t.toLocaleString("en-GB")}
              </text>
            </g>
          ))}

          {markers.map((m, i) => (
            <g key={m.date}>
              <line
                x1={x(m.date)}
                x2={x(m.date)}
                y1={PAD.top - 4 - (i % 2) * 14}
                y2={H - PAD.bottom}
                className="stroke-zinc-400 dark:stroke-zinc-500"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <text
                x={x(m.date) - 4}
                y={PAD.top - 8 - (i % 2) * 14}
                textAnchor="end"
                className="fill-zinc-600 dark:fill-zinc-300 font-mono text-[11px]"
              >
                {m.label}
              </text>
            </g>
          ))}

          <path d={path} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-lime-600 dark:stroke-lime-400" />

          {points.map((p, i) => (
            <circle
              key={p.date}
              cx={x(p.date)}
              cy={y(p.value)}
              r={hover === i ? 5 : 3}
              className="fill-lime-600 dark:fill-lime-400 stroke-white dark:stroke-zinc-950"
              strokeWidth={2}
            />
          ))}

          <text x={PAD.left} y={H - 8} className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[11px]">
            {fmtDate(points[0].date)}
          </text>
          <text x={W - PAD.right} y={H - 8} textAnchor="end" className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[11px]">
            {fmtDate(points[points.length - 1].date)}
          </text>

          {points.map((p, i) => {
            const prev = i === 0 ? x(p.date) : (x(points[i - 1].date) + x(p.date)) / 2;
            const nextX = i === points.length - 1 ? x(p.date) : (x(points[i + 1].date) + x(p.date)) / 2;
            return (
              <rect
                key={`hit-${p.date}`}
                x={prev}
                y={PAD.top}
                width={Math.max(nextX - prev, 8)}
                height={H - PAD.top - PAD.bottom}
                fill="transparent"
                tabIndex={0}
                aria-label={`${fmtDate(p.date)}: ${p.value} ${unit}`}
                onMouseEnter={() => show(i)}
                onFocus={() => show(i)}
                onMouseLeave={() => setHover(null)}
                onBlur={() => setHover(null)}
                className="focus:outline-none"
              />
            );
          })}

          {active && (
            <line
              x1={x(active.date)}
              x2={x(active.date)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              className="stroke-zinc-400 dark:stroke-zinc-500 pointer-events-none"
              strokeWidth={1}
            />
          )}
        </svg>

        {active && (
          <div
            className="pointer-events-none absolute top-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 font-mono text-xs shadow-sm"
            style={{
              left: `${(x(active.date) / W) * 100}%`,
              transform: x(active.date) > W / 2 ? "translateX(calc(-100% - 8px))" : "translateX(8px)",
            }}
          >
            <div className="text-meta">{fmtDate(active.date)}</div>
            <div className="text-heading">
              {active.value.toLocaleString("en-GB")} {unit}
            </div>
          </div>
        )}

        <table className="sr-only">
          <caption>{unit} by date</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <td>{p.date}</td>
                <td>{p.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {caption && (
        <figcaption className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{caption}</figcaption>
      )}
    </figure>
  );
}
