import raw from "./data/filings.json?raw";
import { PROBLEMS, GROUPS } from "./data/problems.js";
import ResultsChart from "./components/ResultsChart.jsx";
import { normalise } from "./lib/normalise.js";

function load(text) {
  if (!text.trim()) return { company: null, years: [], error: "The data file is empty." };
  try {
    return normalise(JSON.parse(text));
  } catch {
    return { company: null, years: [], error: "The data file is broken and could not be read. Check that it is valid JSON." };
  }
}

const { company, years, error } = load(raw);

const filed = years.filter((y) => y.revenue !== null);
const first = filed[0];
const latest = filed.at(-1);
const SUMMARY = [
  ["First revenue", crore(first?.revenue ?? null), first?.fy],
  ["Latest revenue", crore(latest?.revenue ?? null), latest?.fy],
  ["Years on file", filed.length, "with accounts"],
  ["Data problems", PROBLEMS.length, "found"],
];

import { crore, result } from "./lib/format.js";
import { describeEvent, filedOn, headline } from "./lib/story.js";

// Starting screen to prove the wiring. Cards and chart come next.
export default function App() {
  return (
      <main className="page">
            <header>
        <h1>{company ?? "Company filings"}</h1>
        {years.length > 0 && (
          <dl className="summary">
            {SUMMARY.map(([label, value, detail]) => (
              <div key={label} className="card">
                <dt>{label}</dt>
                <dd>{value}</dd>
                <small>{detail}</small>
              </div>
            ))}
          </dl>
        )}
      </header>
      {years.length === 0 ? (
        <p className="message" role="alert">{error ?? "No filings to show yet."}</p>
      ) : (
        <div className="layout">
          <p className="story">{headline(years)}</p>
          <ResultsChart years={years} />
          <div className="cards">
            {years.map((y) => (
              <article key={y.fy} className="card">
                <h2>{y.fy}</h2>
                <p>Revenue {crore(y.revenue)}</p>
                <p className={y.profit < 0 ? "loss" : undefined}>{result(y.profit)}</p>
                {y.edited && (
                  <p className="warning">
                    Edited. As filed: revenue {y.asFiled.revenue} {y.asFiled.unit},{" "}
                    {y.asFiled.profit < 0 ? "loss" : "profit"}{" "}
                    {Math.abs(y.asFiled.profit)} {y.asFiled.unit}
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
            ))}
          </div>
                    <section className="card problems">
            <h2>Data problems and what we did</h2>
                        {GROUPS.map(([title, items]) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul>
                  {items.map(([problem, action]) => (
                    <li key={problem}>
                      {problem} <strong>{action}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </div>
      )}
    </main>
  );
}
