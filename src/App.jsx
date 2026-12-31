import data from "./data/filings.json";
import { normalise } from "./lib/normalise.js";

const { company, years } = normalise(data);
import { crore, result } from "./lib/format.js";

// Starting screen to prove the wiring. Cards and chart come next.
export default function App() {
  return (
    <main className="mx-auto max-w-2xl p-4 sm:p-8">
      <h1 className="text-2xl font-semibold">{company ?? "Company filings"}</h1>
      {years.length === 0 ? (
        <p className="mt-4">No filings to show yet.</p>
      ) : (
        <ul className="mt-4 divide-y">
          {years.map((y) => (
            <li key={y.fy} className="py-3">
              <h2 className="font-medium">{y.fy}</h2>
              <p>
                                Revenue {crore(y.revenue)}. {result(y.profit)}
                {y.edited && " (edited)"}
              </p>
              {y.edited && (
                <p className="text-sm text-amber-700">
                  As filed: revenue {y.asFiled.revenue} {y.asFiled.unit},{" "}
                  {y.asFiled.profit < 0 ? "loss" : "profit"}{" "}
                  {Math.abs(y.asFiled.profit)} {y.asFiled.unit}
                </p>
              )}
              {y.issues.map((i, n) => (
                <p key={n} className="text-sm text-amber-700">{i.message}</p>
              ))}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
