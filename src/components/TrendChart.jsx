import {
  Area, Bar, CartesianGrid, ComposedChart, LabelList, Rectangle, ReferenceArea,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { crore, result } from "../lib/format.js";

const BLUE = "#6ea8fe", GREEN = "#4ade80", RED = "#f87171";
const toCrore = (v) => (v === null ? null : v / 1e7);

function Details({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div>
      <strong>{row.fy}{row.edited && " (edited)"}</strong>
      <p>Revenue {crore(row.rawRevenue)}</p>
      <p>{result(row.rawProfit)}</p>
    </div>
  );
}

// Under each year: the year, its profit or loss, and a "Loss" or "Best" tag.
function YearTick({ x, y, payload, rows, best }) {
  const row = rows.find((r) => r.label === payload.value);
  const loss = row.profit < 0;
  const tag = loss ? "Loss" : row.fy === best ? "Best" : null;
  return (
    <g transform={`translate(${x},${y})`} textAnchor="middle">
      <text y={12} fill="#a7b4cc">{row.label}</text>
      <text y={32} fontWeight={600} fill={loss ? RED : GREEN}>
        {row.profit === null ? "–" : Math.abs(row.profit).toFixed(2)}
      </text>
      {tag && <text y={52} fontWeight={600} fill={loss ? RED : BLUE}>{tag}</text>}
    </g>
  );
}

// Short callouts for the real events and revisions in each year.
function callouts(year) {
  const forms = year.events.map((e) => e.form);
  return [
    forms.includes("Incorporation") && "Set up",
    forms.includes("Share allotment") && "Shares raised",
    forms.includes("Loan registered") && "Loan taken",
    forms.includes("Loan repaid") && "Loan repaid",
    forms.some((f) => f.startsWith("Director")) && "Director change",
    year.previous.length > 0 && "Revised accounts",
  ].filter(Boolean);
}

function EventTick({ x, y, payload, rows }) {
  const row = rows.find((r) => r.label === payload.value);
  return (
    <g transform={`translate(${x},${y})`} textAnchor="middle">
      {row.callouts.map((text, n) => (
        <g key={text} transform={`translate(0,${-24 - n * 26})`}>
          <rect x={-49} width={98} height={22} rx={11} fill="#1f2a47" stroke="#3d4d75" />
          <text y={15} fill="#e6ecf8" className="callout">{text}</text>
        </g>
      ))}
    </g>
  );
}

export default function TrendChart({ years }) {
  const rows = years.map((y) => ({
    fy: y.fy,
    label: y.fy.slice(2) + (y.edited ? "*" : ""),
    edited: y.edited,
    callouts: callouts(y),
    rawRevenue: y.revenue,
    rawProfit: y.profit,
    revenue: toCrore(y.revenue),
    profit: toCrore(y.profit),
  }));
  if (rows.every((r) => r.revenue === null && r.profit === null))
    return <p className="card">No revenue or profit filed.</p>;

  const profitable = rows.filter((r) => r.profit > 0).sort((a, b) => b.profit - a.profit);
  const best = profitable[0]?.fy;
  const top = Math.ceil(Math.max(...rows.map((r) => r.revenue ?? 0), 1) / 4) * 4;
  const bottom = Math.min(-1, Math.floor(Math.min(...rows.map((r) => r.profit ?? 0))));

  return (
    <figure className="card">
      <figcaption>
        <h2>Revenue and profit, ₹ crore</h2>
        <span className="legend">
          <span className="legend-item"><span className="swatch" style={{ background: BLUE }} />Revenue line</span>
          <span className="legend-item"><span className="swatch" style={{ background: GREEN }} />Profit</span>
          <span className="legend-item"><span className="swatch" style={{ background: RED }} />Loss</span>
        </span>
      </figcaption>
      <p className="hint">Swipe the chart sideways to see all years.</p>
      <div className="chart-scroll">
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows} margin={{ top: 32, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#26324d" vertical={false} />
              <XAxis dataKey="label" interval={0} height={68} tickLine={false} tick={<YearTick rows={rows} best={best} />} />
              <YAxis width={36} domain={[bottom, top]} ticks={[0, top / 4, top / 2, (top * 3) / 4, top]} axisLine={false} tickLine={false} />
              {rows.filter((r) => r.revenue === null).map((g) => (
                <ReferenceArea key={g.fy} x1={g.label} x2={g.label} fill="#1b2540" stroke="#64748b" strokeDasharray="4 4"
                  label={{ value: "Not in file", angle: -90, fontWeight: 600 }} />
              ))}
              <XAxis xAxisId="events" orientation="top" dataKey="label" interval={0} height={64}
                axisLine={false} tickLine={false} tick={<EventTick rows={rows} />} />
              <ReferenceLine y={0} stroke="#a7b4cc" />
              <Tooltip content={<Details />} />
              <Area dataKey="revenue" stroke={BLUE} strokeWidth={3} fill={BLUE} fillOpacity={0.1}
                dot={{ r: 4, fill: "#121a30", strokeWidth: 2 }} isAnimationActive={false}>
                <LabelList dataKey="revenue" position="top" offset={10} fontWeight={600} fill="#eef2fb"
                  formatter={(v) => (v === null || v === undefined ? "" : v.toFixed(2))} />
              </Area>
              <Bar dataKey="profit" barSize={22} isAnimationActive={false}
                minPointSize={(v) => (v === null || v === undefined ? 0 : 3)}
                shape={(p) => <Rectangle {...p} fill={p.payload.profit < 0 ? RED : GREEN} />} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
      {rows.some((r) => r.edited) && <p className="warning">* Edited figure. See the note for that year.</p>}
    </figure>
  );
}
