import raw from "./data/filings.json?raw";
import { PROBLEMS, GROUPS } from "./data/problems.js";
import ResultsChart from "./components/ResultsChart.jsx";
import { normalise } from "./lib/normalise.js";
import YearCard from "./components/YearCard.jsx";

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

import { crore } from "./lib/format.js";
import { headline } from "./lib/story.js";

// Starting screen to prove the wiring. Cards and chart come next.
export default function App() {
  return (
      <main className="page">
            <header>
        <h1>{company ?? "Company filings"}</h1>
        {years.length > 0 && <p className="story">{headline(years)}</p>}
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
          
          <ResultsChart years={years} />
          <div className="cards">
                        {years.map((y, n) => (
              <YearCard key={y.fy} year={y} previous={years[n - 1]} />
            ))}
           
          </div>
                    <section className="card problems">
            <h2>Data problems and what we did</h2>
                        {GROUPS.map(([title, items], n) => (
                            <div key={title} className={`group-${n}`}>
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
