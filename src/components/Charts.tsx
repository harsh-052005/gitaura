import { useState } from "react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  Tooltip,
  PieChart,
  Pie,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  PolarRadiusAxis,
} from "recharts";
import { type Report, analyze, labels, languages } from "@/lib/model";
const palette = [
  "#3178c6",
  "#f1e05a",
  "#a78bfa",
  "#86efac",
  "#fb7185",
  "#67e8f9",
];
const colors: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  HTML: "#e34c26",
  CSS: "#663399",
  Java: "#b07219",
};
export function Languages({ d }: { d: Report }) {
  const [fork, set] = useState(false),
    [focus, on] = useState("");
  const sample = d.r.filter((r) => r.bytes && (fork || !r.fork));
  const data = languages(sample).map((x, i) => ({
    ...x,
    fill: colors[x.name] || palette[i % 6],
    opacity: !focus || focus === x.name ? 1 : 0.3,
  }));
  return (
    <article>
      <h3>Language DNA</h3>
      <label>
        <input type="checkbox" checked={fork} onChange={() => set(!fork)} />{" "}
        Include forks
      </label>
      <p>
        Bytes sampled across {sample.length} repositories · up to six recent
        projects, originals first
      </p>
      {data.length ? (
        <>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={data}
                dataKey="n"
                innerRadius={63}
                stroke="none"
                paddingAngle={0.4}
                onMouseEnter={(_, i) => on(data[i].name)}
                onMouseLeave={() => on("")}
              />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          {data.map((x) => (
            <button
              key={x.name}
              className="block text-left text-sm py-1"
              onMouseEnter={() => on(x.name)}
              onMouseLeave={() => on("")}
              onFocus={() => on(x.name)}
              onBlur={() => on("")}
            >
              <span style={{ color: x.fill }}>●</span> {x.name} ·{" "}
              {x.pct.toFixed(2)}% · {x.n.toLocaleString()} B · {x.count} repos
            </button>
          ))}
        </>
      ) : (
        <p>No byte data available</p>
      )}
    </article>
  );
}
export function Activity({ d }: { d: Report }) {
  const [range, set] = useState(365),
    [mode, change] = useState("Repositories"),
    [tip, show] = useState("");
  const { days, r } = d,
    a = analyze(d),
    best = days.reduce(
      (p, x) => (p.contributionCount > x.contributionCount ? p : x),
      days[0],
    );
  const rows = new Map<string, number>();
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dates = Array.from({ length: range }, (_, i) =>
    new Date(Date.parse(d.time) - (range - i - 1) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  if (mode === "Repositories") {
    for (const date of dates) rows.set(date.slice(0, 7), 0);
    for (const repo of r)
      if (repo.created_at >= dates[0]) {
        const key = repo.created_at.slice(0, 7);
        rows.set(key, (rows.get(key) || 0) + 1);
      }
  } else
    for (const [i, x] of days.slice(-range).entries()) {
      const key =
        mode === "Weekdays"
          ? names[new Date(x.date).getUTCDay()]
          : mode === "Monthly"
            ? x.date.slice(0, 7)
            : "W" + (1 + Math.floor(i / 7));
      rows.set(
        key,
        (rows.get(key) || 0) +
          (mode === "Active days"
            ? Number(x.contributionCount > 0)
            : x.contributionCount),
      );
    }
  const data = Array.from(rows, ([name, value]) => ({ name, value }));
  return (
    <article>
      <h3>Contribution calendar</h3>
      {best ? (
        <>
          <div className="overflow-auto">
            <div style={{ width: 820 }}>
              <div className="flex justify-around text-xs">
                {[...new Set(days.map((x) => x.date.slice(0, 7)))].map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
              <div className="flex text-xs">
                <div>
                  {names.map((n) => (
                    <div key={n} style={{ height: 15 }}>
                      {n}
                    </div>
                  ))}
                </div>
                <div
                  className="heat grow"
                  style={{ gridAutoColumns: 12, padding: 0 }}
                >
                  {days.map((x, i) => {
                    const t =
                      x.date + " · " + x.contributionCount + " contributions";
                    return (
                      <button
                        key={x.date}
                        aria-label={t}
                        title={t}
                        onFocus={() => show(t)}
                        onMouseEnter={() => show(t)}
                        onClick={() => show(t)}
                        style={{
                          gridRow: new Date(x.date).getUTCDay() + 1,
                          background:
                            "color-mix(in srgb,var(--lime) " +
                            [6, 28, 50, 76, 100][
                              Math.ceil(
                                (4 * x.contributionCount) /
                                  (best.contributionCount || 1),
                              )
                            ] +
                            "%,var(--card))",
                          animationDelay: i * 2 + "ms",
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <p aria-live="polite">{tip || "Focus a day for details"}</p>
          <p>
            Peak {best.date} · {best.contributionCount} contributions ·{" "}
            {(a.total / days.length).toFixed(2)} daily average
          </p>
        </>
      ) : (
        <p>Calendar unavailable</p>
      )}
      <div className="row">
        <select
          aria-label="Activity"
          value={mode}
          onChange={(e) => change(e.target.value)}
        >
          {[
            "Repositories",
            ...(days.length
              ? ["Monthly", "Weekly", "Weekdays", "Active days"]
              : []),
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Range"
          value={range}
          onChange={(e) => set(+e.target.value)}
        >
          {[30, 90, 183, 365].map((x) => (
            <option value={x} key={x}>
              {x} days
            </option>
          ))}
        </select>
      </div>
      <p>
        {mode === "Repositories"
          ? "Repositories created in sample"
          : mode === "Active days"
            ? "Active days per seven-day interval"
            : "Contributions"}
      </p>
      <ResponsiveContainer width="100%" height={190}>
        <BarChart data={data}>
          <XAxis dataKey="name" fontSize={11} />
          <Tooltip />
          <Bar dataKey="value" fill="var(--lime)" radius={4} />
        </BarChart>
      </ResponsiveContainer>
      <details>
        <summary>Chart values</summary>
        {data.map((x) => x.name + " · " + x.value).join(" / ")}
      </details>
      <h3>Recent public events</h3>
      {d.events.length
        ? d.events.map((x, i) => <p key={i}>{x}</p>)
        : "No events returned"}
    </article>
  );
}
export function RadarView({ d }: { d: Report }) {
  const values = analyze(d).values;
  const rows = [0, 4, 1, 2, 3, 5]
    .map((i) => ({
      axis: i === 5 ? "Community" : labels[i],
      value:
        i === 5
          ? d.r.length
            ? Math.min(
                100,
                d.r.reduce(
                  (s, r) => s + r.stargazers_count + r.forks_count,
                  0,
                ) * 2,
              )
            : null
          : values[i],
    }))
    .filter((x) => x.value !== null);
  return (
    <>
      <p>Radar · available dimensions only</p>
      {rows.length >= 3 && (
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={rows} outerRadius="55%">
            <PolarGrid />
            <PolarRadiusAxis domain={[0, 100]} tick={false} />
            <PolarAngleAxis dataKey="axis" fontSize={10} />
            <Radar
              dataKey="value"
              stroke="var(--lime)"
              fill="var(--lime)"
              fillOpacity={0.3}
            />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      )}
      {rows.map((x) => x.axis + " " + Math.round(x.value!)).join(" · ")}
    </>
  );
}
