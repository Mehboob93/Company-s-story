import { crore } from "../lib/format.js";
import { describeEvent, filedOn, growth, yearLine } from "../lib/story.js";

function Growth({ year, previous }) {
  if (year.revenue === null) return null;
  if (!previous) return <p className="muted growth">First year on file, nothing to compare.</p>;
  if (previous.revenue === null)
    return <p className="muted growth">No {previous.fy} revenue to compare.</p>;

  const max = Math.max(year.revenue, previous.revenue) || 1;
  const partYear = previous.events.some((e) => e.form === "Incorporation");

  return (
    <div className="growth">
      {partYear && (
        <p className="muted">{previous.fy} was a part year, so this growth looks larger than it is.</p>
      )}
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
  const change = growth(y, previous);

  return (
    <article id={`year-${y.fy}`} tabIndex={-1} className={y.revenue === null ? "year missing" : y.profit < 0 ? "year lossy" : y.edited ? "year edited" : "year"}>
      <h2>
        {y.fy}
        {y.profit < 0 && <span className="badge loss-badge">Loss</span>}
        {y.edited && <span className="badge edited-badge">Edited</span>}
        {y.previous.length > 0 && <span className="badge revised-badge">Revised</span>}
      </h2>

      <p className="year-line">{yearLine(y, previous)}</p>

      <dl className="figures">
        <div>
          <dt>Revenue</dt>
          <dd>
            {crore(y.revenue)}
            {change !== null && (
              <span className={change < 0 ? "delta down" : "delta"}>
                {change < 0 ? "▼" : "▲"} {Math.abs(change)}%
              </span>
            )}
          </dd>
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
      {y.issues.filter((i) => !(i.type === "revised" && y.previous.length > 0)).map((i, n) => (
        <p key={n} className={["date-order", "corrected"].includes(i.type) ? "warning alert" : "note"}>
          {i.message}
        </p>
      ))}

      {y.events.length === 0 && <p className="muted no-events">No events filed in this year.</p>}
      {y.events.length > 0 && (
        <ul className="events">
          {y.events.map((e) => (
            <li key={e.id}>
              <time dateTime={e.filed ?? undefined}>{filedOn(e.filed)}</time>
              <span>{describeEvent(e)}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}