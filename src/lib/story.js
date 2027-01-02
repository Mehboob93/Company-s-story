import { crore } from "./format.js";

const money = (v) =>
  typeof v !== "number" ? "an unstated amount"
  : v >= 1e7 ? `₹${+(v / 1e7).toFixed(2)} crore`
  : `₹${+(v / 1e5).toFixed(2)} lakh`;

const TEXT = {
  Incorporation: (e) =>
    `Company set up with ${money(e.capital_inr)} capital. Directors: ${e.directors?.join(", ") ?? "not stated"}`,
  "Director joined": (e) => `${e.name ?? "A director"} joined as director`,
  "Director left": (e) => `${e.name ?? "A director"} left as director`,
  "Share allotment": (e) =>
    `${e.shares?.toLocaleString("en-IN") ?? "New"} shares allotted, raising ${money(e.raised_inr)}`,
  "Loan registered": (e) => `Loan of ${money(e.amount_inr)} from ${e.lender ?? "an unnamed lender"}`,
  "Loan repaid": (e) => `Loan of ${money(e.amount_inr)} to ${e.lender ?? "an unnamed lender"} repaid`,
  "Annual return": (e) => `Annual return: ${e.shareholders ?? "unknown number of"} shareholders`,
};

export const describeEvent = (e) => TEXT[e.form]?.(e) ?? e.form ?? "Filing";

export const filedOn = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : "date unknown";

export function headline(years) {
  const filed = years.filter((y) => y.revenue !== null);
  if (!filed.length) return "No revenue has been filed yet.";

  const first = filed[0];
  const last = filed.at(-1);
  const parts = [
    first === last
      ? `Revenue in ${first.fy} was ${crore(first.revenue)}.`
      : `Revenue went from ${crore(first.revenue)} in ${first.fy} to ${crore(last.revenue)} in ${last.fy}.`,
  ];
  const losses = years.filter((y) => y.profit !== null && y.profit < 0).map((y) => y.fy);
  if (losses.length) parts.push(`Losses were filed for ${losses.join(" and ")}.`);
  const gaps = years.filter((y) => y.revenue === null).map((y) => y.fy);
  if (gaps.length) parts.push(`The file has no revenue for ${gaps.join(" and ")}.`);
  return parts.join(" ");
}

const percent = (now, before) => (before ? Math.round(((now - before) / before) * 100) : null);
export function growth(y, previous) {
  if (y.revenue === null || !previous || previous.revenue === null || !previous.revenue) return null;
  return Math.round(((y.revenue - previous.revenue) / previous.revenue) * 100);
}
// One plain sentence per year, built only from the figures.
// One plain sentence per year, built only from the figures.
export function yearLine(y, previous) {
  if (y.revenue === null) return "No accounts for this year in the file.";
  const change = growth(y, previous);

  let revenue =
    change === null
      ? `Revenue was ${crore(y.revenue)}`
      : `Revenue ${change >= 0 ? "rose" : "fell"} ${Math.abs(change)}% to ${crore(y.revenue)}`;

  if (y.edited) revenue += " (assuming crores)";
  else if (previous?.edited && change !== null)
    revenue += ` (assuming ${previous.fy} was in crores)`;

  const parts = [`${revenue}.`];
  if (y.profit !== null)
    parts.push(y.profit < 0 ? `The company made a loss of ${crore(Math.abs(y.profit))}.` : `Profit was ${crore(y.profit)}.`);
  return parts.join(" ");
}



