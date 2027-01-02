const MAIN = ["id", "form", "filed", "financial_year"];

// The file exactly as given: duplicates and original units included.
export default function RawFilings({ filings }) {
  return (
    <div className="panel table-scroll" tabIndex={0}>
      <table>
        <thead>
          <tr><th>ID</th><th>Form</th><th>Filed</th><th>Year</th><th>Details</th></tr>
        </thead>
        <tbody>
          {filings.map((f, n) => (
            <tr key={n}>
              <td>{f?.id ?? "–"}</td>
              <td>{f?.form ?? "–"}</td>
              <td>{f?.filed ?? "–"}</td>
              <td>{f?.financial_year ?? "–"}</td>
              <td>
                {Object.entries(f ?? {})
                  .filter(([k]) => !MAIN.includes(k))
                  .map(([k, v]) => `${k.replaceAll("_", " ")}: ${Array.isArray(v) ? v.join(", ") : v}`)
                  .join(" · ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
