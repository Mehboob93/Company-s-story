import {
  Bar, BarChart, CartesianGrid, LabelList, Rectangle, ReferenceArea, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { crore, result } from "../lib/format.js";

const COLOURS = { revenue: "#2563eb", profit: "#15803d", loss: "#dc2626" };
const toCrore = (v) => (v === null ? null : v / 1e7);
const minSize = (v) => (v === null || v === undefined ? 0 : 3);

function ValueLabel({ x, y, width, height, value }) {
  if (value === null || value === undefined) return null;
  const cx = x + width / 2;
  const text = Math.abs(value).toFixed(2);

  if (value < 0)
    return (
      <text x={cx} y={Math.max(y, y + height) + 16} textAnchor="middle" fontSize={16} fill={COLOURS.loss}>
        {text}
      </text>
    );

  const edge = Math.min(y, y + height) - 4;
  return (
    <text x={cx} y={edge} transform={`rotate(-90 ${cx} ${edge})`}
      dominantBaseline="central" fontSize={16} fill="#334155">
      {text}
    </text>
  );
}

function Details({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="tooltip">
      <p className="tooltip-title">{row.fy}{row.edited && " (edited)"}</p>
      <p>Revenue {crore(row.rawRevenue)}</p>
      <p>{result(row.rawProfit)}</p>
    </div>
  );
}

export default function ResultsChart({ years }) {
  if (!years.some((y) => y.revenue !== null || y.profit !== null))
    return <p className="empty">No revenue or profit filed.</p>;

  const rows = years.map((y) => ({
    fy: y.fy,
    label: y.fy.slice(2) + (y.edited ? "*" : ""),
    edited: y.edited,
    rawRevenue: y.revenue,
    rawProfit: y.profit,
    revenue: toCrore(y.revenue),
    profit: toCrore(y.profit),
  }));
  const gaps = rows.filter((r) => r.rawRevenue === null && r.rawProfit === null);

  const top = Math.ceil(Math.max(...rows.map((r) => r.revenue ?? 0), 1) / 4) * 4;
  const bottom = Math.min(-1.5, Math.floor(Math.min(...rows.map((r) => r.profit ?? 0))) - 0.5);
  const ticks = [0, top / 4, top / 2, (top * 3) / 4, top];

  return (
    <figure className="card">
      <figcaption>
        Revenue and profit in ₹ crore
        <span className="legend">
          {Object.entries(COLOURS).map(([name, colour]) => (
            <span key={name} className="legend-item">
              <span className="swatch" style={{ background: colour }} />
              {name}
            </span>
          ))}
        </span>
      </figcaption>

      <p className="hint">Swipe the chart sideways to see all years.</p>
      <div className="chart-scroll">
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 48, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" interval={0} tick={{ fontSize: 16 }} />
              <YAxis width={36} tick={{ fontSize: 16 }} domain={[bottom, top]} ticks={ticks} />
                          <defs>
              <pattern id="gap" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#cbd5e1" strokeWidth="3" />
              </pattern>
            </defs>
              {gaps.map((g) => (
                <ReferenceArea
                  key={g.fy}
                  x1={g.label}
                  x2={g.label}
                  fill="url(#gap)"
                  fillOpacity={1}
                  stroke="#64748b"
                  strokeDasharray="4 4"
                  label={{ value: "Not in file", angle: -90, fontSize: 16, fontWeight: 700, fill: "#0f172a", stroke: "#fff", strokeWidth: 4, paintOrder: "stroke" }}
                />
              ))}
              <ReferenceLine y={0} stroke="#475569" />
              <Tooltip content={<Details />} cursor={{ fill: "#3b82f6", fillOpacity: 0.06 }} />
              <Bar dataKey="revenue" fill={COLOURS.revenue} isAnimationActive={false}>
                <LabelList dataKey="revenue" content={ValueLabel} />
              </Bar>
              <Bar
                dataKey="profit"
                minPointSize={minSize}
                isAnimationActive={false}
                shape={(p) => (
                  <Rectangle {...p} fill={p.payload.profit < 0 ? COLOURS.loss : COLOURS.profit} />
                )}
              >
                <LabelList dataKey="profit" content={ValueLabel} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {rows.some((r) => r.edited) && (
        <p className="warning">* Edited figure. See the note for that year.</p>
      )}
    </figure>
  );
}