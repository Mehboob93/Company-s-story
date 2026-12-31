# Company Story: Tarangini Packaging Private Limited

A web page that turns one made-up company's filings into a year-by-year story a business owner can understand in a minute. It shows what happened each year, how revenue and profit changed, and which data problems were found and how they were handled.

**Live page:** [your Vercel or Netlify link]

## What the page shows

- A short story at the top (growth from ₹0.18 crore to ₹11.25 crore, and the loss years)
- A revenue and profit chart in ₹ crore, with losses in red and a marked gap for the year with no accounts
- One card per financial year with figures and events (directors, share allotment, loans, annual returns)
- A "Data problems and what we did" section

## How to run

```
npm install
npm run dev
```

## How it works

- `src/filings.json` holds the raw data. It is never changed.
- `src/normalise.js` is one plain function that cleans the data:
  - reads both date formats (`2019-10-29` and `29/10/2019`)
  - removes the duplicate filing (S1081)
  - converts rupees, lakhs and crores to one unit
  - uses the revised filing when a year has two versions, and keeps the original figures
  - places events with no financial year by their filing date (April to March)
  - records every fix as an issue attached to its year
- The page reads the cleaned result, so each fix is shown next to the year it affects.
- Styling is plain CSS. The chart uses Recharts.

## Data problems found

| Problem | What I did |
|---|---|
| Accounts filing S1081 listed twice, one with a different date format | Counted once, read both formats |
| Units mixed (rupees, lakhs, crores) | Converted all to rupees, shown in crores |
| 2023-24 says lakhs but looks like crores | Treated as crores, marked as edited, as-filed value shown |
| 2021-22 accounts filed twice with different figures | Used the revised filing, showed the original |
| No accounts for 2020-21 | Left a gap, nothing estimated |
| Loan repaid (June 2019) before it was registered (Jan 2020) | Shown as filed, with a warning |
| Annual returns missing for several years | Shareholder counts shown only where filed |
| No 2025-26 accounts | Not added, since the file doesn't say if they were filed |
| 2016-17 is a part year (set up July 2016) | Figures unchanged, with a note |
| Events have no financial year | Placed by filing date; the event may be earlier |

## Assumptions

- **2023-24 is the main assumption.** The years on either side are in crores, so ₹8.91 "lakhs" is treated as ₹8.91 crore. The page shows both values. If this is wrong, it is one entry in `CORRECTIONS` in `normalise.js`.
- Missing data is shown as missing. No numbers are invented.
- Indian financial years run April to March.
- The loan date order is flagged, not corrected, because the file doesn't say which date is wrong.

## What I'd improve with more time

- Detect unit jumps automatically instead of fixing one known filing ID
- [Add anything you really didn't finish, such as tests or the phone layout]

## AI chats

All my AI conversations for this task are in the `ai-chats` folder, as Markdown files.

## Tech

React, Vite, Recharts, plain CSS