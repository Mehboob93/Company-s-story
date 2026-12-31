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
  const loss = value < 0;
  const cx = x + width / 2;
  const edge = loss ? Math.max(y, y + height) + 4 : Math.min(y, y + height) - 4;
  return (
    <text x={cx} y={edge} transform={`rotate(-90 ${cx} ${edge})`}
      textAnchor={loss ? "end" : "start"} dominantBaseline="central"
      fontSize={10} fill={loss ? COLOURS.loss : "#334155"}>
      {Math.abs(value).toFixed(2)}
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

      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={rows} margin={{ top: 36, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" interval={0} tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={44} />
            <YAxis width={32} tick={{ fontSize: 11 }} domain={[bottom, top]} ticks={ticks} />
            {gaps.map((g) => (
              <ReferenceArea
                key={g.fy}
                x1={g.label}
                x2={g.label}
                fill="#94a3b8"
                fillOpacity={0.2}
                label={{ value: "Not in file", angle: -90, fontSize: 11 }}
              />
            ))}
            <ReferenceLine y={0} stroke="#475569" />
            <Tooltip content={<Details />} />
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

      {rows.some((r) => r.edited) && (
        <p className="warning">* Edited figure. See the note for that year.</p>
      )}
    </figure>
  );
}