// Profit or loss for every ₹100 of revenue. Nothing about costs: the file has none.
export default function PerHundred({ years }) {
  const rows = years
    .filter((y) => y.revenue > 0 && y.profit !== null)
    .map((y) => ({ fy: y.fy, value: (y.profit / y.revenue) * 100 }));
  if (!rows.length) return null;
  const max = Math.max(...rows.map((r) => Math.abs(r.value))) || 1;
  return (
    <section className="panel">
      <h2>Per ₹100 of revenue</h2>
      <ul className="per">
        {rows.map((r) => (
          <li key={r.fy}>
            <span>{r.fy}</span>
            <span className="track">
              <span className={r.value < 0 ? "fill bad" : "fill"} style={{ width: `${(Math.abs(r.value) / max) * 100}%` }} />
            </span>
            <span className={r.value < 0 ? "bad-text" : "good-text"}>
              ₹{Math.abs(r.value).toFixed(1)} {r.value < 0 ? "loss" : "profit"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
