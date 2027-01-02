import { useEffect, useState } from "react";
import { crore } from "../lib/format.js";
import { describeEvent, growth } from "../lib/story.js";
import "./story3d.css";

// Plain-language chapter, built only from the figures.
function chapter(y, previous) {
  if (y.revenue === null)
    return { title: "A missing page", tone: "unknown", text: "The file has no accounts for this year, so we can't say how the business did." };
  const change = growth(y, previous);
  const sales = `The company sold ${crore(y.revenue)} worth of goods or services`;
  const trend = change === null ? "." : change >= 0 ? `, ${change}% more than the year before.` : `, ${-change}% less than the year before.`;
  if (y.profit === null) return { title: "Sales filed, result missing", tone: "unknown", text: sales + trend };
  const per = Math.abs((y.profit / y.revenue) * 100).toFixed(1);
  const loss = y.profit < 0;
  return {
    title: loss ? "A year that lost money" : change > 0 ? "Bigger sales, money left over" : "Money left over",
    tone: loss ? "bad" : "good",
    text: `${sales}${trend} For every ₹100 of sales, it ${loss ? "lost" : "kept"} ₹${per}.`,
  };
}

export default function StoryMode({ years }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = years.length - 1;
  const max = Math.max(...years.map((y) => y.revenue ?? 0), 1);
  const y = years[i];
  const c = chapter(y, years[i - 1]);

  useEffect(() => {
    if (!playing) return;
    if (i === last) return setPlaying(false);
    const timer = setTimeout(() => setI(i + 1), 6000);
    return () => clearTimeout(timer);
  }, [playing, i, last]);

  const go = (n) => { setPlaying(false); setI(Math.min(last, Math.max(0, n))); };
  const onKey = (e) => {
    if (e.key === "ArrowRight") go(i + 1);
    if (e.key === "ArrowLeft") go(i - 1);
  };

  return (
    <section className="panel s3" onKeyDown={onKey} aria-label="Year by year story">
      <p className="muted">Taller block means more sales. Green: money left over. Red: lost money.</p>
      <div className="s3-stage" aria-hidden="true">
        <div className="s3-world">
          {years.map((row, n) => {
            const h = row.revenue === null ? 90 : Math.max(6, (row.revenue / max) * 190);
            const tone = row.revenue === null ? "unknown" : row.profit < 0 ? "bad" : "good";
            return (
              <div key={row.fy} className={`s3-bar ${tone}${n === i ? " now" : ""}${n > i ? " later" : ""}`}
                style={{ transform: `translate3d(${(n - i) * 68}px, 0, ${n === i ? 40 : 0}px)`, "--h": `${h}px` }}>
                <i className="front" /><i className="side" /><i className="top" />
                <span>{row.fy.slice(2)}</span>
                {n === i && row.revenue !== null && <b>{crore(row.revenue)}</b>}
              </div>
            );
          })}
        </div>
      </div>

      <div key={y.fy} className="s3-card" aria-live="polite">
        <p className="muted">Chapter {i + 1} of {years.length}: {y.fy}</p>
        <h2 className={c.tone}>{c.title}</h2>
        <p>{c.text}</p>
        {y.events.length > 0 && (
          <>
            <h3>Also filed this year</h3>
            <ul>{y.events.map((e) => <li key={e.id}>{describeEvent(e)}</li>)}</ul>
            <p className="muted">These happened around the same time. The filings don't say they changed the results.</p>
          </>
        )}
        {y.edited && <p className="warning">We read this year's figures as crores, although they were filed as lakhs.</p>}
        {y.issues.some((x) => x.type === "date-order") && <p className="warning">The loan dates look wrong: repaid before it was registered.</p>}
      </div>

      <div className="s3-years">
        {years.map((row, n) => (
          <button key={row.fy} type="button" aria-current={n === i ? "step" : undefined} onClick={() => go(n)}>
            {row.fy.slice(2)}
          </button>
        ))}
      </div>

      <div className="s3-controls">
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0}>← Back</button>
        <button type="button" onClick={() => { if (i === last) setI(0); setPlaying(!playing); }}>{playing ? "Pause" : "Play story"}</button>
        <button type="button" onClick={() => go(i + 1)} disabled={i === last}>Next →</button>
      </div>
    </section>
  );
}
