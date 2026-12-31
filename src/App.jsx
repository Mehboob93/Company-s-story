import data from "./data/filings.json";
import ResultsChart from "./components/ResultsChart.jsx";
import { normalise } from "./lib/normalise.js";

const { company, years } = normalise(data);
import { crore, result } from "./lib/format.js";
import { describeEvent, filedOn, headline } from "./lib/story.js";

// Starting screen to prove the wiring. Cards and chart come next.
export default function App() {
  return (
        <main className="page">
      <h1>{company ?? "Company filings"}</h1>
      {years.length === 0 ? (
        <p>No filings to show yet.</p>
      ) : (
        <>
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
                {y.issues.map((i, n) => (
                  <p key={n} className="warning">{i.message}</p>
                ))}
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
