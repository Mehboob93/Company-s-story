import { crore } from "../lib/format.js";
import { describeEvent, filedOn } from "../lib/story.js";

function Growth({ year, previous }) {
  if (year.revenue === null) return null;
  if (!previous) return <p className="muted">First year on file, nothing to compare.</p>;
  if (previous.revenue === null)
    return <p className="muted">No {previous.fy} revenue to compare.</p>;

  const max = Math.max(year.revenue, previous.revenue) || 1;
  const change = previous.revenue ? ((year.revenue - previous.revenue) / previous.revenue) * 100 : null;
  const partYear = previous.events.some((e) => e.form === "Incorporation");

  return (
    <div className="growth">
      <p className="muted">
        Revenue {change === null ? "" : `${change >= 0 ? "up" : "down"} ${Math.abs(change).toFixed(0)}% `}
        from {previous.fy}{partYear && " (a part year)"}
      </p>
      {[previous, year].map((y) => (
        <div key={y.fy} className="growth-row">
          <span>{y.fy}</span>
          <span className="track">
            <span className={y === year ? "fill now" : "fill"} style={{ width: `${Math.max(0, (y.revenue / max) * 100)}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export default function YearCard({ year: y, previous }) {
  return (
    <article className="card">
      <h2>
        {y.fy}
        {y.profit < 0 && <span className="badge loss-badge">Loss</span>}
        {y.edited && <span className="badge edited-badge">Edited</span>}
      </h2>

      <dl className="figures">
        <div>
          <dt>Revenue</dt>
          <dd>{crore(y.revenue)}</dd>
        </div>
        <div>
          <dt>{y.profit < 0 ? "Loss" : "Profit"}</dt>
          <dd className={y.profit < 0 ? "loss" : undefined}>
            {crore(y.profit === null ? null : Math.abs(y.profit))}
          </dd>
        </div>
      </dl>

      <Growth year={y} previous={previous} />

      {y.edited && (
        <p className="warning">
          As filed: revenue {y.asFiled.revenue} {y.asFiled.unit},{" "}
          {y.asFiled.profit < 0 ? "loss" : "profit"} {Math.abs(y.asFiled.profit)} {y.asFiled.unit}
        </p>
      )}
      {y.previous.map((p) => (
        <p key={p.id} className="warning">
          Before revision (filed {filedOn(p.filed)}): revenue {p.revenue} {p.unit},{" "}
          {p.profit < 0 ? "loss" : "profit"} {Math.abs(p.profit)} {p.unit}
        </p>
      ))}
      {y.issues.map((i, n) => (
        <p key={n} className={["date-order", "corrected"].includes(i.type) ? "warning" : "note"}>
          {i.message}
        </p>
      ))}

      {y.events.length > 0 && (
        <ul className="events">
          {y.events.map((e) => (
            <li key={e.id}>
              {describeEvent(e)}
              <small>Filed {filedOn(e.filed)}</small>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}