import { useState } from "react";
import YearCard from "./components/YearCard.jsx";
import TrendChart from "./components/TrendChart.jsx";
import PerHundred from "./components/PerHundred.jsx";
import RawFilings from "./components/RawFilings.jsx";
import raw from "./data/filings.json?raw";
import { normalise } from "./lib/normalise.js";
import { crore } from "./lib/format.js";
import { headline } from "./lib/story.js";
import { jumpToYear } from "./lib/jump.js";
import { PROBLEMS, GROUPS, yearOf } from "./data/problems.js";
import StoryMode from "./components/StoryMode.jsx";


function load(text) {
  const empty = { company: null, years: [], filings: [] };
  if (!text.trim()) return { ...empty, error: "The data file is empty." };
  try {
    const data = JSON.parse(text);
    return { ...normalise(data), filings: Array.isArray(data?.filings) ? data.filings : [] };
  } catch {
    return { ...empty, error: "The data file is broken and could not be read. Check that it is valid JSON." };
  }
}

const { company, years, filings, error } = load(raw);
const filed = years.filter((y) => y.revenue !== null);
const first = filed[0];
const latest = filed.at(-1);
const TILES = [
  ["First revenue", crore(first?.revenue ?? null), first?.fy],
  ["Latest revenue", crore(latest?.revenue ?? null), latest?.fy],
  ["Years on file", filed.length, "with accounts"],
  ["Data problems", PROBLEMS.length, "found"],
];
const TABS = [["play", "3D story"], ["story", "Dashboard"], ["raw", "Raw filings"]];

function Problems() {
  return (
    <section className="panel problems">
      <h2>Data problems and what we did</h2>
      {GROUPS.map(([title, items], n) => (
        <div key={title} className={`group-${n}`}>
          <h3>{title}</h3>
          <ul>
            {items.map(([problem, action]) => {
              const fy = yearOf(problem);
              const text = <>{problem} <strong>{action}</strong></>;
              return (
                <li key={problem}>
                  {fy ? (
                    <a href={`#year-${fy}`} onClick={(e) => jumpToYear(e, fy)}>
                      {text}
                      <span className="go">Go to {fy}</span>
                    </a>
                  ) : text}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function App() {
  const [tab, setTab] = useState("play");

  if (years.length === 0)
    return (
      <main className="page">
        <h1>{company ?? "Company filings"}</h1>
        <p className="panel" role="alert">{error ?? "No filings to show yet."}</p>
      </main>
    );

  return (
    <main className="page">
      <header>
        <div>
          <p className="kicker">Company filings report</p>
          <h1>{company ?? "Company filings"}</h1>
        </div>
        <div className="tabs">
          {TABS.map(([id, label]) => (
            <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
      </header>

            {tab === "play" ? (
        <StoryMode years={years} />
      ) : tab === "raw" ? (
        <RawFilings filings={filings} />
      ) : (
        <>
          <dl className="tiles">
            {TILES.map(([label, value, detail]) => (
              <div key={label} className="panel">
                <dt>{label}</dt>
                <dd>{value}</dd>
                <small>{detail}</small>
              </div>
            ))}
          </dl>

          <div className="top">
            <section className="panel hero">
              <p className="big">
                {first
                  ? `From ${crore(first.revenue)} to ${crore(latest.revenue)} in revenue, ${first.fy} to ${latest.fy}.`
                  : "No revenue has been filed yet."}
              </p>
              {/* the big line already covers the first sentence */}
              <p>{headline(years).split(/(?<=\.) /).slice(1).join(" ")}</p>
            </section>
            <PerHundred years={years} />
          </div>

          <div className="layout">
            <TrendChart years={years} />
            <div className="cards">
              {years.map((y, n) => (
                <YearCard key={y.fy} year={y} previous={years[n - 1]} />
              ))}
            </div>
            <Problems />
          </div>
        </>
      )}
    </main>
  );
}
