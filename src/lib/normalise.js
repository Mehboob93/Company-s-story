import { filedOn } from "./story.js";
// Pure data cleaning: never mutates the raw JSON. Money comes out in rupees.
const UNIT = { rupees: 1, lakhs: 1e5, crores: 1e7 };

// Manual corrections, kept in one visible place.
export const CORRECTIONS = {
  S1239: {
    from: "lakhs",
    to: "crores",
    reason:
      "Filed as lakhs, but the years either side are in crores range. Treated as crores (our assumption).",
  },
};

// Accepts YYYY-MM-DD and DD/MM/YYYY, returns YYYY-MM-DD or null.
export function parseDate(text) {
  if (typeof text !== "string") return null;
  const dmy = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso = dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : text;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return !isNaN(d) && d.toISOString().startsWith(iso) ? iso : null;
}

const fyLabel = (start) => `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
const fyStart = (label) => Number(label.slice(0, 4));

// Indian financial year: April to March.
function fyFromDate(iso) {
  const [y, m] = iso.split("-").map(Number);
  return fyLabel(m >= 4 ? y : y - 1);
}

const toRupees = (value, unit) =>
  typeof value === "number" && UNIT[unit] ? Math.round(value * UNIT[unit]) : null;

const fingerprint = (f) =>
  JSON.stringify(Object.keys(f).sort().map((k) => [k, f[k]]));

export function normalise(data) {
  const company = data?.company ?? null;
  const raw = Array.isArray(data?.filings) ? data.filings : [];
  const issues = [];
  const flag = (fy, id, type, message) => issues.push({ fy, id, type, message });

  // 1. Parse dates and drop exact duplicates.
  const byId = new Map();
  for (const item of raw) {
    if (!item?.id) {
      flag(null, null, "no-id", "A filing without an ID was skipped.");
      continue;
    }
    const filed = parseDate(item.filed);
    const filing = { ...item, filed };
    const fy = item.financial_year ?? (filed && fyFromDate(filed));

    if (!filed) flag(fy, item.id, "bad-date", `Unreadable filing date: ${item.filed}`);

    const seen = byId.get(item.id);
    if (!seen) byId.set(item.id, filing);
    else if (fingerprint(seen) === fingerprint(filing))
     flag(fy, item.id, "duplicate", `${item.form} filing ${item.id} is listed twice; counted once.`);
    else flag(fy, item.id, "conflict", "Same ID with different content; first one kept.");
  }

  const filings = [...byId.values()].sort((a, b) =>
    (a.filed ?? "").localeCompare(b.filed ?? "")
  );

  // 2. Split into accounts and events.
  const accounts = new Map();
  const events = [];
  for (const f of filings) {
    if (f.form === "Accounts") {
      if (!/^\d{4}-\d{2}$/.test(f.financial_year ?? "")) {
        flag(null, f.id, "no-year", "Accounts without a financial year were skipped.");
        continue;
      }
      if (!accounts.has(f.financial_year)) accounts.set(f.financial_year, []);
      accounts.get(f.financial_year).push(f);
    } else {
      const fy = f.financial_year ?? (f.filed ? fyFromDate(f.filed) : null);
      if (fy) events.push({ ...f, fy });
    }
  }

  // 3. A loan repaid before it was registered is suspicious.
  for (const repaid of events.filter((e) => e.form === "Loan repaid")) {
    const loan = events.find(
      (e) =>
        e.form === "Loan registered" &&
        e.lender === repaid.lender &&
        e.amount_inr === repaid.amount_inr
    );
    if (loan && repaid.filed < loan.filed) {
      const message = `Repayment (${repaid.filed}) is dated before the loan was registered (${loan.filed}).`;
      flag(repaid.fy, repaid.id, "date-order", message);
      if (loan.fy !== repaid.fy) flag(loan.fy, loan.id, "date-order", message);
    }
  }

  // 4. One row per year, including gaps.
  const starts = [...accounts.keys(), ...events.map((e) => e.fy)].map(fyStart);
  const years = [];
  if (starts.length) {
    for (let y = Math.min(...starts); y <= Math.max(...starts); y++) {
      const fy = fyLabel(y);
      const versions = accounts.get(fy) ?? [];
      const latest = versions.at(-1); // already sorted by filing date
      const row = {
        fy,
        revenue: null,
        profit: null,
        sourceId: latest?.id ?? null,
        asFiled: null,
        previous: versions.slice(0, -1),
        edited: false,
        events: events.filter((e) => e.fy === fy),
      };

      if (!latest) {
        flag(fy, null, "missing-accounts", "No accounts in the file for this year.");
      } else {
        const fix = CORRECTIONS[latest.id];
        const applies = fix && latest.unit === fix.from;
        const unit = applies ? fix.to : latest.unit;
        
                const firstFiled = versions[0].filed;
        if (firstFiled && Number(firstFiled.slice(0, 4)) > fyStart(fy) + 1)
          flag(fy, versions[0].id, "late", `Accounts filed on ${filedOn(firstFiled)}, later than in other years.`);
        
        row.revenue = toRupees(latest.revenue, unit);
        row.profit = toRupees(latest.profit, unit);
        row.asFiled = { revenue: latest.revenue, profit: latest.profit, unit: latest.unit };

        if (applies) {
          row.edited = true;
          flag(fy, latest.id, "corrected", fix.reason);
        }
        if (row.revenue === null || row.profit === null)
          flag(fy, latest.id, "missing-value", "Revenue or profit is missing or has an unknown unit.");
        if (versions.length > 1)
          flag(fy, latest.id, "revised", `Using the latest of ${versions.length} versions.`);
      }
      years.push(row);
    }
  }

  return {
    company,
    years: years.map((row) => ({ ...row, issues: issues.filter((i) => i.fy === row.fy) })),
    issues,
  };
}
