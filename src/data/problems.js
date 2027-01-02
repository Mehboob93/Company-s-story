// Written by hand after checking filings.json. Update if the file changes.
export const PROBLEMS = [
  ["2023-24 accounts say lakhs but look like crores.", "Treated as crores, marked as edited, filed values shown."],
  ["2021-22 accounts were filed twice with different figures.", "Used the revised ones and showed the first ones."],
  ["Accounts use rupees, lakhs and crores.", "Converted all to rupees; shown in crores."],
  ["Accounts filing S1081 (2018-19) is listed twice.", "Counted once."],
  ["One S1081 entry writes its date as 29/10/2019.", "Read both date formats."],
  ["No accounts for 2020-21.", "Left a gap; nothing estimated."],
  ["The loan is repaid (June 2019) before it is registered (January 2020).", "Shown as filed, with a warning."],
  ["Annual returns are missing for 2018-19 to 2021-22, 2023-24 and 2024-25.", "Shareholder counts shown only where filed."],
  ["No 2025-26 accounts in the file.", "Not added; we don't know if they were filed."],
  ["2016-17 is a part year (set up in July 2016).", "Figures unchanged; compare its growth with care."],
  ["Events have no financial year.", "Placed by filing date (April to March); the event may be earlier."],
    ["2019-20 accounts were filed in Jan 2021, later than in other years.", "Figures unchanged; noted on that year."],
];

const pick = (...starts) => PROBLEMS.filter(([p]) => starts.some((s) => p.startsWith(s)));
const changed = pick("2023-24", "The loan", "2021-22", "Accounts use", "Accounts filing S1081");
const gaps = pick("No accounts", "Annual returns", "No 2025-26");

export const GROUPS = [
  ["Warnings and changed numbers", changed],
  ["Gaps", gaps],
  ["Notes", PROBLEMS.filter((p) => !changed.includes(p) && !gaps.includes(p))],
];

// Problems about one year. Anything not listed here is not clickable.
const YEAR_LINKS = [
  ["2023-24", "2023-24"], ["2021-22", "2021-22"], ["Accounts filing S1081", "2018-19"],
  ["One S1081", "2018-19"], ["No accounts", "2020-21"], ["The loan", "2019-20"],
  ["2016-17", "2016-17"], ["2019-20", "2019-20"],
];
export const yearOf = (problem) => YEAR_LINKS.find(([start]) => problem.startsWith(start))?.[1];